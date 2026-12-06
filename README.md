# GoviBath — project files

Open `index.html` to preview. Admin: `admin.html` (not linked from the site). Default admin passphrase: `veekade2026` — **change it** (see below).

## Files
```
index.html            Shop, cart drawer, cooking guide, order tracking, checkout, customer account
admin.html            Business dashboard
privacy / terms / refund / cancellation / delivery / subscription .html   Policy pages (starter text — edit [brackets], get reviewed)
assets/data.js        Business config, products, delivery zones, statuses, helpers  <- edit this first
assets/store.js       ALL storage + business rules (stock, orders, accounts, subscriptions)
assets/ui.js          Language toggle (English / සිංහල dictionary), light/dark theme, scroll effects, toasts
assets/site.js        Storefront behaviour      assets/admin.js  Dashboard behaviour      assets/doc.js  Fills policy pages from config
supabase/schema.sql   Real database schema + Row Level Security + server-side place_order()
sitemap.xml, robots.txt   SEO (replace www.example.com with your domain)
```

## What's new in this version
- **Look & feel:** "fresh & modern" green-and-gold theme matching the logo, light **and dark mode** (remembers the visitor's choice, follows the phone's setting by default), new fonts (Bricolage Grotesque headings, Plus Jakarta Sans text, Noto Sans Sinhala).
- **Effects:** scroll-reveal animations, animated counters, floating grains in the hero, live sack fill in the calculator, fly-to-cart animation, slide-out cart drawer, product quick-view, scroll progress bar, back-to-top button. All motion switches off for visitors who ask their device for reduced motion.
- **Sinhala / English** toggle for the whole storefront (policy pages stay English). The Sinhala was machine-written — **have a native speaker check it** before launch. Edit it in `assets/ui.js` (`SI`) and product text in `assets/data.js` (`*_si` fields).
- **Shopping:** search, filter (Everyday / Traditional / Heirloom), sort, quantity steppers on every card, free-delivery progress bar, cart synced across tabs.
- **Customer extras:** preferred delivery date at checkout, one-tap **Reorder**, public **Track order** (order number + phone), weekly regular-delivery option.
- **Content:** rewritten copy, cooking guide with water ratios per variety, sourcing map, regular-delivery and delivery-zone sections, longer FAQ (also published as FAQ structured data for Google).
- **Admin:** 14-day and 6-month sales charts, "needs attention" list (low stock, unpaid bank transfers, deliveries due today), date-range filter, **CSV export** (orders, customers, stock), **printable invoice / packing slips** (single or all filtered orders), dark mode.
- **Fixes:** dates now use Sri Lanka local time (previously orders placed before 5.30 am got yesterday's date), password salts and temporary passwords use the browser's secure random generator.

## Mobile (phones up to ~820 px wide)
- App-style bottom bar (Home · Rice · Cart · Track · Account) with the cart in the middle; the cart and product details open as bottom sheets.
- Page is about 40% shorter: compact side-by-side product cards, swipeable "How it works" and "Our story" cards, a one-line cart strip at checkout, a shorter price table, cooking guide without the large photo, compact delivery-zone rows, FAQ shows 4 questions with "Show all".
- Reorganised footer: quick WhatsApp / Call / Email buttons, Shop and Help links side by side, contact details in one box.

## Photos — please check
- `images/redkekulu.jpg` is an exact copy of `kekulu.jpg`, so Red Rice now shows the drawn grain illustration. Add a real red-rice photo and set `photo:'images/redkekulu.jpg'` in `assets/data.js`.
- The bag photos are labelled **"Vee Kadē"**, not GoviBath. Replace them with GoviBath-branded photos when you have them.

## Before launch — `assets/data.js`
`BUSINESS_CONFIG`: email, phone, WhatsApp number, address, opening hours, **delivery zones/fees/days**, free-delivery kg, minimum order kg, low-stock default, **bank details**, admin passphrase hash.
To set a new admin passphrase, compute `SHA-256("vk-admin:" + yourPassphrase)` (e.g. `echo -n 'vk-admin:mypass' | sha256sum`) and paste it into `adminPassHash`.

## Requirements coverage
| Area | Status |
|---|---|
| Customer registration, login/logout, edit info, multiple saved addresses | Done (Profile tab) |
| Forgot / reset password | Done as WhatsApp request → admin "Reset password" gives a temporary password (no email service on a static site) |
| Orders: current / previous, details, tracking timeline, cancel eligible | Done (My orders) |
| Subscriptions: choose rice/qty/frequency (weekly/2-weekly/monthly)/address/payment; pause, resume, change, cancel | Done (checkout tick-box + Regular deliveries tab) |
| Products: 6 varieties, price/kg, stock shown, unavailable blocked, image, description | Done |
| Cart: add, remove, change qty, subtotal, delivery fee, total, empty | Done |
| Checkout: name, phone, address, area, notes, payment method, summary, confirm | Done, with validation (SL mobile format, address length, min kg, stock) |
| Order record: unique ID, items, qty, **price at purchase**, delivery fee, total, date/time | Done |
| Payment: COD + manual bank transfer; statuses Pending/Paid/Failed/Refunded; transaction ID | Done (admin sets status / reference). Online card = future |
| Delivery: zones, fees, ETA, min order, free-delivery rule, status flow incl. Packed, failed-delivery policy | Done. Delivery-partner info: not built |
| Inventory: add/edit/deactivate/delete product, change price, add/reduce stock, low-stock threshold, mark out of stock, **automatic stock deduction** (restored on cancel) | Done |
| Automatic recurring orders | Partly: due subscriptions become orders when the admin opens the dashboard or clicks the button. True background scheduling needs a server (pg_cron in `schema.sql`) |
| Admin: login/logout, dashboard counts, order search/filter/details/status, customers (search, profile, orders, subs, addresses, disable), analytics (daily/weekly/monthly/total sales, AOV, best/lowest sellers, new/repeat customers) | Done |
| Communication: WhatsApp + email links prefilled per order | Done (manual send). Automated WhatsApp/SMS = future |
| Policies: privacy, terms, refund, cancellation, delivery, subscription | Starter text — replace brackets, get reviewed |
| Mobile: responsive, WhatsApp button, large tap targets | Done — still test on real Android/iPhone |
| SEO: title, description, headings, alt text, Open Graph, product structured data, sitemap, robots | Done. Google Search Console/Analytics need your accounts |
| Content: unsupported claims ("0 middlemen", "pesticide-free", "direct from the mill", "milled within days") | Removed |
| Real photos, supplier info, customer reviews | **You supply** — see `images/README.txt`. No fake reviews were added |

## Security — read this
A static site cannot be secure by itself. What changed: customer passwords are now stored as **salted SHA-256 hashes** (not plain text), the admin passphrase is a hash, all user text is HTML-escaped, and stock/price checks run in `Store`. What has *not* changed, and can't without a server:
- Everything runs in the browser, so a technical visitor can alter data, read other customers' records in local mode, or bypass the admin gate.
- No Row Level Security, no server-side validation, no HTTPS enforcement — those come from your host and from Supabase.

**Do not take real customer data until you move to Supabase.** `supabase/schema.sql` creates the tables (users/profiles, addresses, products, orders, order_items, subscriptions, payments fields), RLS policies (customers see only their own data; admin-only writes to products/orders), and a `place_order()` function that re-checks stock and prices on the server. Then replace the bodies in `assets/store.js` with Supabase client calls (Auth for login, `rpc('place_order')` for checkout) — `site.js` and `admin.js` only call `Store.*`.
I can't create your Supabase project (needs your account/keys); never put the `service_role` key in front-end code — only the public anon key.

## Storage modes
- **Published as a Claude artifact:** shared database across visitors.
- **Anywhere else:** each browser's `localStorage` — orders from customers' phones will *not* reach your admin page. Fine for testing, not for running the shop.
