(function(){
  const $ = id => document.getElementById(id);
  const KEY = 'govibath-admin-ok', C = BUSINESS_CONFIG;
  let started = false;
  const ss = { get:k => { try{ return sessionStorage.getItem(k); }catch(e){ return null; } }, set:(k, v) => { try{ sessionStorage.setItem(k, v); }catch(e){} }, del:k => { try{ sessionStorage.removeItem(k); }catch(e){} } };
  const show = () => { $('adminLogin').hidden = true; $('adminContent').hidden = false; $('adminLogout').hidden = false; init(); };
  if(ss.get(KEY) === '1') show();
  $('adminSubmit').addEventListener('click', async () => {
    if(await sha256('vk-admin:' + $('adminPass').value) === C.adminPassHash){ ss.set(KEY, '1'); $('adminErr').style.display = 'none'; show(); }
    else $('adminErr').style.display = 'block';
  });
  $('adminPass').addEventListener('keydown', e => { if(e.key === 'Enter') $('adminSubmit').click(); });
  $('adminLogout').addEventListener('click', () => { ss.del(KEY); location.reload(); });

  let ORDERS = [], PRODUCTS = [], CUSTOMERS = [], SUBS = [];
  const payLabel = m => (C.paymentMethods.find(x => x.id === m) || {}).label || m || '—';
  const live = o => (o.status || 'Pending') !== 'Cancelled';
  const statusClass = s => 'status-' + (s || 'Pending').replace(/\s+/g, '-');
  const flash = (id, text) => { $(id).textContent = text; setTimeout(() => $(id).textContent = '', 5000); };
  const sum = l => l.reduce((a, o) => a + orderTotal(o), 0);
  const dstr = d => new Date(d).toLocaleDateString('en-LK', { day:'numeric', month:'short' });

  async function refresh(){
    [ORDERS, PRODUCTS, CUSTOMERS, SUBS] = await Promise.all([Store.getOrders(), Store.getProducts(true), Store.getCustomers(), Store.getSubscriptions()]);
    renderOverview(); renderOrders(); renderProducts(); renderCustomers(); renderSubs(); renderAnalytics();
  }

  async function init(){
    if(started) return; started = true;
    const mode = await Store.getMode(), b = $('storeModeBanner');
    b.className = 'store-mode-banner ' + (mode === 'shared' ? 'shared' : 'local');
    b.textContent = mode === 'shared' ? '● Shared data — all visitors write to the same orders, products and customers.' : '● This browser only — orders placed on customers’ own devices will not appear here. See README (“Real backend”).';
    const go = name => { document.querySelectorAll('.admin-tab').forEach(x => x.classList.toggle('on', x.dataset.tab === name)); document.querySelectorAll('.admin-panel-view').forEach(v => v.classList.toggle('show', v.id === 'tab-' + name)); if(name === 'analytics') renderAnalytics(); if(name === 'overview') renderOverview(); };
    document.querySelectorAll('.admin-tab[data-tab]').forEach(tab => tab.addEventListener('click', () => go(tab.dataset.tab)));
    document.querySelectorAll('[data-goto]').forEach(b => b.addEventListener('click', () => go(b.dataset.goto)));
    $('orderFilter').innerHTML = '<option value="">All statuses</option>' + ORDER_STATUSES.map(s => `<option>${s}</option>`).join('');
    $('payFilter').innerHTML += PAYMENT_STATUSES.map(s => `<option>${s}</option>`).join('');
    ['orderSearch', 'orderFilter', 'payFilter', 'dateFrom', 'dateTo'].forEach(id => $(id).addEventListener('input', renderOrders));
    $('custSearch').addEventListener('input', renderCustomers);
    $('genDue').addEventListener('click', async () => { const r = await Store.generateDueOrders(); flash('genMsg', `${r.created.length} order(s) created${r.skipped.length ? ', skipped: ' + r.skipped.join('; ') : ''}.`); await refresh(); });
    $('npAdd').addEventListener('click', addProduct);
    $('printSlips').addEventListener('click', () => printSlips(filteredOrders()));
    $('exportOrders').addEventListener('click', exportOrders);
    $('exportCustomers').addEventListener('click', exportCustomers);
    $('exportProducts').addEventListener('click', exportProducts);
    const r = await Store.generateDueOrders(); // catch up on regular deliveries that fell due
    if(r.created.length) UI.toast(r.created.length + ' regular-delivery order(s) created');
    await refresh();
  }

  // ---------- charts (plain SVG) ----------
  function barChart(svg, data){ // data: [{label, value}]
    const W = svg.clientWidth || 600, H = 220, pad = { l:46, r:8, t:10, b:24 }, max = Math.max(1, ...data.map(d => d.value));
    const nice = Math.pow(10, Math.floor(Math.log10(max))), top = Math.ceil(max / nice) * nice, bw = (W - pad.l - pad.r) / data.length;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    let out = '';
    for(let i = 0; i <= 4; i++){ const y = pad.t + (H - pad.t - pad.b) * i / 4, v = top * (1 - i / 4);
      out += `<line class="grid-line" x1="${pad.l}" x2="${W - pad.r}" y1="${y}" y2="${y}"/><text x="${pad.l - 6}" y="${y + 3}" text-anchor="end">${v >= 1000 ? (v / 1000).toFixed(v % 1000 ? 1 : 0) + 'k' : v}</text>`; }
    data.forEach((d, i) => { const h = (H - pad.t - pad.b) * d.value / top, x = pad.l + i * bw + bw * .18, y = H - pad.b - h;
      out += `<rect class="bar" x="${x}" y="${y}" width="${bw * .64}" height="${Math.max(0, h)}" rx="4"><title>${esc(d.label)}: ${fmt(d.value)}</title></rect>`;
      if(data.length <= 14 && (i % (data.length > 8 ? 2 : 1) === 0)) out += `<text x="${x + bw * .32}" y="${H - 6}" text-anchor="middle">${esc(d.label)}</text>`; });
    svg.innerHTML = out;
  }
  const hbars = (el, rows, unit) => { const max = Math.max(1, ...rows.map(r => r[1])); el.innerHTML = rows.map(([l, v]) => `<div class="hbar-row"><div class="lab"><span>${esc(l)}</span><span>${v}${unit || ''}</span></div><div class="trk"><i style="width:${v / max * 100}%"></i></div></div>`).join('') || '<p class="admin-empty">No data yet.</p>'; };

  // ---------- Dashboard ----------
  function renderOverview(){
    const today = isoDay(new Date()), by = s => ORDERS.filter(o => (o.status || 'Pending') === s).length;
    const todays = ORDERS.filter(o => isoDay(o.submitted) === today && live(o));
    const low = PRODUCTS.filter(p => p.active !== false && p.stockKg <= (p.lowStockKg || 0));
    const dueToday = ORDERS.filter(o => live(o) && o.status !== 'Delivered' && (o.preferredDate || o.estDelivery) === today);
    const cards = [["Today's orders", todays.length, todays.length > 0], ["Today's sales", fmt(sum(todays))], ['Pending', by('Pending'), by('Pending') > 0], ['Confirmed', by('Confirmed')],
      ['Preparing / packed', by('Preparing') + by('Packed')], ['Out for delivery', by('Out for delivery')], ['Deliveries due today', dueToday.length, dueToday.length > 0], ['Active regular deliveries', SUBS.filter(s => s.status === 'Active').length]];
    $('statRow').innerHTML = cards.map(([l, n, hot]) => `<div class="stat-card ${hot ? 'hot' : ''}"><span class="stat-num">${n}</span><span class="stat-label">${l}</span></div>`).join('');
    $('pendingBadge').innerHTML = by('Pending') ? `<span class="cart-count" style="margin-left:6px">${by('Pending')}</span>` : '';
    // chart
    const days = [...Array(14)].map((_, i) => isoDay(addDays(new Date(), i - 13)));
    const data = days.map(d => ({ label:dstr(d + 'T00:00'), value:sum(ORDERS.filter(o => live(o) && isoDay(o.submitted) === d)) }));
    barChart($('salesChart'), data); $('chartTotal').textContent = fmt(data.reduce((a, d) => a + d.value, 0));
    // alerts
    const unpaidBank = ORDERS.filter(o => live(o) && (o.payment || {}).method === 'bank' && (o.payment || {}).status !== 'Paid');
    const alerts = [...low.map(p => [`⚠️ Low stock: ${p.name}`, `${p.stockKg} kg`]), ...unpaidBank.slice(0, 6).map(o => [`🏦 Awaiting bank slip: ${o.orderNo}`, fmt(orderTotal(o))]),
      ...dueToday.map(o => [`🚚 Deliver today: ${o.orderNo}`, o.zone || ''])];
    $('alertList').innerHTML = alerts.map(([a, b]) => `<li><span>${esc(a)}</span><span>${esc(b)}</span></li>`).join('') || '<li style="background:var(--brand-soft)"><span>✅ All clear</span><span></span></li>';
    $('recentBody').innerHTML = ORDERS.slice(0, 6).map(o => `<tr><td><strong>${esc(o.orderNo)}</strong><br><span class="form-note">${esc(o.name)}</span></td><td>${esc(orderItemsText(o))}</td><td class="tnum">${fmt(orderTotal(o))}</td><td><span class="status-pill ${statusClass(o.status)}">${esc(o.status || 'Pending')}</span></td></tr>`).join('') || '<tr><td class="admin-empty">No orders yet.</td></tr>';
    const kg = {}; const since = addDays(new Date(), -30);
    ORDERS.filter(o => live(o) && new Date(o.submitted) >= since).forEach(o => orderItems(o).forEach(i => kg[i.name] = (kg[i.name] || 0) + i.qty));
    hbars($('kgBars'), Object.entries(kg).sort((a, b) => b[1] - a[1]), ' kg');
  }

  // ---------- Orders ----------
  function filteredOrders(){
    const q = $('orderSearch').value.toLowerCase().trim(), sf = $('orderFilter').value, pf = $('payFilter').value, from = $('dateFrom').value, to = $('dateTo').value;
    return ORDERS.filter(o => (!sf || (o.status || 'Pending') === sf) && (!pf || ((o.payment || {}).status || 'Pending') === pf) &&
      (!from || isoDay(o.submitted) >= from) && (!to || isoDay(o.submitted) <= to) &&
      (!q || [o.orderNo, o.name, o.phone, o.address, orderItemsText(o)].join(' ').toLowerCase().includes(q)));
  }
  function renderOrders(){
    const list = filteredOrders();
    $('adminEmpty').hidden = !!list.length; $('orderCount').textContent = `${list.length} order(s) · ${fmt(sum(list.filter(live)))}`;
    const body = $('adminTableBody'); body.innerHTML = '';
    list.forEach(o => {
      const pay = o.payment || { method:'cod', status:'Pending' }, tr = document.createElement('tr');
      tr.innerHTML = `<td><button class="admin-btn ghost" data-open type="button">${esc(o.orderNo)}</button>${o.source === 'subscription' ? '<br><span class="form-note">🔁 regular</span>' : ''}</td>
        <td>${esc(o.name)}<br><span class="form-note">${esc(o.phone)}</span></td><td>${esc(orderItemsText(o))}</td><td class="tnum"><strong>${fmt(orderTotal(o))}</strong></td>
        <td>${new Date(o.submitted).toLocaleString('en-LK', { dateStyle:'medium', timeStyle:'short' })}<br><span class="form-note">→ ${esc(o.preferredDate || o.estDelivery || '—')}</span></td>
        <td>${esc(payLabel(pay.method))}<br><select class="status-select" data-pay>${PAYMENT_STATUSES.map(s => `<option ${s === pay.status ? 'selected' : ''}>${s}</option>`).join('')}</select></td>
        <td><select class="status-select" data-status>${ORDER_STATUSES.map(s => `<option ${s === (o.status || 'Pending') ? 'selected' : ''}>${s}</option>`).join('')}</select></td>
        <td><div class="btn-group"><a class="admin-btn wa" data-notify target="_blank" rel="noopener" href="#">WhatsApp</a><button class="admin-btn ghost" data-mail type="button">Email</button><button class="admin-btn ghost" data-print type="button">🖨 Invoice</button></div></td>`;
      const detail = document.createElement('tr'); detail.className = 'detail-row'; detail.hidden = true;
      detail.innerHTML = `<td colspan="8"><div class="detail-box">
        ${orderItems(o).map(i => `<div>${esc(i.name)} — ${i.qty} kg${i.unitPrice ? ' × ' + fmt(i.unitPrice) + ' = ' + fmt(i.lineTotal) : ''}</div>`).join('')}
        <div>Subtotal ${o.subtotal !== undefined ? fmt(o.subtotal) : '—'} · Delivery ${typeof o.deliveryFee === 'number' ? (o.deliveryFee ? fmt(o.deliveryFee) : 'Free') : esc(o.deliveryFee || '—')} · <strong>Total ${fmt(orderTotal(o))}</strong></div>
        <div>Address: ${esc(o.address)} (${esc(o.zone || '')}) · Deliver on: ${esc(o.preferredDate || o.estDelivery || '—')} · Source: ${esc(o.source || 'checkout')}${o.lang === 'si' ? ' · Customer used Sinhala' : ''}</div>
        ${o.notes ? `<div>Notes: ${esc(o.notes)}</div>` : ''}
        <div>Transaction ID / slip ref: <input data-txn value="${esc(pay.transactionId || '')}"> <button class="admin-btn ghost" data-savetxn type="button">Save</button></div>
        <div class="form-note">History: ${(o.history || []).map(h => esc(h.status) + ' (' + new Date(h.at).toLocaleString('en-LK') + ')').join(' → ') || '—'}</div></div></td>`;
      tr.querySelector('[data-open]').addEventListener('click', () => detail.hidden = !detail.hidden);
      tr.querySelector('[data-status]').addEventListener('change', async e => {
        const ns = e.target.value; if(ns === 'Cancelled' && !confirm('Cancel this order? Stock will be returned.')){ e.target.value = o.status || 'Pending'; return; }
        e.target.disabled = true; await Store.setOrderStatus(o.orderNo, ns); UI.toast(`${o.orderNo} → ${ns}`); await refresh(); });
      tr.querySelector('[data-pay]').addEventListener('change', async e => { await Store.updateOrder(o.orderNo, { payment:{ ...pay, status:e.target.value } }); UI.toast('Payment updated'); await refresh(); });
      detail.querySelector('[data-savetxn]').addEventListener('click', async () => { await Store.updateOrder(o.orderNo, { payment:{ ...pay, transactionId:detail.querySelector('[data-txn]').value.trim() } }); UI.toast('Saved'); await refresh(); });
      const note = () => `Hi ${o.name || ''}, your GoviBath order ${o.orderNo} is now: ${tr.querySelector('[data-status]').value}.` + (pay.method === 'bank' && pay.status !== 'Paid' ? ' Please send your bank-transfer slip on WhatsApp.' : '');
      tr.querySelector('[data-notify]').addEventListener('click', e => { e.currentTarget.href = 'https://wa.me/' + String(o.phone).replace(/[^0-9]/g, '').replace(/^0/, '94') + '?text=' + encodeURIComponent(note()); });
      tr.querySelector('[data-mail]').addEventListener('click', () => { const c = CUSTOMERS.find(x => x.phone === o.phone); if(c && c.email) location.href = 'mailto:' + c.email + '?subject=' + encodeURIComponent('GoviBath order ' + o.orderNo) + '&body=' + encodeURIComponent(note()); else UI.toast('No email address on file for this customer.'); });
      tr.querySelector('[data-print]').addEventListener('click', () => printSlips([o]));
      body.appendChild(tr); body.appendChild(detail);
    });
  }

  // ---------- printable invoice / packing slip ----------
  function printSlips(list){
    if(!list.length){ UI.toast('No orders to print.'); return; }
    const w = window.open('', '_blank'); if(!w){ UI.toast('Allow pop-ups to print.'); return; }
    const slip = o => { const pay = o.payment || {};
      return `<section class="slip"><header><div><img src="${new URL('images/govibath-icon.png', location.href)}" alt=""><div><b>GoviBath</b><small>${esc(C.phone)} · ${esc(C.email)}</small></div></div><div class="r"><h2>Invoice / packing slip</h2><b>${esc(o.orderNo)}</b><small>${new Date(o.submitted).toLocaleDateString('en-LK')}</small></div></header>
        <div class="two"><div><small>Deliver to</small><b>${esc(o.name)}</b><br>${esc(o.phone)}<br>${esc(o.address)}<br>${esc(o.zone || '')}</div><div><small>Delivery date</small><b>${esc(o.preferredDate || o.estDelivery || '—')}</b><br><small>Payment</small>${esc(payLabel(pay.method))} — ${esc(pay.status || 'Pending')}${pay.transactionId ? '<br>Ref: ' + esc(pay.transactionId) : ''}</div></div>
        <table><thead><tr><th>✓</th><th>Rice</th><th>Qty</th><th>Price/kg</th><th>Amount</th></tr></thead><tbody>${orderItems(o).map(i => `<tr><td>☐</td><td>${esc(i.name)}</td><td>${i.qty} kg</td><td>${i.unitPrice ? fmt(i.unitPrice) : ''}</td><td>${i.unitPrice ? fmt(i.lineTotal) : ''}</td></tr>`).join('')}</tbody>
        <tfoot><tr><td colspan="4">Subtotal</td><td>${o.subtotal !== undefined ? fmt(o.subtotal) : ''}</td></tr><tr><td colspan="4">Delivery</td><td>${typeof o.deliveryFee === 'number' ? (o.deliveryFee ? fmt(o.deliveryFee) : 'Free') : esc(o.deliveryFee || '')}</td></tr><tr class="t"><td colspan="4">Total ${pay.method === 'cod' && pay.status !== 'Paid' ? '(collect cash)' : ''}</td><td>${fmt(orderTotal(o))}</td></tr></tfoot></table>
        ${o.notes ? `<p class="n"><small>Notes</small>${esc(o.notes)}</p>` : ''}<p class="thanks">Thank you for choosing GoviBath — from the paddy to your home.</p></section>`; };
    w.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>GoviBath slips (${list.length})</title><style>
      body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;margin:0;padding:24px;background:#eee}
      .slip{background:#fff;max-width:720px;margin:0 auto 24px;padding:28px;border-radius:10px;page-break-after:always}
      header{display:flex;justify-content:space-between;border-bottom:3px solid #1C7C3D;padding-bottom:14px;margin-bottom:16px}
      header > div:first-child{display:flex;gap:10px;align-items:center} header img{height:46px} header b{font-size:20px;display:block}
      .r{text-align:right} h2{margin:0;font-size:14px;text-transform:uppercase;letter-spacing:.08em;color:#1C7C3D} small{display:block;color:#666;font-size:11px;text-transform:uppercase;letter-spacing:.05em}
      .two{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-bottom:16px;font-size:14px;line-height:1.5}
      table{width:100%;border-collapse:collapse;font-size:14px} th,td{padding:8px;border-bottom:1px solid #ddd;text-align:left} th{background:#f2f7ef;font-size:11px;text-transform:uppercase}
      td:last-child,th:last-child{text-align:right} tfoot td{border:none} tfoot .t td{font-weight:800;font-size:16px;border-top:2px solid #111}
      .n{background:#fff6dc;padding:10px;border-radius:6px;font-size:14px} .thanks{text-align:center;color:#666;font-size:12px;margin-top:20px}
      @media print{body{background:#fff;padding:0}.slip{border-radius:0;margin:0;max-width:none}}
    </style></head><body>${list.map(slip).join('')}<script>setTimeout(function(){print()},400)<\/script></body></html>`);
    w.document.close();
  }

  // ---------- CSV export ----------
  function download(name, rows){
    const csv = rows.map(r => r.map(v => { const s = String(v == null ? '' : v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(',')).join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type:'text/csv;charset=utf-8' })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  const stamp = () => isoDay(new Date());
  function exportOrders(){
    download(`govibath-orders-${stamp()}.csv`, [['Order no', 'Placed', 'Customer', 'Phone', 'Address', 'Zone', 'Items', 'Total kg', 'Subtotal', 'Delivery fee', 'Total', 'Payment method', 'Payment status', 'Transaction ref', 'Status', 'Delivery date', 'Source', 'Notes'],
      ...filteredOrders().map(o => { const p = o.payment || {}; return [o.orderNo, new Date(o.submitted).toLocaleString('en-LK'), o.name, o.phone, o.address, o.zone, orderItemsText(o), o.totalKg || '', o.subtotal, o.deliveryFee, orderTotal(o), payLabel(p.method), p.status, p.transactionId, o.status, o.preferredDate || o.estDelivery, o.source, o.notes]; })]);
  }
  function exportCustomers(){
    download(`govibath-customers-${stamp()}.csv`, [['Name', 'Phone', 'Email', 'Joined', 'Orders', 'Total spent', 'Active subscriptions', 'Disabled', 'Addresses'],
      ...CUSTOMERS.map(c => { const os = ORDERS.filter(o => o.phone === c.phone && live(o)); return [c.name, c.phone, c.email, isoDay(c.createdAt), os.length, sum(os), SUBS.filter(s => s.phone === c.phone && s.status === 'Active').length, c.disabled ? 'yes' : 'no', (c.addresses || []).map(a => a.label + ': ' + a.address).join(' | ')]; })]);
  }
  function exportProducts(){
    download(`govibath-stock-${stamp()}.csv`, [['ID', 'Name', 'Price/kg', 'Shop price/kg', 'Stock kg', 'Low-stock at', 'Available', 'Active'], ...PRODUCTS.map(p => [p.id, p.name, p.price, p.retail, p.stockKg, p.lowStockKg, p.available !== false ? 'yes' : 'no', p.active !== false ? 'yes' : 'no'])]);
  }

  // ---------- Products & stock ----------
  function renderProducts(){
    const body = $('productRows'); body.innerHTML = '';
    PRODUCTS.forEach(p => {
      const low = p.stockKg <= p.lowStockKg, tr = document.createElement('tr');
      tr.innerHTML = `<td><strong>${esc(p.name)}</strong>${p.active === false ? ' <em class="form-note">(hidden)</em>' : ''}${low ? '<br><span class="low-flag">⚠ Low stock</span>' : ''}</td>
        <td><input type="number" min="0" value="${p.price}" data-f="price"></td><td><input type="number" min="0" value="${p.retail}" data-f="retail"></td>
        <td><input type="number" min="0" value="${p.stockKg}" data-f="stockKg"></td><td><input type="number" min="0" value="${p.lowStockKg}" data-f="lowStockKg"></td>
        <td><input type="number" placeholder="±kg" data-adj style="width:72px"></td>
        <td><label class="check" style="font-size:.82rem"><input type="checkbox" data-f="available" ${p.available !== false ? 'checked' : ''}> Available</label></td>
        <td><div class="btn-group"><button class="admin-btn" data-save type="button">Save</button><button class="admin-btn ghost" data-toggle type="button">${p.active === false ? 'Show' : (p.custom ? 'Delete' : 'Hide')}</button></div></td>`;
      const g = f => tr.querySelector(`[data-f="${f}"]`);
      tr.querySelector('[data-save]').addEventListener('click', async () => {
        const adj = Number(tr.querySelector('[data-adj]').value) || 0, stock = Math.max(0, (Number(g('stockKg').value) || 0) + adj);
        await Store.saveProductOverride(p.id, { price:Number(g('price').value) || p.price, retail:Number(g('retail').value) || p.retail, stockKg:stock, lowStockKg:Number(g('lowStockKg').value) || 0, available:g('available').checked });
        UI.toast(p.name + ' saved'); await refresh();
      });
      tr.querySelector('[data-toggle]').addEventListener('click', async () => {
        if(p.active === false) await Store.saveProductOverride(p.id, { active:true });
        else if(confirm(p.custom ? 'Delete this product?' : 'Hide this product from the shop?')) await Store.removeProduct(p.id);
        await refresh();
      });
      body.appendChild(tr);
    });
  }
  async function addProduct(){
    const n = $('npName').value.trim(), price = Number($('npPrice').value), stock = Number($('npStock').value);
    if(!n || !(price > 0) || $('npStock').value === '' || !(stock >= 0)){ $('npMsg').textContent = 'Name, price and stock are required.'; $('npMsg').style.display = 'block'; return; }
    await Store.addProduct({ name:n, desc:$('npDesc').value.trim(), price, retail:Number($('npRetail').value) || price, stockKg:stock, image:$('npImage').value.trim() || undefined });
    $('npMsg').style.display = 'none'; ['npName', 'npDesc', 'npPrice', 'npRetail', 'npStock', 'npImage'].forEach(id => $(id).value = ''); UI.toast('Product added'); await refresh();
  }

  // ---------- Customers ----------
  function renderCustomers(){
    const q = $('custSearch').value.toLowerCase().trim(), body = $('custBody'); body.innerHTML = '';
    const list = CUSTOMERS.filter(c => !q || [c.name, c.phone, c.email].join(' ').toLowerCase().includes(q));
    if(!list.length){ body.innerHTML = '<tr><td colspan="8" class="admin-empty">No customers yet.</td></tr>'; return; }
    list.forEach(c => {
      const os = ORDERS.filter(o => o.phone === c.phone), ss_ = SUBS.filter(s => s.phone === c.phone), tr = document.createElement('tr');
      tr.innerHTML = `<td><strong>${esc(c.name)}</strong></td><td class="tnum">${esc(c.phone)}</td><td>${esc(c.email || '—')}</td><td>${os.length}</td><td class="tnum">${fmt(sum(os.filter(live)))}</td><td>${ss_.length}</td><td>${c.disabled ? '<span class="status-pill status-Cancelled">Disabled</span>' : '<span class="status-pill status-Active">Active</span>'}</td>
        <td><div class="btn-group"><button class="admin-btn ghost" data-view type="button">Details</button><button class="admin-btn ghost" data-dis type="button">${c.disabled ? 'Enable' : 'Disable'}</button><button class="admin-btn ghost" data-reset type="button">Reset password</button></div></td>`;
      const d = document.createElement('tr'); d.hidden = true; d.className = 'detail-row';
      d.innerHTML = `<td colspan="8"><div class="detail-box"><div><strong>Addresses:</strong> ${(c.addresses || []).map(a => esc(a.label) + ': ' + esc(a.address)).join(' · ') || 'none saved'}</div>
        <div><strong>Orders:</strong> ${os.map(o => esc(o.orderNo) + ' (' + esc(o.status || 'Pending') + ', ' + fmt(orderTotal(o)) + ')').join(', ') || 'none'}</div>
        <div><strong>Regular deliveries:</strong> ${ss_.map(s => esc(s.name) + ' ' + s.qty + ' kg ' + esc(s.frequency) + ' — ' + esc(s.status)).join(', ') || 'none'}</div><div>Joined ${new Date(c.createdAt).toLocaleDateString('en-LK')}</div></div></td>`;
      tr.querySelector('[data-view]').addEventListener('click', () => d.hidden = !d.hidden);
      tr.querySelector('[data-dis]').addEventListener('click', async () => { await Store.updateCustomer(c.phone, { disabled:!c.disabled }); await refresh(); });
      tr.querySelector('[data-reset]').addEventListener('click', async () => { const tmp = await Store.resetPassword(c.phone); prompt('Temporary password for ' + c.name + ' — send it to them and ask them to change it under Profile:', tmp); });
      body.appendChild(tr); body.appendChild(d);
    });
  }

  // ---------- Regular deliveries ----------
  function renderSubs(){
    $('subBody').innerHTML = SUBS.map(s => { const c = CUSTOMERS.find(x => x.phone === s.phone);
      return `<tr><td class="tnum">${esc(s.id)}</td><td>${esc(c ? c.name : s.phone)}<br><span class="form-note">${esc(s.phone)}</span></td><td>${esc(s.name)}</td><td>${s.qty} kg</td><td>${esc(s.frequency)}</td><td>${esc(s.nextDelivery)}</td><td><span class="status-pill status-${esc(s.status)}">${esc(s.status)}</span></td></tr>`; }).join('') || '<tr><td colspan="7" class="admin-empty">No regular deliveries yet.</td></tr>';
  }

  // ---------- Analytics ----------
  async function renderAnalytics(){
    const now = new Date(), L = ORDERS.filter(live);
    const week = L.filter(o => new Date(o.submitted) >= addDays(now, -7)), month = L.filter(o => { const d = new Date(o.submitted); return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear(); });
    const byPhone = {}; L.forEach(o => byPhone[o.phone] = (byPhone[o.phone] || 0) + 1);
    const repeat = Object.values(byPhone).filter(n => n > 1).length, newC = CUSTOMERS.filter(c => new Date(c.createdAt) >= addDays(now, -30)).length;
    const kgAll = L.reduce((a, o) => a + orderItems(o).reduce((b, i) => b + i.qty, 0), 0);
    const cards = [['Sales today', fmt(sum(L.filter(o => isoDay(o.submitted) === isoDay(now))))], ['Sales, last 7 days', fmt(sum(week))], ['Sales this month', fmt(sum(month))], ['Total sales', fmt(sum(L))], ['Orders', L.length],
      ['Average order', fmt(L.length ? sum(L) / L.length : 0)], ['Rice sold', kgAll + ' kg'], ['Customers', CUSTOMERS.length], ['New customers (30d)', newC], ['Repeat customers', repeat]];
    $('salesRow').innerHTML = cards.map(([l, n]) => `<div class="stat-card"><span class="stat-num">${n}</span><span class="stat-label">${l}</span></div>`).join('');
    const months = [...Array(6)].map((_, i) => { const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1); return { y:d.getFullYear(), m:d.getMonth(), label:d.toLocaleDateString('en-LK', { month:'short' }) }; });
    barChart($('monthChart'), months.map(mm => ({ label:mm.label, value:sum(L.filter(o => { const d = new Date(o.submitted); return d.getFullYear() === mm.y && d.getMonth() === mm.m; })) })));
    const kg = {}; PRODUCTS.forEach(p => kg[p.name] = 0); L.forEach(o => orderItems(o).forEach(i => { if(i.name in kg) kg[i.name] += i.qty; }));
    const rank = Object.entries(kg).sort((a, b) => b[1] - a[1]), li = a => a.map(([n, k]) => `<li>${esc(n)} — ${k} kg sold</li>`).join('');
    $('bestList').innerHTML = li(rank.slice(0, 3)); $('worstList').innerHTML = li(rank.slice(-3).reverse());
    const counts = await Store.getAnalytics();
    hbars($('funnelBars'), [['Visited the site', counts.pageView || 0], ['Used the calculator', counts.calculatorUsed || 0], ['Added to cart', counts.addedToCart || 0], ['Started checkout', counts.checkoutStarted || 0], ['Completed an order', counts.orderCompleted || 0]]);
  }
  addEventListener('resize', () => { clearTimeout(renderOverview.t); renderOverview.t = setTimeout(() => { if(started){ renderOverview(); renderAnalytics(); } }, 250); });
})();
