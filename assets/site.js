(async function(){
  const $ = id => document.getElementById(id);
  const pick = UI.pick, toast = UI.toast;
  const C = BUSINESS_CONFIG, MAX = C.maxPerItemKg;
  Store.trackEvent('pageView');

  // ---------------- static business details ----------------
  $('footerEmail').textContent = C.email; $('footerPhone').textContent = C.phone; $('footerAddress').textContent = C.address;
  $('year').textContent = new Date().getFullYear(); $('statFree').dataset.count = C.freeDeliveryOverKg;
  $('cPhone').href = 'tel:' + C.phone.replace(/\s/g, ''); $('cPhone').querySelector('.val').textContent = C.phone;
  $('cEmail').href = 'mailto:' + C.email; $('cEmail').querySelector('.val').textContent = C.email;
  $('cHours').querySelector('.val').textContent = C.hours;
  $('footerCall').href = 'tel:' + C.phone.replace(/\s/g, ''); $('footerMail').href = 'mailto:' + C.email; $('footerHours').textContent = C.hours;

  // ---------------- products ----------------
  let PRODUCTS = await Store.getProducts();
  const isOut = p => p.available === false || p.stockKg <= 0;
  const findP = id => PRODUCTS.find(p => p.id === id);
  const badgeLabel = b => t('b.' + b, b);
  const statusLabel = s => t('s.' + s, s === 'Pending' ? 'Order placed' : s);
  const zoneLabel = z => pick(z, 'label');
  const payLabel = id => pick(C.paymentMethods.find(m => m.id === id) || { label:id }, 'label');
  const media = (p, eager) => { const src = productImage(p); return grainSVG(p) + (src ? `<img src="${esc(src)}" alt="${esc(p.name)} rice" ${eager ? '' : 'loading="lazy"'} onerror="this.remove()">` : ''); };
  async function reloadProducts(){ PRODUCTS = await Store.getProducts(); renderShop(); renderCalcPills(); updateCalc(); renderCart(); }

  // ---------------- hero decoration ----------------
  const grains = $('grains');
  for(let i = 0; i < 22; i++){
    const g = document.createElement('i');
    g.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 100}%;--r:${Math.random() * 180}deg;animation-delay:${-Math.random() * 14}s;animation-duration:${10 + Math.random() * 10}s;transform:scale(${.6 + Math.random() * .8})`;
    grains.appendChild(g);
  }
  function renderMarquee(){
    const items = [t('mq1', 'Cash on delivery'), t('mq2', 'Free delivery from {n} kg', { n:C.freeDeliveryOverKg }), t('mq3', 'Pause or change regular deliveries any time'),
      t('mq4', 'Sealed & labelled bags'), t('mq5', 'Delivering island-wide'), t('mq6', 'Six Sri Lankan varieties'), t('mq7', 'Track every order live')];
    $('marquee').innerHTML = [...items, ...items].map(s => `<span>${esc(s)}</span>`).join('');
  }

  // ---------------- calculator ----------------
  let calcId = (PRODUCTS.find(p => !isOut(p)) || PRODUCTS[0]).id;
  const slider = $('qtySlider');
  for(let i = 0; i < 34; i++){
    const cx = 25 + Math.random() * 70, cy = 20 + Math.random() * 110, el = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
    el.setAttribute('cx', cx); el.setAttribute('cy', cy); el.setAttribute('rx', 2.4); el.setAttribute('ry', 1.1);
    el.setAttribute('fill', 'rgba(46,32,21,0.18)'); el.setAttribute('transform', `rotate(${Math.random() * 180} ${cx} ${cy})`);
    $('grainDots').appendChild(el);
  }
  [5, 10, 25, 50].forEach(v => { const c = document.createElement('button'); c.type = 'button'; c.className = 'chip'; c.dataset.v = v; c.textContent = v + ' kg'; $('chips').appendChild(c); });
  $('chips').addEventListener('click', e => { const c = e.target.closest('.chip'); if(c){ slider.value = c.dataset.v; updateCalc(); trackCalc(); } });
  function renderCalcPills(){
    $('calcVarieties').innerHTML = PRODUCTS.map(p => `<button type="button" role="radio" class="vp ${p.id === calcId ? 'on' : ''}" aria-checked="${p.id === calcId}" data-id="${p.id}" ${isOut(p) ? 'disabled' : ''}>${esc(pick(p, 'name'))}</button>`).join('');
  }
  $('calcVarieties').addEventListener('click', e => { const b = e.target.closest('.vp'); if(b && !b.disabled){ calcId = b.dataset.id; renderCalcPills(); updateCalc(); trackCalc(); } });
  let calcTracked = false; const trackCalc = () => { if(!calcTracked){ calcTracked = true; Store.trackEvent('calculatorUsed'); } };
  function updateCalc(){
    const p = findP(calcId) || PRODUCTS[0], q = clampQty(slider.value);
    $('qtyLabel').textContent = q + ' kg'; $('sackKg').textContent = q + ' kg';
    $('priceNow').textContent = fmt(p.price * q);
    $('priceWas').textContent = p.retail > p.price ? fmt(p.retail * q) : '';
    $('saveBadge').textContent = t('typicalSave', 'Typical saving {x}', { x:fmt(Math.max(0, (p.retail - p.price) * q)) });
    $('saveBadge').style.display = p.retail > p.price ? '' : 'none';
    $('perKg').textContent = t('calcLine', '{name} · {p} per kg × {q} kg · delivery from {fee} (free from {free} kg)', { name:pick(p, 'name'), p:fmt(p.price), q, fee:fmt(Math.min(...C.zones.map(z => z.fee))), free:C.freeDeliveryOverKg });
    $('chips').querySelectorAll('.chip').forEach(c => c.classList.toggle('on', Number(c.dataset.v) === q));
    const fill = $('sackFill'); fill.style.transform = `scaleY(${Math.max(.06, q / 50)})`; fill.setAttribute('fill', (p.g && p.g.tones) ? p.g.tones[1] : '#EADFBF');
    $('sackKg').setAttribute('fill', q > 22 ? (p.id === 'kaluheenati' || p.id === 'redkekulu' ? '#fff' : '#13602D') : 'var(--brand-strong)');
    slider.style.background = '';
  }
  slider.addEventListener('input', () => { updateCalc(); trackCalc(); });
  $('calcAdd').addEventListener('click', e => cartAdd(calcId, clampQty(slider.value), e.currentTarget));

  // ---------------- shop grid ----------------
  const qtyState = {}; let filter = 'all';
  const FILTERS = ['all', 'Everyday', 'Traditional', 'Heirloom'];
  function renderFilters(){
    $('shopFilters').innerHTML = FILTERS.filter(f => f === 'all' || PRODUCTS.some(p => p.badge === f)).map(f => `<button type="button" class="chip ${f === filter ? 'on' : ''}" data-f="${f}">${esc(f === 'all' ? t('all', 'All') : badgeLabel(f))}</button>`).join('');
  }
  $('shopFilters').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if(b){ filter = b.dataset.f; renderShop(); } });
  $('shopSearch').addEventListener('input', () => renderShop());
  $('shopSort').addEventListener('change', () => renderShop());
  function stockHtml(p){
    if(isOut(p)) return `<div class="stock out">${t('outOfStock', 'Out of stock')}</div>`;
    const low = p.stockKg <= (p.lowStockKg || 30), pct = Math.max(6, Math.min(100, p.stockKg / 5));
    return `<div class="stock ${low ? 'low' : ''}">${low ? t('onlyLeft', 'Only {n} kg left', { n:p.stockKg }) : t('kgAvail', '{n} kg available', { n:p.stockKg })}<div class="stock-bar"><i style="width:${pct}%"></i></div></div>`;
  }
  function renderShop(){
    renderFilters();
    const q = $('shopSearch').value.trim().toLowerCase(), sort = $('shopSort').value;
    let list = PRODUCTS.filter(p => filter === 'all' || p.badge === filter);
    if(q) list = list.filter(p => ['name','name_si','desc','desc_si','look','look_si','bestFor','bestFor_si','texture','texture_si','origin','origin_si','badge'].map(f => p[f] || '').join(' ').toLowerCase().includes(q) || badgeLabel(p.badge).toLowerCase().includes(q));
    const cmp = { popular:(a, b) => (a.popular || 99) - (b.popular || 99), low:(a, b) => a.price - b.price, high:(a, b) => b.price - a.price, save:(a, b) => (b.retail - b.price) - (a.retail - a.price) }[sort];
    list = list.slice().sort((a, b) => (isOut(a) - isOut(b)) || cmp(a, b));
    const grid = $('productGrid');
    if(!list.length){ grid.innerHTML = `<div class="empty-state">${t('noMatch', 'No rice matches that search. Try another word.')}</div>`; return; }
    grid.innerHTML = list.map((p, i) => {
      const out = isOut(p), qv = qtyState[p.id] || 5, save = p.retail - p.price;
      return `<article class="card reveal" style="--d:${(i % 3) * .07}s" data-id="${p.id}">
        <div class="card-media" data-open="${p.id}" role="button" tabindex="0" aria-label="${esc(t('details', 'Details'))}: ${esc(pick(p, 'name'))}">
          ${media(p)}<span class="badge ${esc(p.badge)}">${esc(badgeLabel(p.badge))}</span>
          ${save > 0 && !out ? `<span class="save-tag">${t('saveX', 'Save {x}', { x:fmt(save) })}${t('perKg', '/kg')}</span>` : ''}
          ${out ? `<div class="out-veil">${t('outOfStock', 'Out of stock')}</div>` : ''}
        </div>
        <div class="card-body">
          <div class="card-title"><h3>${esc(pick(p, 'name'))}</h3><span class="si">${esc(UI.lang() === 'si' ? p.name : (p.name_si || ''))}</span></div>
          <p class="desc">${esc(pick(p, 'desc'))}</p>
          <div class="meta"><span>${esc(pick(p, 'texture'))}</span><span>${esc(pick(p, 'origin'))}</span></div>
          ${stockHtml(p)}
          <div class="price-row"><span class="now">${fmt(p.price)}</span><span class="unit">${t('perKg', '/kg')}</span>${p.retail > p.price ? `<span class="was">${fmt(p.retail)}</span>` : ''}</div>
          <div class="buy-row">
            <div class="stepper" aria-label="Quantity">
              <button type="button" data-step="-1" ${out ? 'disabled' : ''} aria-label="Less">−</button>
              <input type="number" min="1" max="${Math.min(MAX, p.stockKg)}" value="${qv}" data-qty inputmode="numeric" ${out ? 'disabled' : ''} aria-label="Kilograms">
              <span class="kg">kg</span>
              <button type="button" data-step="1" ${out ? 'disabled' : ''} aria-label="More">+</button>
            </div>
            <button type="button" class="btn add-btn" data-add ${out ? 'disabled' : ''}>${out ? t('unavailable', 'Unavailable') : t('add', 'Add to cart')}</button>
          </div>
          <button type="button" class="link-btn" data-open="${p.id}" style="align-self:flex-start">${t('details', 'Details')} &amp; ${t('nav.cook', 'cooking guide').toLowerCase()} →</button>
        </div></article>`;
    }).join('');
    UI.reveal(grid);
  }
  const grid = $('productGrid');
  grid.addEventListener('click', e => {
    const card = e.target.closest('.card'); if(!card) return;
    const id = card.dataset.id, p = findP(id), input = card.querySelector('[data-qty]');
    const step = e.target.closest('[data-step]');
    if(step){ const v = clampQty(Number(input.value) + Number(step.dataset.step), Math.min(MAX, p.stockKg)); input.value = qtyState[id] = v; return; }
    if(e.target.closest('[data-add]')){ cartAdd(id, clampQty(input.value, Math.min(MAX, p.stockKg)), e.target.closest('[data-add]')); return; }
    if(e.target.closest('[data-open]')) openModal(p);
  });
  grid.addEventListener('keydown', e => { const m = e.target.closest('.card-media'); if(m && (e.key === 'Enter' || e.key === ' ')){ e.preventDefault(); openModal(findP(m.dataset.open)); } });
  grid.addEventListener('change', e => { if(e.target.matches('[data-qty]')){ const id = e.target.closest('.card').dataset.id; e.target.value = qtyState[id] = clampQty(e.target.value, Math.min(MAX, findP(id).stockKg)); } });

  // ---------------- product modal ----------------
  const modal = $('productModal'); let lastFocus = null;
  function openModal(p){
    lastFocus = document.activeElement;
    $('modalMedia').innerHTML = media(p, true);
    const c = p.cook || {}, out = isOut(p);
    $('modalInfo').innerHTML = `<span class="badge ${esc(p.badge)}" style="position:static;align-self:flex-start;background:var(--surface-2)">${esc(badgeLabel(p.badge))}</span>
      <h3 id="modalName">${esc(pick(p, 'name'))} <small style="font-size:.9rem;color:var(--muted);font-weight:600">${esc(UI.lang() === 'si' ? p.name : (p.name_si || ''))}</small></h3>
      <p style="color:var(--muted);margin:0">${esc(pick(p, 'desc'))}</p>
      <div class="specs">
        <div><small>${t('origin', 'Origin')}</small><span>${esc(pick(p, 'origin'))}</span></div><div><small>${t('texture', 'Texture')}</small><span>${esc(pick(p, 'texture'))}</span></div>
        <div><small>${t('bestFor', 'Best for')}</small><span>${esc(pick(p, 'bestFor'))}</span></div><div><small>${t('stock', 'Stock')}</small><span>${out ? t('outOfStock', 'Out of stock') : t('kgAvail', '{n} kg available', { n:p.stockKg })}</span></div>
        ${c.water ? `<div><small>${t('water', 'Water per cup')}</small><span>${esc(c.water)}</span></div><div><small>${t('time', 'Cook time (min)')}</small><span>${esc(c.time)}</span></div>` : ''}
      </div>
      <p style="font-size:.88rem;color:var(--muted);margin:0">${esc(pick(p, 'look'))}</p>
      <div class="price-row"><span class="now">${fmt(p.price)}</span><span class="unit">${t('perKg', '/kg')}</span>${p.retail > p.price ? `<span class="was">${fmt(p.retail)}</span>` : ''}</div>
      <div class="buy-row">${[5, 10, 25].map(n => `<button type="button" class="btn ${n === 10 ? '' : 'btn-ghost'} btn-sm" data-madd="${n}" ${out || p.stockKg < n ? 'disabled' : ''}>${t('addKg', 'Add {n} kg', { n })}</button>`).join('')}</div>`;
    $('modalInfo').querySelectorAll('[data-madd]').forEach(b => b.addEventListener('click', () => { closeModal(); cartAdd(p.id, Number(b.dataset.madd), b); }));
    modal.classList.add('show'); document.body.style.overflow = 'hidden'; modal.querySelector('.modal-close').focus();
  }
  function closeModal(){ modal.classList.remove('show'); document.body.style.overflow = ''; if(lastFocus) lastFocus.focus(); }
  modal.querySelectorAll('[data-close]').forEach(el => el.addEventListener('click', closeModal));

  // ---------------- price table ----------------
  function renderPriceTable(){
    $('priceTableBody').innerHTML = PRODUCTS.map(p => { const s = Math.max(0, p.retail - p.price);
      return `<tr><td><strong>${esc(pick(p, 'name'))}</strong></td><td class="num">${fmt(p.price)}</td><td class="num hide-m">${fmt(p.retail)}</td><td class="num save-cell">${fmt(s)}</td><td class="num save-cell">${fmt(s * 10)}</td></tr>`; }).join('');
  }

  // ---------------- cooking guide ----------------
  let cookId = PRODUCTS[0].id;
  function renderCook(){
    const list = PRODUCTS.filter(p => p.cook);
    if(!list.length){ $('cook').hidden = true; return; }
    if(!list.some(p => p.id === cookId)) cookId = list[0].id;
    $('cookTabs').innerHTML = list.map(p => `<button type="button" class="chip ${p.id === cookId ? 'on' : ''}" data-cook="${p.id}">${esc(pick(p, 'name'))}</button>`).join('');
    const p = findP(cookId), c = p.cook;
    $('cookPanel').innerHTML = `<div class="cook-media">${media(p)}</div>
      <div class="cook-info fade-swap"><span class="badge ${esc(p.badge)}" style="position:static;display:inline-block;background:var(--surface-2);margin-bottom:12px">${esc(badgeLabel(p.badge))}</span>
        <h3>${esc(pick(p, 'name'))}</h3><p style="color:var(--muted)">${esc(pick(p, 'bestFor'))} · ${esc(pick(p, 'texture'))}</p>
        <div class="cook-stats"><div><b>1 : ${esc(c.water)}</b><span>${t('water', 'Water per cup')}</span></div><div><b>${esc(c.soak)}</b><span>${t('soak', 'Soak')}</span></div><div><b>${esc(c.time)}</b><span>${t('time', 'Cook time (min)')}</span></div></div>
        <div class="cook-tip">${esc(pick(c, 'tip'))}</div>
        <p class="small-note">${t('cookNote', 'For 1 cup of rice on the stove. Use a little less water in a rice cooker.')}</p></div>`;
  }
  $('cookTabs').addEventListener('click', e => { const b = e.target.closest('[data-cook]'); if(b){ cookId = b.dataset.cook; renderCook(); } });

  // ---------------- delivery zones ----------------
  function renderZones(){
    $('zoneGrid').innerHTML = C.zones.map((z, i) => `<div class="zone reveal" style="--d:${i * .08}s"><h3>${esc(zoneLabel(z))}</h3><div class="fee">${fmt(z.fee)}</div><div class="eta">${t('zoneEta', 'About {n} days', { n:z.days })}</div></div>`).join('');
    $('freeNotice').textContent = t('freeNotice', 'Free delivery to any area on orders of {n} kg or more. Minimum order {m} kg.', { n:C.freeDeliveryOverKg, m:C.minOrderKg });
    UI.reveal($('zoneGrid'));
  }

  // ---------------- FAQ ----------------
  const FAQ = [
    { q:'Where do you deliver?', q_si:'ඔබ බෙදාහරින්නේ කොහේටද?',
      a:`Across Sri Lanka. Fees and times depend on your area — see the delivery section above or our <a href="delivery.html">Delivery policy</a>. Orders of ${C.freeDeliveryOverKg} kg or more are delivered free.`,
      a_si:`ශ්‍රී ලංකාව පුරා. ගාස්තු සහ කාලය ඔබේ ප්‍රදේශය අනුව වෙනස් වේ — <a href="delivery.html">බෙදාහැරීමේ ප්‍රතිපත්තිය</a> බලන්න. කිලෝ ${C.freeDeliveryOverKg} හෝ ඊට වැඩි ඇණවුම් නොමිලේ බෙදාහරිනු ලැබේ.` },
    { q:'How do I pay?', q_si:'මම ගෙවන්නේ කොහොමද?',
      a:'Cash on delivery, or bank transfer — send us the slip on WhatsApp with your order number. Card payments may come later.',
      a_si:'භාණ්ඩ ලැබුණු පසු මුදලින්, හෝ බැංකු මාරුවෙන් — ඔබේ ඇණවුම් අංකය සමඟ රිසිට්පත WhatsApp කරන්න.' },
    { q:'Is there a minimum order?', q_si:'අවම ඇණවුමක් තිබේද?',
      a:`Yes — ${C.minOrderKg} kg per order, and up to ${MAX} kg of each variety. For larger or business orders, message us on WhatsApp.`,
      a_si:`ඔව් — ඇණවුමකට කිලෝ ${C.minOrderKg}, එක් වර්ගයකින් කිලෝ ${MAX} දක්වා. විශාල හෝ ව්‍යාපාරික ඇණවුම් සඳහා WhatsApp කරන්න.` },
    { q:'Can I choose my delivery date?', q_si:'බෙදාහැරීමේ දිනය මට තෝරාගත හැකිද?',
      a:'Yes. At checkout pick any date from the earliest available day for your area. We’ll confirm on WhatsApp if anything changes.',
      a_si:'ඔව්. ගෙවීමේදී ඔබේ ප්‍රදේශයට ලබාගත හැකි මුල්ම දින සිට ඕනෑම දිනයක් තෝරන්න.' },
    { q:'How does regular delivery work?', q_si:'නිතිපතා බෙදාහැරීම ක්‍රියා කරන්නේ කොහොමද?',
      a:'Tick “Repeat this order regularly” at checkout and choose weekly, every two weeks or monthly. Change rice, quantity, date or address, pause, resume or cancel any time under <strong>Regular deliveries</strong>. See the <a href="subscription.html">Subscription policy</a>.',
      a_si:'ගෙවීමේදී “මෙම ඇණවුම නිතිපතා නැවත කරන්න” සලකුණු කර වාර ගණන තෝරන්න. <strong>නිතිපතා බෙදාහැරීම්</strong> යටතේ ඕනෑම වේලාවක වෙනස් කිරීමට, නවතා තැබීමට හෝ අවලංගු කිරීමට හැකිය.' },
    { q:'Can I cancel an order?', q_si:'ඇණවුමක් අවලංගු කළ හැකිද?',
      a:'Orders that are still Pending or Confirmed can be cancelled from <strong>My orders</strong>. After packing, contact us. See the <a href="cancellation.html">Cancellation policy</a>.',
      a_si:'“ඇණවුම් කළා” හෝ “තහවුරුයි” තත්ත්වයේ ඇති ඇණවුම් <strong>මගේ ඇණවුම්</strong> තුළින් අවලංගු කළ හැකිය. ඇසුරුම් කිරීමෙන් පසු අප අමතන්න.' },
    { q:'Which rice should I choose?', q_si:'මා තෝරාගත යුත්තේ කුමන සහල්ද?',
      a:'For everyday rice & curry, Nadu (soft) or Kekulu (firm). Samba is great for daily meals and biriyani. Red rice adds fibre. Suwandel is lovely for kiribath, and Kalu Heenati for traditional meals. Our <a href="#cook">cooking guide</a> has water ratios for each.',
      a_si:'දිනපතා බත් සඳහා නාඩු (මෘදු) හෝ කැකුළු (තද). සම්බා දිනපතා ආහාර සහ බුරියානි සඳහා. රතු සහල් කෙඳි බහුලයි. කිරිබත් සඳහා සුවඳැල්, සාම්ප්‍රදායික ආහාර සඳහා කළු හීනටි. <a href="#cook">පිසීමේ මඟපෙන්වීම</a> බලන්න.' },
    { q:'How should I store rice?', q_si:'සහල් ගබඩා කළ යුත්තේ කෙසේද?',
      a:'In an airtight container, somewhere cool and dry, away from sunlight. Red and heirloom rice keep their bran, so use them within a few months for the best flavour.',
      a_si:'වාතය නොයන බඳුනක, සිසිල් සහ වියළි ස්ථානයක, හිරු එළියෙන් ඈත්ව. රතු සහ පාරම්පරික සහල් මාස කිහිපයක් ඇතුළත භාවිත කරන්න.' },
    { q:'I forgot my password.', q_si:'මට මුරපදය අමතක වුණා.',
      a:'Use “Forgot password” in the account section — we verify you on WhatsApp and send a temporary password.',
      a_si:'ගිණුම් කොටසේ “මුරපදය අමතකද” භාවිත කරන්න — අපි WhatsApp හරහා තහවුරු කර තාවකාලික මුරපදයක් එවන්නෙමු.' },
  ];
  function renderFaq(){
    $('faqList').innerHTML = FAQ.map((f, i) => `<details class="faq-item reveal" style="--d:${Math.min(i, 5) * .05}s"><summary>${esc(pick(f, 'q'))}</summary><div class="ans">${pick(f, 'a')}</div></details>`).join('');
    // one open at a time
    $('faqList').querySelectorAll('details').forEach(d => d.addEventListener('toggle', () => { if(d.open) $('faqList').querySelectorAll('details[open]').forEach(o => { if(o !== d) o.open = false; }); }));
    UI.reveal($('faqList')); setFaqMore();
  }
  let faqOpen = false;
  function setFaqMore(){
    $('faqList').classList.toggle('collapsed', !faqOpen);
    const b = $('faqMore'); b.hidden = FAQ.length <= 4;
    b.dataset.i18n = faqOpen ? 'faq.less' : 'faq.more'; b.dataset.en = faqOpen ? 'Show fewer' : 'Show all ' + FAQ.length + ' questions'; UI.applyI18n(b.parentElement);
  }
  $('faqMore').addEventListener('click', () => { faqOpen = !faqOpen; setFaqMore(); if(!faqOpen) $('faq').scrollIntoView({ behavior:'smooth' }); });

  // ---------------- SEO structured data ----------------
  const ld = document.createElement('script'); ld.type = 'application/ld+json';
  ld.textContent = JSON.stringify({ '@context':'https://schema.org', '@graph':[
    { '@type':'GroceryStore', name:'GoviBath', email:C.email, telephone:C.phone, address:{ '@type':'PostalAddress', addressLocality:'Colombo', addressCountry:'LK' }, areaServed:'Sri Lanka', priceRange:'Rs.' },
    ...PRODUCTS.map(p => ({ '@type':'Product', name:p.name + ' rice', description:p.desc, category:'Rice', offers:{ '@type':'Offer', priceCurrency:'LKR', price:p.price, unitText:'kg', availability:isOut(p) ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock' } })),
    { '@type':'FAQPage', mainEntity:FAQ.map(f => ({ '@type':'Question', name:f.q, acceptedAnswer:{ '@type':'Answer', text:f.a.replace(/<[^>]+>/g, '') } })) } ] });
  document.head.appendChild(ld);

  // ================= CART =================
  const CART_KEY = 'govibath-cart';
  const getCart = () => { try{ return JSON.parse(localStorage.getItem(CART_KEY)) || []; }catch(e){ return []; } };
  const saveCart = c => { try{ localStorage.setItem(CART_KEY, JSON.stringify(c)); }catch(e){} };
  function cartLines(){
    return getCart().map(l => ({ l, p:findP(l.id) })).filter(x => x.p && !isOut(x.p))
      .map(x => ({ id:x.p.id, p:x.p, name:x.p.name, qty:Math.min(clampQty(x.l.qty), x.p.stockKg), unitPrice:x.p.price, stockKg:x.p.stockKg }));
  }
  function cartTotals(zoneId){
    const lines = cartLines(), kg = lines.reduce((a, l) => a + l.qty, 0), subtotal = lines.reduce((a, l) => a + l.qty * l.unitPrice, 0);
    const fee = lines.length ? deliveryFeeFor(kg, zoneId) : 0;
    return { lines, kg, subtotal, fee, total:subtotal + fee };
  }
  function flyTo(fromEl){
    const target = matchMedia('(max-width:820px)').matches ? $('bnCart') : $('cartBtn'); if(!fromEl || !target || matchMedia('(prefers-reduced-motion: reduce)').matches) return bump();
    const a = fromEl.getBoundingClientRect(), b = target.getBoundingClientRect(), dot = document.createElement('div');
    dot.className = 'fly'; dot.style.left = (a.left + a.width / 2 - 8) + 'px'; dot.style.top = (a.top + a.height / 2 - 8) + 'px'; document.body.appendChild(dot);
    requestAnimationFrame(() => requestAnimationFrame(() => { dot.style.transform = `translate(${b.left + b.width - 20 - a.left - a.width / 2}px, ${b.top + 4 - a.top - a.height / 2}px) scale(.5)`; dot.style.opacity = '.3'; }));
    setTimeout(() => { dot.remove(); bump(); }, 760);
  }
  function bump(){ ['cartCount', 'bnCount'].forEach(id => { const c = $(id); c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); }); }
  function cartAdd(id, qty, fromEl){
    const p = findP(id); if(!p || isOut(p)){ toast(t('soldOut', 'Sorry, that rice is out of stock.')); return; }
    const cart = getCart(), line = cart.find(l => l.id === id), cap = Math.min(MAX, p.stockKg);
    if(line) line.qty = Math.min(cap, clampQty(line.qty + qty)); else cart.push({ id, qty:Math.min(cap, clampQty(qty)) });
    saveCart(cart); Store.trackEvent('addedToCart'); renderCart(); flyTo(fromEl);
    if(fromEl && fromEl.classList.contains('add-btn')){ const old = fromEl.innerHTML; fromEl.classList.add('added'); fromEl.textContent = t('added', 'Added ✓'); setTimeout(() => { fromEl.classList.remove('added'); fromEl.innerHTML = old; }, 1300); }
    toast(t('addedToast', '{q} kg {name} added to cart', { name:pick(p, 'name'), q:Math.min(cap, qty) }), { label:t('viewCart', 'View cart'), fn:openCart });
  }
  function setLineQty(id, q){ const cart = getCart(), l = cart.find(x => x.id === id), p = findP(id); if(!l || !p) return; l.qty = clampQty(q, Math.min(MAX, p.stockKg)); saveCart(cart); renderCart(); }
  function removeLine(id){ saveCart(getCart().filter(l => l.id !== id)); renderCart(); }

  const currentZone = () => $('fZone').value || C.zones[0].id;
  function freeMeter(kg){
    const left = Math.max(0, C.freeDeliveryOverKg - kg), pct = Math.min(100, kg / C.freeDeliveryOverKg * 100);
    return `<div class="free-meter">${left ? t('freeLeft', 'Add {n} kg more for free delivery', { n:left }) : t('freeGot', '🎉 You get free delivery!')}<div class="track"><i style="width:${pct}%"></i></div></div>`;
  }
  function lineHtml(l){
    return `<div class="line" data-id="${l.id}"><div class="line-thumb">${media(l.p)}</div>
      <div><b>${esc(pick(l.p, 'name'))}</b><span class="po-sub">${fmt(l.unitPrice)}${t('perKg', '/kg')}</span>
        <div class="stepper"><button type="button" data-lstep="-1" aria-label="Less">−</button><input type="number" value="${l.qty}" min="1" max="${Math.min(MAX, l.stockKg)}" data-lqty aria-label="Kilograms"><span class="kg">kg</span><button type="button" data-lstep="1" aria-label="More">+</button></div></div>
      <div class="right"><strong>${fmt(l.qty * l.unitPrice)}</strong><button type="button" class="remove" data-remove>${t('remove', 'Remove')}</button></div></div>`;
  }
  function renderCart(){
    const tt = cartTotals(currentZone()), z = zoneById(currentZone());
    $('cartCount').textContent = $('bnCount').textContent = tt.lines.length;
    $('bnCount').hidden = !tt.lines.length;
    const strip = $('cartStrip'); strip.hidden = !tt.lines.length;
    if(tt.lines.length) strip.innerHTML = `<span class="cs-ic">🛒</span><span class="cs-txt"><b>${t('stripItems', '{n} item(s) · {kg} kg', { n:tt.lines.length, kg:tt.kg })}</b><small>${t('total', 'Total')} ${fmt(tt.total)}</small></span><span class="cs-edit">${t('editCart', 'Edit cart')} →</span>`;
    // drawer
    if(!tt.lines.length){
      $('drawerBody').innerHTML = `<div class="cart-empty"><span class="big">🌾</span><h3>${t('cartEmpty', 'Your cart is empty')}</h3><p>${t('cartEmptyP', 'Pick a rice and tap “Add to cart”.')}</p><a href="#shop" class="btn" data-closecart>${t('browse', 'Browse rice')}</a></div>`;
      $('drawerFoot').innerHTML = '';
    } else {
      $('drawerBody').innerHTML = freeMeter(tt.kg) + tt.lines.map(lineHtml).join('');
      $('drawerFoot').innerHTML = `<div class="srow"><span>${t('subtotal', 'Subtotal')} (${tt.kg} kg)</span><span>${fmt(tt.subtotal)}</span></div>
        <div class="srow muted"><span>${t('delivery', 'Delivery')}</span><span>${tt.fee ? t('fromFee', 'from {x}', { x:fmt(Math.min(...C.zones.map(z => z.fee))) }) : t('free', 'Free')}</span></div>
        ${tt.kg < C.minOrderKg ? `<p class="f-err" style="display:block">${t('minOrder', 'Minimum order is {n} kg.', { n:C.minOrderKg })}</p>` : ''}
        <a href="#account" class="btn btn-block" data-closecart ${tt.kg < C.minOrderKg ? 'aria-disabled="true"' : ''}>${t('checkout', 'Checkout')} · ${fmt(tt.subtotal)}</a>
        <button type="button" class="link-btn" data-empty style="justify-self:center;color:var(--muted)">${t('emptyCart', 'Empty cart')}</button>`;
    }
    // mini cart beside checkout
    $('cartMini').innerHTML = tt.lines.length ? `<div class="cart-mini">${tt.lines.map(lineHtml).join('')}</div>${freeMeter(tt.kg)}
      <div class="summary" style="margin-top:12px"><div class="srow"><span>${t('subtotal', 'Subtotal')} (${tt.kg} kg)</span><span>${fmt(tt.subtotal)}</span></div>
      <div class="srow"><span>${t('delivery', 'Delivery')} · ${esc(zoneLabel(z))}</span><span>${tt.fee ? fmt(tt.fee) : t('free', 'Free')}</span></div>
      <div class="srow total"><span>${t('total', 'Total')}</span><span>${fmt(tt.total)}</span></div></div>
      ${tt.kg < C.minOrderKg ? `<p class="f-err" style="display:block;margin-top:10px">${t('minOrder', 'Minimum order is {n} kg.', { n:C.minOrderKg })}</p>` : ''}`
      : `<div class="cart-empty" style="padding:30px 0"><span class="big">🌾</span><p>${t('cartEmptyP', 'Pick a rice and tap “Add to cart”.')}</p><a href="#shop" class="btn btn-sm">${t('browse', 'Browse rice')}</a></div>`;
    updateSummary();
  }
  function cartEvents(root){
    root.addEventListener('click', e => {
      const line = e.target.closest('.line');
      if(e.target.closest('[data-lstep]') && line){ const inp = line.querySelector('[data-lqty]'); setLineQty(line.dataset.id, Number(inp.value) + Number(e.target.closest('[data-lstep]').dataset.lstep)); }
      if(e.target.closest('[data-remove]') && line) removeLine(line.dataset.id);
      if(e.target.closest('[data-empty]')){ saveCart([]); renderCart(); }
      if(e.target.closest('[data-closecart]')) closeCart();
    });
    root.addEventListener('change', e => { if(e.target.matches('[data-lqty]')) setLineQty(e.target.closest('.line').dataset.id, e.target.value); });
  }
  cartEvents($('cartDrawer')); cartEvents($('cartMini'));
  function openCart(){ $('toast').classList.remove('show'); $('cartDrawer').classList.add('open'); $('cartOverlay').classList.add('show'); $('cartDrawer').setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden'; $('cartClose').focus(); }
  function closeCart(){ $('cartDrawer').classList.remove('open'); $('cartOverlay').classList.remove('show'); $('cartDrawer').setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; }
  $('cartBtn').addEventListener('click', openCart); $('bnCart').addEventListener('click', openCart); $('cartStrip').addEventListener('click', openCart);
  // bottom bar: highlight the section in view
  { const links = [...document.querySelectorAll('#bottomNav a')], secs = ['shop', 'track', 'account'].map(id => $(id));
    const setActive = () => { const y = innerHeight * .4; let cur = 'top'; secs.forEach(sec => { const r = sec.getBoundingClientRect(); if(r.top < y && r.bottom > y) cur = sec.id; }); links.forEach(a => a.classList.toggle('on', a.dataset.sec === cur)); };
    addEventListener('scroll', () => { cancelAnimationFrame(setActive.r); setActive.r = requestAnimationFrame(setActive); }, { passive:true }); setActive(); } $('cartClose').addEventListener('click', closeCart); $('cartOverlay').addEventListener('click', closeCart);
  document.addEventListener('keydown', e => { if(e.key === 'Escape'){ closeCart(); if(modal.classList.contains('show')) closeModal(); } });
  addEventListener('storage', e => { if(e.key === CART_KEY) renderCart(); }); // keep tabs in sync

  // ================= ORDER TRACKING =================
  function timelineHtml(o){
    if(o.status === 'Cancelled') return `<div class="cancelled-banner">${t('cancelledMsg', 'This order was cancelled.')}</div>`;
    const idx = Math.max(0, TRACK_STEPS.indexOf(o.status || 'Pending')), pct = idx / (TRACK_STEPS.length - 1) * 100;
    return `<div class="timeline"><span class="bar" style="width:calc(${pct}% - ${pct ? 28 * pct / 100 : 0}px)"></span>${TRACK_STEPS.map((s, i) => `<div class="tstep ${i <= idx ? 'done' : ''} ${i === idx ? 'now' : ''}"><i></i>${esc(statusLabel(s))}</div>`).join('')}</div>`;
  }
  const fmtDate = d => new Date(d.length === 10 ? d + 'T00:00' : d).toLocaleDateString(UI.lang() === 'si' ? 'si-LK' : 'en-LK', { weekday:'short', day:'numeric', month:'short' });
  let lastTracked = null;
  function renderTrack(){
    const o = lastTracked; if(!o) return;
    if(o === 'none'){ $('trackResult').innerHTML = `<p class="f-err result" style="display:block">${t('trackNotFound', 'We couldn’t find an order with that number and phone. Check both and try again.')}</p>`; return; }
    $('trackResult').innerHTML = `<div class="result"><div class="topbar"><div><b style="font-size:1.1rem">${esc(o.orderNo)}</b><span class="po-sub">${esc(orderItemsText(o))} · ${fmt(orderTotal(o))}</span></div><span class="status-pill status-${(o.status || 'Pending').replace(/\s+/g, '-')}">${esc(statusLabel(o.status || 'Pending'))}</span></div>
      ${timelineHtml(o)}<p class="form-note">${t('placed', 'Placed')}: ${fmtDate(o.submitted)}${o.estDelivery && o.status !== 'Cancelled' ? ' · ' + t('estDel', 'Estimated delivery') + ': <strong>' + fmtDate(o.preferredDate || o.estDelivery) + '</strong>' : ''}</p></div>`;
  }
  $('trackForm').addEventListener('submit', async e => {
    e.preventDefault(); const no = $('trackNo').value.trim(), ph = $('trackPhone').value.trim();
    if(!no || !ph){ $('trackResult').innerHTML = `<p class="f-err result" style="display:block">${t('trackNeed', 'Enter both your order number and phone number.')}</p>`; return; }
    lastTracked = (await Store.findOrder(no, ph)) || 'none'; renderTrack();
  });

  // ================= ACCOUNT =================
  const SESSION_KEY = 'govibath-session';
  const getSession = () => { try{ return JSON.parse(localStorage.getItem(SESSION_KEY)); }catch(e){ return null; } };
  const setSession = c => { try{ localStorage.setItem(SESSION_KEY, JSON.stringify({ name:c.name, phone:c.phone })); }catch(e){} };
  const clearSession = () => { try{ localStorage.removeItem(SESSION_KEY); }catch(e){} };
  const statusClass = s => 'status-' + (s || 'Pending').replace(/\s+/g, '-');
  const msg = (id, text, ok) => { const e = $(id); e.innerHTML = text; e.className = ok ? 'form-note ok-msg' : 'f-err'; e.style.display = text ? 'block' : 'none'; };

  function fillSelects(){
    const zv = $('fZone').value;
    $('fZone').innerHTML = C.zones.map(z => `<option value="${z.id}">${esc(zoneLabel(z))} — ${fmt(z.fee)}</option>`).join(''); if(zv) $('fZone').value = zv;
    const pv = (document.querySelector('input[name="pay"]:checked') || {}).value || C.paymentMethods[0].id;
    $('payMethods').innerHTML = C.paymentMethods.map(m => `<label class="pay-opt"><input type="radio" name="pay" value="${m.id}" ${m.id === pv ? 'checked' : ''}> ${esc(pick(m, 'label'))}</label>`).join('');
    const fv = $('fFreq').value || 'Every month';
    $('fFreq').innerHTML = Object.keys(SUB_FREQUENCIES).map(f => `<option value="${f}" ${f === fv ? 'selected' : ''}>${esc(t('f.' + f, f))}</option>`).join('');
  }
  $('bankNote').textContent = C.bankDetails;
  $('payMethods').addEventListener('change', () => { $('bankNote').hidden = document.querySelector('input[name="pay"]:checked').value !== 'bank'; });
  $('repeatChk').addEventListener('change', () => { $('freqRow').hidden = !$('repeatChk').checked; });
  function setDateLimits(){
    const z = zoneById(currentZone()), min = isoDay(addDays(new Date(), z.days)), d = $('fDate');
    d.min = min; d.max = isoDay(addDays(new Date(), 45)); if(!d.value || d.value < min) d.value = min;
  }
  $('fZone').addEventListener('change', () => { setDateLimits(); renderCart(); });

  let customer = null;
  async function loadCustomer(){ const s = getSession(); customer = s ? await Store.getCustomer(s.phone) : null; if(customer && customer.disabled){ clearSession(); customer = null; } return customer; }

  const forms = { login:$('loginForm'), signup:$('signupForm'), forgot:$('forgotForm') };
  document.querySelectorAll('#authPanel .tab').forEach(tab => tab.addEventListener('click', () => {
    document.querySelectorAll('#authPanel .tab').forEach(x => x.classList.toggle('on', x === tab));
    Object.entries(forms).forEach(([k, f]) => f.classList.toggle('show', k === tab.dataset.auth));
  }));
  forms.login.addEventListener('submit', async e => {
    e.preventDefault(); const btn = forms.login.querySelector('button'); btn.disabled = true;
    const c = await Store.logIn($('loginPhone').value, $('loginPassword').value); btn.disabled = false;
    if(c){ msg('loginErr', ''); setSession(c); await showAccount(); } else msg('loginErr', t('loginErr', 'Phone number or password is incorrect, or the account is disabled.'));
  });
  forms.signup.addEventListener('submit', async e => {
    e.preventDefault(); const btn = forms.signup.querySelector('button'); btn.disabled = true;
    try{ const c = await Store.signUp($('signupName').value, $('signupPhone').value, $('signupPassword').value, $('signupEmail').value); msg('signupErr', ''); setSession(c); await showAccount(); }
    catch(err){ msg('signupErr', esc(err.message)); }
    btn.disabled = false;
  });
  forms.forgot.addEventListener('submit', e => {
    e.preventDefault(); const ph = $('forgotPhone').value.trim();
    if(!validPhone(ph)){ msg('forgotMsg', t('forgotErr', 'Enter the mobile number you registered with.')); return; }
    window.open('https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent('Hi GoviBath, please reset the password for my account: ' + ph), '_blank', 'noopener');
    msg('forgotMsg', t('forgotOk', 'We’ve opened WhatsApp. We’ll verify it’s you and send a temporary password — you can change it under Profile.'), true);
  });
  $('logoutBtn').addEventListener('click', () => { clearSession(); customer = null; Object.values(forms).forEach(f => f.reset()); showAuth(); });

  function setHeading(inside){
    const h = $('accTitle'), s = $('accSub');
    h.dataset.i18n = inside ? 'acc.titleIn' : 'acc.title'; s.dataset.i18n = inside ? 'acc.subIn' : 'acc.sub';
    h.dataset.en = inside ? 'Your account.' : 'Check out in a minute.';
    s.dataset.en = inside ? 'Check out, follow your orders and manage regular deliveries.' : 'Log in or create a free account to place your order, follow deliveries and reorder in one tap.';
    UI.applyI18n(h.parentElement);
  }
  function showAuth(){ $('authPanel').hidden = false; $('customerPanel').hidden = true; setHeading(false); }
  async function showAccount(){
    if(!(await loadCustomer())){ showAuth(); return; }
    $('authPanel').hidden = true; $('customerPanel').hidden = false; setHeading(true);
    $('customerName').textContent = t('hi', 'Hi, {name}', { name:customer.name.split(' ')[0] }); $('customerPhone').textContent = customer.phone;
    $('avatarI').textContent = customer.name.trim().charAt(0).toUpperCase();
    fillAddressSelect(); renderCart(); renderOrders(); renderSubs(); renderProfile();
  }
  document.querySelectorAll('#acctTabs .tab').forEach(tab => tab.addEventListener('click', () => {
    document.querySelectorAll('#acctTabs .tab').forEach(x => x.classList.toggle('on', x === tab));
    document.querySelectorAll('#customerPanel .view').forEach(v => v.classList.toggle('show', v.id === 'view-' + tab.dataset.view));
  }));
  const openView = v => document.querySelector(`#acctTabs [data-view="${v}"]`).click();

  // ---- checkout ----
  function fillAddressSelect(){
    const list = (customer && customer.addresses) || [];
    $('savedAddr').innerHTML = `<option value="">${esc(t('newAddr', 'Enter a new address…'))}</option>` + list.map(a => `<option value="${a.id}">${esc(a.label || 'Address')} — ${esc(a.address)}</option>`).join('');
    $('savedAddrRow').hidden = !list.length;
    if(list.length && !$('fAddress').value){ $('savedAddr').value = list[0].id; $('fAddress').value = list[0].address; $('fZone').value = list[0].zone; setDateLimits(); }
  }
  $('savedAddr').addEventListener('change', () => {
    const a = ((customer && customer.addresses) || []).find(x => x.id === $('savedAddr').value);
    if(a){ $('fAddress').value = a.address; $('fZone').value = a.zone; } setDateLimits(); renderCart();
  });
  function updateSummary(){
    if(!$('orderSummary')) return;
    const tt = cartTotals(currentZone()), z = zoneById(currentZone());
    $('orderSummary').innerHTML = (tt.lines.length ? tt.lines.map(l => `<div class="srow"><span>${esc(pick(l.p, 'name'))} · ${l.qty} kg × ${fmt(l.unitPrice)}</span><span>${fmt(l.qty * l.unitPrice)}</span></div>`).join('') : `<div class="srow muted"><span>${t('cartEmpty', 'Your cart is empty')}</span><span>—</span></div>`) +
      `<div class="srow"><span>${t('delivery', 'Delivery')} · ${esc(zoneLabel(z))}</span><span>${tt.lines.length ? (tt.fee ? fmt(tt.fee) : t('free', 'Free')) : '—'}</span></div>
       <div class="srow total"><span>${t('total', 'Total')}</span><span>${fmt(tt.total)}</span></div>
       <div class="srow muted"><span>${t('deliveryDate', 'Delivery date')}</span><span>${$('fDate').value ? fmtDate($('fDate').value) : '—'}</span></div>`;
  }
  $('fDate').addEventListener('change', updateSummary);

  $('orderForm').addEventListener('submit', async e => {
    e.preventDefault(); if(!customer) return;
    const tt = cartTotals(currentZone()), address = $('fAddress').value.trim(), errs = [], z = zoneById(currentZone()), minDate = isoDay(addDays(new Date(), z.days));
    if(!tt.lines.length) errs.push(t('errEmpty', 'Your cart is empty.'));
    if(tt.lines.length && tt.kg < C.minOrderKg) errs.push(t('minOrder', 'Minimum order is {n} kg.', { n:C.minOrderKg }));
    if(address.length < 8) errs.push(t('errAddr', 'Please enter a full delivery address (house/street, town).'));
    if($('fDate').value && $('fDate').value < minDate) errs.push(t('errDate', 'Delivery date must be {d} or later.', { d:fmtDate(minDate) }));
    if(errs.length){ msg('checkoutErr', errs.map(esc).join('<br>')); return; }
    msg('checkoutErr', ''); Store.trackEvent('checkoutStarted');
    const btn = $('submitBtn'); btn.disabled = true; btn.textContent = t('placing', 'Placing order…');
    const method = document.querySelector('input[name="pay"]:checked').value, now = new Date(), repeat = $('repeatChk').checked, freq = $('fFreq').value;
    const preferred = $('fDate').value || minDate;
    const order = {
      orderNo:nextOrderNumber(), name:customer.name, phone:customer.phone, address, zone:z.label, zoneId:z.id, notes:$('fNotes').value.trim(),
      items:tt.lines.map(l => ({ id:l.id, name:l.name, qty:l.qty, unitPrice:l.unitPrice, lineTotal:l.qty * l.unitPrice })),
      subtotal:tt.subtotal, deliveryFee:tt.fee, total:tt.total, totalKg:tt.kg,
      payment:{ method, status:'Pending' }, status:'Pending', source:'checkout', lang:UI.lang(),
      submitted:now.toISOString(), estDelivery:preferred, preferredDate:preferred, history:[{ status:'Pending', at:now.toISOString() }],
    };
    try{
      await Store.placeOrder(order);
      if($('saveAddrChk').checked){
        const list = customer.addresses || [];
        if(!list.some(a => a.address === address)){ list.push({ id:'a' + Date.now().toString(36), label:$('addrLabel').value.trim() || 'Address ' + (list.length + 1), address, zone:z.id }); await Store.updateCustomer(customer.phone, { addresses:list }); }
      }
      if(repeat) for(const l of tt.lines) await Store.createSubscription({ phone:customer.phone, productId:l.id, name:l.name, qty:l.qty, frequency:freq, nextDelivery:isoDay(addDays(new Date(preferred + 'T00:00'), SUB_FREQUENCIES[freq])), address, zone:z.id, payment:method });
      Store.trackEvent('orderCompleted');
      const wa = 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(`GoviBath order ${order.orderNo}\nName: ${order.name}\nPhone: ${order.phone}\nAddress: ${address} (${order.zone})\nItems: ${orderItemsText(order)}\nDelivery: ${tt.fee ? fmt(tt.fee) : 'Free'}\nTotal: ${fmt(tt.total)}\nPreferred date: ${preferred}\nPayment: ${C.paymentMethods.find(m => m.id === method).label}${order.notes ? '\nNotes: ' + order.notes : ''}`);
      saveCart([]); $('orderForm').reset(); $('freqRow').hidden = true; $('bankNote').hidden = true; fillSelects(); setDateLimits();
      await showAccount();
      const cb = $('confirmBox'); cb.className = 'confirm-box show';
      cb.innerHTML = `<h3>${esc(t('orderOk', 'Thank you, {name}!', { name:customer.name.split(' ')[0] }))}</h3>
        <p>${esc(t('orderOkP', 'Order {no} · Total {total} · Estimated delivery {date}.', { no:order.orderNo, total:fmt(tt.total), date:fmtDate(preferred) }))}</p>
        <p style="font-size:.9rem;opacity:.9">${method === 'bank' ? esc(C.bankDetails) : esc(t('codNote', 'Pay cash when your rice arrives.'))} ${repeat ? esc(t('subNote', 'Regular delivery is set up — manage it under Regular deliveries.')) : ''}</p>
        <div class="btn-group"><a class="btn btn-wa" target="_blank" rel="noopener" href="${wa}">${t('sendWa', 'Send order on WhatsApp')}</a><button type="button" class="btn btn-accent" id="cbTrack">${t('trackIt', 'Track this order')}</button></div>`;
      $('cbTrack').onclick = () => { $('trackNo').value = order.orderNo; $('trackPhone').value = order.phone; $('trackForm').requestSubmit(); $('track').scrollIntoView({ behavior:'smooth' }); };
      cb.scrollIntoView({ behavior:'smooth', block:'center' });
      PRODUCTS = await Store.getProducts(); renderShop(); renderCalcPills();
    }catch(err){ msg('checkoutErr', esc(err.message || 'Could not place the order — please try again.')); }
    btn.disabled = false; btn.textContent = t('f.place', 'Place order');
  });

  // ---- my orders ----
  async function renderOrders(){
    if(!customer) return;
    const list = await Store.getCustomerOrders(customer.phone), wrap = $('view-orders');
    if(!list.length){ wrap.innerHTML = `<div class="cart-empty" style="padding:30px 0"><span class="big">📦</span><p>${t('noOrders', 'No orders yet — add rice to your cart and check out.')}</p></div>`; return; }
    const cur = list.filter(o => !['Delivered', 'Cancelled'].includes(o.status || 'Pending')), prev = list.filter(o => !cur.includes(o));
    const row = o => {
      const canCancel = ['Pending', 'Confirmed'].includes(o.status || 'Pending'), pay = o.payment || { method:'cod', status:'Pending' };
      return `<details class="order-card" data-no="${esc(o.orderNo)}"><summary>
          <span><strong>${esc(o.orderNo)}</strong><span class="po-sub">${new Date(o.submitted).toLocaleDateString('en-LK')} · ${esc(orderItemsText(o))} · ${fmt(orderTotal(o))}</span></span>
          <span class="status-pill ${statusClass(o.status)}">${esc(statusLabel(o.status || 'Pending'))}</span></summary>
        <div class="oc-body">${timelineHtml(o)}
          <div class="summary">${orderItems(o).map(i => `<div class="srow"><span>${esc(i.name)} × ${i.qty} kg</span><span>${i.unitPrice ? fmt(i.lineTotal) : ''}</span></div>`).join('')}
            <div class="srow"><span>${t('deliveryFee', 'Delivery fee')}</span><span>${o.deliveryFee === 0 || o.deliveryFee === 'Free' ? t('free', 'Free') : (typeof o.deliveryFee === 'number' ? fmt(o.deliveryFee) : esc(o.deliveryFee || '—'))}</span></div>
            <div class="srow total"><span>${t('total', 'Total')}</span><span>${fmt(orderTotal(o))}</span></div></div>
          <p class="form-note" style="margin-top:10px">${t('deliverTo', 'Deliver to')}: ${esc(o.address)} (${esc(o.zone || '')})${o.estDelivery ? '<br>' + t('estDel', 'Estimated delivery') + ': ' + fmtDate(o.estDelivery) : ''}${o.notes ? '<br>' + t('notes', 'Notes') + ': ' + esc(o.notes) : ''}<br>${t('payment', 'Payment')}: ${esc(payLabel(pay.method))} — ${esc(pay.status)}</p>
          <div class="oc-actions"><button type="button" class="btn btn-sm" data-reorder>${t('reorder', 'Reorder')}</button>${canCancel ? `<button type="button" class="btn btn-danger btn-sm" data-cancel>${t('cancelOrder', 'Cancel order')}</button>` : ''}</div></div></details>`;
    };
    wrap.innerHTML = `<h3 class="sub-h" style="margin-top:0">${t('current', 'Current orders')}</h3>${cur.map(row).join('') || `<p class="form-note">${t('none', 'None.')}</p>`}
      <h3 class="sub-h">${t('previous', 'Previous orders')}</h3>${prev.map(row).join('') || `<p class="form-note">${t('none', 'None.')}</p>`}`;
    wrap._list = list;
  }
  $('view-orders').addEventListener('click', async e => {
    const card = e.target.closest('.order-card'); if(!card) return;
    const o = ($('view-orders')._list || []).find(x => x.orderNo === card.dataset.no);
    if(e.target.closest('[data-cancel]')){
      if(!confirm(t('confirmCancel', 'Cancel this order?'))) return;
      e.target.disabled = true; await Store.setOrderStatus(o.orderNo, 'Cancelled'); await reloadProducts(); renderOrders();
    }
    if(e.target.closest('[data-reorder]') && o){
      const cart = getCart(); let added = 0;
      orderItems(o).forEach(i => { const p = findP(i.id); if(!p || isOut(p)) return; const l = cart.find(x => x.id === p.id), cap = Math.min(MAX, p.stockKg);
        if(l) l.qty = Math.min(cap, l.qty + i.qty); else cart.push({ id:p.id, qty:Math.min(cap, i.qty) }); added++; });
      saveCart(cart); renderCart();
      if(added){ toast(t('reordered', 'Items added to your cart at today’s prices.')); openCart(); } else toast(t('soldOut', 'Sorry, that rice is out of stock.'));
    }
  });

  // ---- subscriptions ----
  async function renderSubs(){
    if(!customer) return;
    const list = await Store.getSubscriptions(customer.phone), wrap = $('view-subs');
    if(!list.length){ wrap.innerHTML = `<div class="cart-empty" style="padding:30px 0"><span class="big">🔁</span><p>${t('noSubs', 'No regular deliveries yet. At checkout, tick “Repeat this order regularly” to start one.')}</p></div>`; return; }
    wrap.innerHTML = list.map(s => `<div class="sub-card" data-id="${esc(s.id)}">
      <div class="topbar" style="margin:0"><div><strong>${esc(pick(findP(s.productId) || s, 'name'))} · ${s.qty} kg</strong><span class="po-sub">${esc(t('f.' + s.frequency, s.frequency))} · ${esc(s.id)}</span></div><span class="status-pill status-${esc(s.status)}">${esc(t(s.status, s.status))}</span></div>
      ${s.status === 'Cancelled' ? '' : `<div class="form-row two">
        <div class="form-row"><label>${t('rice', 'Rice')}</label><select data-f="productId">${PRODUCTS.map(p => `<option value="${p.id}" ${p.id === s.productId ? 'selected' : ''}>${esc(pick(p, 'name'))}</option>`).join('')}</select></div>
        <div class="form-row"><label>${t('qtyKg', 'Quantity (kg)')}</label><input type="number" data-f="qty" min="1" max="${MAX}" value="${s.qty}"></div></div>
        <div class="form-row two">
        <div class="form-row"><label>${t('frequency', 'Frequency')}</label><select data-f="frequency">${Object.keys(SUB_FREQUENCIES).map(f => `<option value="${f}" ${f === s.frequency ? 'selected' : ''}>${esc(t('f.' + f, f))}</option>`).join('')}</select></div>
        <div class="form-row"><label>${t('nextDel', 'Next delivery')}</label><input type="date" data-f="nextDelivery" value="${esc(s.nextDelivery)}" min="${isoDay(new Date())}"></div></div>
        <div class="form-row"><label>${t('address', 'Delivery address')}</label><input type="text" data-f="address" value="${esc(s.address)}"></div>
        <div class="sub-actions"><button type="button" class="btn btn-sm" data-act="save">${t('saveChanges', 'Save changes')}</button>
        <button type="button" class="btn btn-ghost btn-sm" data-act="${s.status === 'Paused' ? 'resume' : 'pause'}">${s.status === 'Paused' ? t('resume', 'Resume') : t('pause', 'Pause')}</button>
        <button type="button" class="btn btn-danger btn-sm" data-act="cancel">${t('cancelSub', 'Cancel')}</button></div>`}
    </div>`).join('');
  }
  $('view-subs').addEventListener('click', async e => {
    const b = e.target.closest('[data-act]'); if(!b) return;
    const card = b.closest('.sub-card'), id = card.dataset.id, act = b.dataset.act;
    if(act === 'pause') await Store.updateSubscription(id, { status:'Paused' });
    if(act === 'resume') await Store.updateSubscription(id, { status:'Active' });
    if(act === 'cancel'){ if(!confirm(t('confirmCancelSub', 'Cancel this regular delivery?'))) return; await Store.updateSubscription(id, { status:'Cancelled' }); }
    if(act === 'save'){
      const g = f => card.querySelector(`[data-f="${f}"]`).value, p = findP(g('productId'));
      if(g('address').trim().length < 8){ toast(t('errAddr', 'Please enter a full delivery address (house/street, town).')); return; }
      if(!g('nextDelivery') || g('nextDelivery') < isoDay(new Date())){ toast(t('pickDate', 'Pick a delivery date from today onwards.')); return; }
      await Store.updateSubscription(id, { productId:p.id, name:p.name, qty:clampQty(g('qty')), frequency:g('frequency'), nextDelivery:g('nextDelivery'), address:g('address').trim() });
      toast(t('subUpdated', 'Regular delivery updated'));
    }
    renderSubs();
  });

  // ---- profile ----
  function renderProfile(){
    if(!customer) return;
    const addrs = customer.addresses || [];
    $('view-profile').innerHTML = `
      <form class="form" id="profileForm"><h3 class="sub-h" style="margin-top:0">${t('personal', 'Personal information')}</h3>
        <div class="form-row two"><div class="form-row"><label for="pName">${t('f.name', 'Full name')}</label><input id="pName" value="${esc(customer.name)}"></div><div class="form-row"><label for="pEmail">${t('f.email', 'Email (optional)')}</label><input id="pEmail" type="email" value="${esc(customer.email || '')}"></div></div>
        <p class="form-note">${esc(t('phoneFixed', 'Phone number: {p} (contact us to change it)', { p:customer.phone }))}</p>
        <p class="f-err" id="pMsg"></p><button class="btn" type="submit" style="justify-self:start">${t('saveProfile', 'Save profile')}</button></form>
      <h3 class="sub-h">${t('savedAddrs', 'Saved delivery addresses')}</h3>
      ${addrs.map(a => `<div class="addr-row"><div><strong>${esc(a.label)}</strong><span class="po-sub">${esc(a.address)} · ${esc(zoneLabel(zoneById(a.zone)))}</span></div><button type="button" class="btn btn-danger btn-sm" data-del="${esc(a.id)}">${t('remove', 'Remove')}</button></div>`).join('') || `<p class="form-note">${t('noneSaved', 'None saved yet.')}</p>`}
      <form class="form" id="addrForm" style="margin-top:14px"><div class="form-row two"><div class="form-row"><label for="aLabel">${t('label', 'Label')}</label><input id="aLabel" placeholder="Home / Office"></div><div class="form-row"><label for="aZone">${t('area', 'Area')}</label><select id="aZone">${C.zones.map(z => `<option value="${z.id}">${esc(zoneLabel(z))}</option>`).join('')}</select></div></div>
        <div class="form-row"><label for="aAddr">${t('address', 'Address')}</label><input id="aAddr" placeholder="${esc(t('f.addressPh', 'House no., street, town'))}"></div><p class="f-err" id="aMsg"></p><button class="btn btn-ghost" type="submit" style="justify-self:start">${t('addAddr', 'Add address')}</button></form>
      <form class="form" id="pwForm" style="margin-top:10px"><h3 class="sub-h">${t('changePw', 'Change password')}</h3>
        <div class="form-row two"><div class="form-row"><label for="pwOld">${t('curPw', 'Current password')}</label><input id="pwOld" type="password" autocomplete="current-password"></div><div class="form-row"><label for="pwNew">${t('newPw', 'New password')}</label><input id="pwNew" type="password" autocomplete="new-password"></div></div>
        <p class="f-err" id="pwMsg"></p><button class="btn btn-ghost" type="submit" style="justify-self:start">${t('changePw', 'Change password')}</button></form>`;
  }
  $('view-profile').addEventListener('submit', async e => {
    e.preventDefault(); const id = e.target.id;
    if(id === 'profileForm'){
      if($('pName').value.trim().length < 2) return msg('pMsg', t('errName', 'Please enter your name.'));
      if(!validEmail($('pEmail').value.trim())) return msg('pMsg', t('errEmail', 'That email address doesn’t look right.'));
      await Store.updateCustomer(customer.phone, { name:$('pName').value.trim(), email:$('pEmail').value.trim() });
      setSession({ ...customer, name:$('pName').value.trim() }); await showAccount(); openView('profile'); toast(t('profileSaved', 'Profile saved'));
    }
    if(id === 'addrForm'){
      if($('aAddr').value.trim().length < 8) return msg('aMsg', t('errAddr', 'Please enter a full delivery address (house/street, town).'));
      const list = (customer.addresses || []).concat([{ id:'a' + Date.now().toString(36), label:$('aLabel').value.trim() || 'Address ' + ((customer.addresses || []).length + 1), address:$('aAddr').value.trim(), zone:$('aZone').value }]);
      await Store.updateCustomer(customer.phone, { addresses:list }); await showAccount(); openView('profile');
    }
    if(id === 'pwForm'){
      try{ await Store.changePassword(customer.phone, $('pwOld').value, $('pwNew').value); msg('pwMsg', t('pwChanged', 'Password changed.'), true); e.target.reset(); }
      catch(err){ msg('pwMsg', esc(err.message)); }
    }
  });
  $('view-profile').addEventListener('click', async e => {
    const b = e.target.closest('[data-del]'); if(!b) return;
    await Store.updateCustomer(customer.phone, { addresses:(customer.addresses || []).filter(a => a.id !== b.dataset.del) }); await showAccount(); openView('profile');
  });

  // ================= START =================
  function renderAll(){
    renderMarquee(); renderCalcPills(); updateCalc(); renderShop(); renderPriceTable(); renderCook(); renderZones(); renderFaq();
    fillSelects(); setDateLimits(); renderCart(); renderTrack();
    if(customer){ $('customerName').textContent = t('hi', 'Hi, {name}', { name:customer.name.split(' ')[0] }); fillAddressSelect(); renderOrders(); renderSubs(); renderProfile(); }
  }
  document.addEventListener('langchange', renderAll);
  renderAll();
  if(getSession()) await showAccount(); else showAuth();
  if(location.hash === '#cart') openCart();
})();
