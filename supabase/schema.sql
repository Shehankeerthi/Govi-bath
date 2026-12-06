-- GoviBath — Supabase schema with Row Level Security.
-- Run in the Supabase SQL editor. Customers sign in with Supabase Auth (email or phone OTP);
-- passwords are hashed by Supabase, never stored in JavaScript. Admins are rows in public.profiles with role = 'admin'.

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null, phone text unique not null, email text,
  role text not null default 'customer' check (role in ('customer','admin')),
  disabled boolean not null default false,
  created_at timestamptz default now()
);
create table addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles on delete cascade,
  label text, address text not null, zone text not null, postal_code text
);
create table products (
  id text primary key, name text not null, description text, image text,
  price int not null check (price > 0), retail int, stock_kg numeric not null default 0 check (stock_kg >= 0),
  low_stock_kg numeric not null default 50, available boolean not null default true, active boolean not null default true
);
create table orders (
  order_no text primary key,
  user_id uuid not null references profiles,
  address text not null, zone text not null, notes text,
  subtotal int not null, delivery_fee int not null, total int not null,
  payment_method text not null check (payment_method in ('cod','bank')),
  payment_status text not null default 'Pending' check (payment_status in ('Pending','Paid','Failed','Refunded')),
  transaction_id text,
  status text not null default 'Pending' check (status in ('Pending','Confirmed','Preparing','Packed','Out for delivery','Delivered','Cancelled')),
  est_delivery date, preferred_date date, created_at timestamptz default now()
);
create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_no text not null references orders on delete cascade,
  product_id text not null references products,
  quantity numeric not null check (quantity > 0),
  price_at_purchase int not null          -- price at time of purchase
);
create table subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles, product_id text not null references products,
  quantity numeric not null check (quantity > 0), frequency text not null check (frequency in ('Every week','Every 2 weeks','Every month')),
  next_delivery date not null, address text not null, zone text not null, payment_method text not null,
  status text not null default 'Active' check (status in ('Active','Paused','Cancelled'))
);

create or replace function is_admin() returns boolean language sql security definer stable as
$$ select exists (select 1 from profiles where id = auth.uid() and role = 'admin' and not disabled) $$;

alter table profiles enable row level security;  alter table addresses enable row level security;
alter table products enable row level security;  alter table orders enable row level security;
alter table order_items enable row level security; alter table subscriptions enable row level security;

-- customers see and edit only their own data; admins see everything
create policy "own profile" on profiles for select using (id = auth.uid() or is_admin());
create policy "edit own profile (not role)" on profiles for update using (id = auth.uid()) with check (id = auth.uid() and role = 'customer');
create policy "own addresses" on addresses for all using (user_id = auth.uid() or is_admin()) with check (user_id = auth.uid());
create policy "public catalogue" on products for select using (active or is_admin());
create policy "admin manages products" on products for all using (is_admin()) with check (is_admin());
create policy "own orders" on orders for select using (user_id = auth.uid() or is_admin());
create policy "customer creates own order" on orders for insert with check (user_id = auth.uid());
create policy "admin updates orders" on orders for update using (is_admin());
create policy "own order items" on order_items for select using (exists (select 1 from orders o where o.order_no = order_no and (o.user_id = auth.uid() or is_admin())));
create policy "own subscriptions" on subscriptions for all using (user_id = auth.uid() or is_admin()) with check (user_id = auth.uid());

-- Server-side order placement: validates stock and prices from the products table (never trust the browser),
-- decrements stock atomically and writes the order + items. Call with supabase.rpc('place_order', {...}).
create or replace function place_order(p_order_no text, p_address text, p_zone text, p_notes text, p_payment text, p_delivery_fee int, p_items jsonb)
returns void language plpgsql security definer as $$
declare it jsonb; pr products; sub int := 0;
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  for it in select * from jsonb_array_elements(p_items) loop
    select * into pr from products where id = it->>'id' and active and available for update;
    if not found or pr.stock_kg < (it->>'qty')::numeric then raise exception 'Insufficient stock for %', it->>'id'; end if;
    update products set stock_kg = stock_kg - (it->>'qty')::numeric where id = pr.id;
    sub := sub + pr.price * (it->>'qty')::numeric;
  end loop;
  insert into orders(order_no,user_id,address,zone,notes,subtotal,delivery_fee,total,payment_method)
    values (p_order_no,auth.uid(),p_address,p_zone,p_notes,sub,p_delivery_fee,sub+p_delivery_fee,p_payment);
  for it in select * from jsonb_array_elements(p_items) loop
    insert into order_items(order_no,product_id,quantity,price_at_purchase)
      select p_order_no, id, (it->>'qty')::numeric, price from products where id = it->>'id';
  end loop;
end $$;
-- Low-stock threshold: products.low_stock_kg. Recurring orders: schedule a Supabase cron (pg_cron) job that inserts orders for
-- subscriptions where status = 'Active' and next_delivery <= current_date, then advances next_delivery.
