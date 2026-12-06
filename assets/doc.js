(function(){
  const map = { email:BUSINESS_CONFIG.email, phone:BUSINESS_CONFIG.phone, freeKg:BUSINESS_CONFIG.freeDeliveryOverKg, minKg:BUSINESS_CONFIG.minOrderKg, date:new Date(document.lastModified).toLocaleDateString('en-LK') };
  document.querySelectorAll('[data-biz]').forEach(e => e.textContent = map[e.dataset.biz]);
  document.querySelectorAll('[data-wa-link]').forEach(a => a.href = 'https://wa.me/' + BUSINESS_CONFIG.whatsapp);
  const tb = document.querySelector('#zoneTable tbody');
  if(tb) tb.innerHTML = BUSINESS_CONFIG.zones.map(z => `<tr><td>${esc(z.label)}</td><td class="num">Rs. ${z.fee}</td><td>about ${z.days} days</td></tr>`).join('');
})();
