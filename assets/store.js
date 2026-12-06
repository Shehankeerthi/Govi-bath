/*
 * Store: one storage interface for the whole site.
 *
 * Published as a Claude artifact -> window.claude exists -> mode 'shared' (one database for all visitors).
 * Anywhere else (downloaded, GitHub Pages, own domain) -> mode 'local' (this browser's localStorage only).
 * README.md ("Real backend") + supabase/schema.sql show how to swap this file for Supabase.
 * site.js and admin.js only talk to Store.*, so replacing this one file is the whole migration.
 */
const Store = (function(){
  let mode = 'local', db = null;
  const ready = (async () => {
    try{
      if(window.claude && typeof window.claude.use === 'function'){
        const d = await window.claude.use('db');
        if(d){ db = d; mode = 'shared'; }
      }
    }catch(e){ console.warn('Shared database unavailable, using this browser only.', e); }
  })();

  function lsGet(key, fallback){ try{ const r = localStorage.getItem(key); return r ? JSON.parse(r) : fallback; }catch(e){ return fallback; } }
  function lsSet(key, value){ try{ localStorage.setItem(key, JSON.stringify(value)); }catch(e){} }
  async function getMode(){ await ready; return mode; }

  // Generic collection: { id: record } in localStorage, or a db collection in shared mode.
  function col(name, idField){
    const key = 'govibath-' + name;
    const local = () => { const raw = lsGet(key, {}); return Array.isArray(raw) ? Object.fromEntries(raw.map(o => [o[idField], o])) : raw; };
    return {
      async all(){
        await ready;
        if(db){ try{ return (await db.collection(name).get()).docs.map(d => d.data()); }catch(e){ console.warn(e); } }
        return Object.values(local());
      },
      async get(id){
        await ready;
        if(db){ try{ const s = await db.collection(name).doc(id).get(); return s.exists ? s.data() : null; }catch(e){ console.warn(e); } }
        return local()[id] || null;
      },
      async put(id, obj){
        await ready;
        if(db){ try{ await db.collection(name).doc(id).set(obj); return; }catch(e){ console.warn('Shared save failed, saving to this browser instead.', e); } }
        const m = local(); m[id] = obj; lsSet(key, m);
      },
      async patch(id, patch){
        const cur = await this.get(id);
        if(!cur) return false;
        await this.put(id, { ...cur, ...patch });
        return true;
      },
    };
  }
  const orders = col('orders', 'orderNo');
  const customers = col('customers', 'phone');
  const subs = col('subscriptions', 'id');
  const settings = col('settings', 'id');
  const normPhone = p => String(p || '').replace(/[\s-]/g, '');

  // ---------- Products (defaults + admin overrides + admin-added products) ----------
  async function getProducts(includeInactive){
    const ov = ((await settings.get('products')) || {}).overrides || {};
    const custom = ((await settings.get('customProducts')) || {}).list || [];
    const list = PRODUCT_DEFAULTS.concat(custom).map(p => ({ lowStockKg: BUSINESS_CONFIG.defaultLowStockKg, active: true, ...p, ...(ov[p.id] || {}) }));
    return includeInactive ? list : list.filter(p => p.active !== false);
  }
  async function saveProductOverride(id, patch){
    const cur = ((await settings.get('products')) || {}).overrides || {};
    await settings.put('products', { id:'products', overrides: { ...cur, [id]: { ...(cur[id] || {}), ...patch } } });
    return true;
  }
  async function addProduct(p){
    const cur = ((await settings.get('customProducts')) || {}).list || [];
    const id = 'x' + Date.now().toString(36);
    await settings.put('customProducts', { id:'customProducts', list: cur.concat([{ id, badge:'New', look:'', origin:'—', texture:'—', bestFor:'—', available:true, active:true, custom:true, ...p }]) });
    return id;
  }
  async function removeProduct(id){ // custom products are deleted; built-in ones are deactivated
    const cur = ((await settings.get('customProducts')) || {}).list || [];
    if(cur.some(p => p.id === id)) await settings.put('customProducts', { id:'customProducts', list: cur.filter(p => p.id !== id) });
    else await saveProductOverride(id, { active:false });
  }

  // ---------- Orders ----------
  async function placeOrder(order){
    const products = await getProducts(true);
    for(const it of order.items){
      const p = products.find(x => x.id === it.id);
      if(!p || p.active === false || p.available === false || p.stockKg < it.qty)
        throw new Error(`${it.name}: only ${p ? Math.max(0, p.stockKg) : 0} kg available right now.`);
    }
    for(const it of order.items){ const p = products.find(x => x.id === it.id); await saveProductOverride(p.id, { stockKg: p.stockKg - it.qty }); }
    await orders.put(order.orderNo, order);
    return order;
  }
  async function getOrders(){
    const list = await orders.all();
    return list.sort((a, b) => String(b.submitted).localeCompare(String(a.submitted)));
  }
  async function setOrderStatus(orderNo, status){
    const o = await orders.get(orderNo);
    if(!o) return false;
    if(status === 'Cancelled' && o.status !== 'Cancelled'){ // put stock back
      const products = await getProducts(true);
      for(const it of orderItems(o)){ const p = products.find(x => x.id === it.id); if(p && it.unitPrice !== undefined) await saveProductOverride(p.id, { stockKg: p.stockKg + it.qty }); }
    }
    const history = (o.history || []).concat([{ status, at: new Date().toISOString() }]);
    await orders.put(orderNo, { ...o, status, history });
    return true;
  }
  async function updateOrder(orderNo, patch){ return orders.patch(orderNo, patch); }
  // Public order lookup: needs both the order number and the phone number it was placed with.
  async function findOrder(orderNo, phone){
    const o = await orders.get(String(orderNo || '').trim().toUpperCase());
    return o && normPhone(o.phone).slice(-9) === normPhone(phone).slice(-9) ? o : null;
  }
  async function getCustomerOrders(phone){ const k = normPhone(phone); return (await getOrders()).filter(o => normPhone(o.phone) === k); }

  // ---------- Customers ----------
  async function makeRecord(name, phone, password, extra){
    const salt = randomId(8);
    return { role:'customer', disabled:false, addresses:[], email:'', ...extra, name:name.trim(), phone, salt, passHash: await sha256(salt + password), createdAt: new Date().toISOString() };
  }
  async function signUp(name, phone, password, email){
    const key = normPhone(phone);
    if(!name || name.trim().length < 2) throw new Error('Please enter your full name.');
    if(!validPhone(key)) throw new Error('Enter a valid Sri Lankan mobile number, e.g. 077 123 4567.');
    if(!validEmail(email)) throw new Error('That email address doesn\u2019t look right.');
    if(!password || password.length < 6) throw new Error('Choose a password with at least 6 characters.');
    if(await customers.get(key)) throw new Error('An account with this phone number already exists \u2014 try logging in.');
    const rec = await makeRecord(name, key, password, { email: (email || '').trim() });
    await customers.put(key, rec);
    return rec;
  }
  async function logIn(phone, password){
    const rec = await customers.get(normPhone(phone));
    if(!rec || rec.disabled) return null;
    if(rec.passHash){ return (await sha256(rec.salt + password)) === rec.passHash ? rec : null; }
    if(rec.password === password){ // migrate an older plain-text account to a hashed one
      const upgraded = await makeRecord(rec.name, rec.phone, password, { ...rec, password: undefined });
      await customers.put(rec.phone, upgraded); return upgraded;
    }
    return null;
  }
  async function getCustomer(phone){ return customers.get(normPhone(phone)); }
  async function getCustomers(){ return customers.all(); }
  async function updateCustomer(phone, patch){ return customers.patch(normPhone(phone), patch); }
  async function changePassword(phone, oldPw, newPw){
    if(!newPw || newPw.length < 6) throw new Error('New password needs at least 6 characters.');
    if(!(await logIn(phone, oldPw))) throw new Error('Current password is incorrect.');
    const rec = await getCustomer(phone);
    const salt = randomId(8);
    await customers.put(rec.phone, { ...rec, salt, passHash: await sha256(salt + newPw) });
  }
  async function resetPassword(phone){ // admin action: sets a temporary password to give the customer
    const rec = await getCustomer(phone); if(!rec) return null;
    const temp = randomId(4).slice(0, 8);
    const salt = randomId(8);
    await customers.put(rec.phone, { ...rec, salt, passHash: await sha256(salt + temp), password: undefined });
    return temp;
  }

  // ---------- Subscriptions ----------
  async function createSubscription(s){
    const rec = { id:'SUB-' + Date.now().toString(36).toUpperCase() + Math.floor(Math.random() * 90 + 10), status:'Active', createdAt:new Date().toISOString(), ...s };
    await subs.put(rec.id, rec); return rec;
  }
  async function getSubscriptions(phone){
    const all = await subs.all();
    const list = phone ? all.filter(s => normPhone(s.phone) === normPhone(phone)) : all;
    return list.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  }
  async function updateSubscription(id, patch){ return subs.patch(id, patch); }

  // Creates an order for every Active subscription whose next delivery date has arrived.
  // A static site has no scheduler, so the admin dashboard runs this on load (and via a button).
  async function generateDueOrders(){
    const today = isoDay(new Date()), out = { created: [], skipped: [] };
    for(const s of await getSubscriptions()){
      if(s.status !== 'Active' || s.nextDelivery > today) continue;
      const cust = await getCustomer(s.phone);
      const zone = zoneById(s.zone), fee = deliveryFeeFor(s.qty, s.zone);
      const products = await getProducts(true), p = products.find(x => x.id === s.productId);
      if(!p) { out.skipped.push(s.id + ' (product removed)'); continue; }
      const order = {
        orderNo: nextOrderNumber(), name: cust ? cust.name : s.phone, phone: s.phone, address: s.address, zone: zone.label, notes: 'Regular delivery ' + s.id,
        items: [{ id:p.id, name:p.name, qty:s.qty, unitPrice:p.price, lineTotal:p.price * s.qty }],
        subtotal: p.price * s.qty, deliveryFee: fee, total: p.price * s.qty + fee, totalKg: s.qty,
        payment: { method: s.payment || 'cod', status: 'Pending' }, status: 'Pending', source: 'subscription', subscriptionId: s.id,
        submitted: new Date().toISOString(), estDelivery: isoDay(addDays(new Date(), zone.days)), history: [{ status:'Pending', at:new Date().toISOString() }],
      };
      try{
        await placeOrder(order);
        let next = new Date(s.nextDelivery); const step = SUB_FREQUENCIES[s.frequency] || 30;
        while(isoDay(next) <= today) next = addDays(next, step);
        await updateSubscription(s.id, { nextDelivery: isoDay(next) });
        out.created.push(order.orderNo);
      }catch(e){ out.skipped.push(s.id + ' (' + e.message + ')'); }
    }
    return out;
  }

  // ---------- Analytics (counts only, no personal data) ----------
  const EVENT_KEYS = ['pageView', 'calculatorUsed', 'addedToCart', 'checkoutStarted', 'orderCompleted'];
  async function trackEvent(name){
    if(!EVENT_KEYS.includes(name)) return;
    const cur = ((await settings.get('analytics')) || {}).counts || {};
    cur[name] = (cur[name] || 0) + 1;
    await settings.put('analytics', { id:'analytics', counts: cur });
  }
  async function getAnalytics(){ return ((await settings.get('analytics')) || {}).counts || {}; }

  return { getMode, getProducts, saveProductOverride, addProduct, removeProduct, placeOrder, getOrders, findOrder, setOrderStatus, updateOrder, getCustomerOrders,
    signUp, logIn, getCustomer, getCustomers, updateCustomer, changePassword, resetPassword, createSubscription, getSubscriptions, updateSubscription,
    generateDueOrders, trackEvent, getAnalytics, normPhone };
})();
