// ---- Edit these before launch ----
const BUSINESS_CONFIG = {
  name: 'GoviBath',
  email: 'hello@govibath.lk',
  phone: '070 312 8934',
  whatsapp: '94703128934', // digits only, country code first
  address: 'Colombo, Sri Lanka',
  hours: 'Mon–Sat, 8.00 am – 7.00 pm',
  // Admin passphrase is stored as a SHA-256 hash of "vk-admin:" + passphrase (default passphrase: veekade2026).
  // Still only a deterrent on a static site — see README "Security".
  adminPassHash: '547013a318a9994eecde418e85ed3f1ea2a5550175fc1defcd7031c6149a6bb3',
  // Delivery zones: fee in Rs., estimated days to deliver.
  zones: [
    { id:'colombo',  label:'Colombo',                              label_si:'කොළඹ',                                 fee:250, days:2 },
    { id:'suburbs',  label:'Colombo suburbs (Gampaha / Kalutara)', label_si:'කොළඹ තදාසන්න (ගම්පහ / කළුතර)',         fee:350, days:3 },
    { id:'outside',  label:'Rest of Sri Lanka',                    label_si:'ශ්‍රී ලංකාවේ අනෙකුත් ප්‍රදේශ',           fee:450, days:5 },
  ],
  freeDeliveryOverKg: 25,  // free delivery when the cart is at least this many kg
  minOrderKg: 3,           // minimum kg per order
  maxPerItemKg: 50,        // largest quantity of one variety per order
  defaultLowStockKg: 50,   // low-stock alert threshold (editable per product in admin)
  paymentMethods: [
    { id:'cod',  label:'Cash on Delivery',       label_si:'භාණ්ඩ ලැබුණු පසු මුදල් ගෙවීම' },
    { id:'bank', label:'Bank transfer (manual)', label_si:'බැංකු මාරුව' },
  ],
  bankDetails: 'Bank: [bank name] · Account name: [name] · Account no: [number] · Branch: [branch]. Use your order number as the reference and send us the slip on WhatsApp.',
};

// Catalogue. Price, shop price, stock and availability can be overridden live
// from the admin Products tab (see assets/store.js).
// photo: path to a product photo, or null to show the drawn grain illustration.
// cook: stove-top guide per cup of rice — a starting point, not a rule.
const PRODUCT_DEFAULTS = [
  { id:'nadu', name:'Nadu', name_si:'නාඩු', badge:'Everyday', popular:1, photo:'images/nadu.jpg',
    desc:'Soft, plump white rice — the dependable everyday choice for rice & curry.', desc_si:'දිනපතා බත් සහ ව්‍යංජනට සුදුසු, මෘදු සුදු සහල්.',
    look:'Medium, plump, chalky white grains', look_si:'මධ්‍යම ප්‍රමාණයේ, තරබාරු සුදු ඇට',
    texture:'Soft', texture_si:'මෘදුයි', bestFor:'Everyday rice & curry', bestFor_si:'දිනපතා බත් සහ ව්‍යංජන',
    price:220, retail:250, stockKg:500, available:true, origin:'Polonnaruwa', origin_si:'පොළොන්නරුව',
    cook:{ water:'2', soak:'—', time:'18–20', tip:'Rinse 2–3 times until the water runs almost clear.', tip_si:'වතුර පැහැදිලි වන තුරු 2–3 වරක් සෝදන්න.' },
    g:{len:15,wid:5.6,tones:['#F3EAD0','#EADFBF','#F8F1DE']} },
  { id:'kekulu', name:'Kekulu', name_si:'කැකුළු', badge:'Everyday', popular:2, photo:'images/kekulu.jpg',
    desc:'Firm, separate grains that hold up well with curries and fried rice.', desc_si:'ව්‍යංජන සහ ෆ්‍රයිඩ් රයිස් සඳහා හොඳින් ගැලපෙන, තද ඇට.',
    look:'Long, slender, glassy white grains', look_si:'දිගු, සිහින් සුදු ඇට',
    texture:'Firm', texture_si:'තදයි', bestFor:'Rice & curry, fried rice', bestFor_si:'බත් සහ ව්‍යංජන, ෆ්‍රයිඩ් රයිස්',
    price:200, retail:230, stockKg:500, available:true, origin:'Polonnaruwa', origin_si:'පොළොන්නරුව',
    cook:{ water:'2', soak:'—', time:'18–20', tip:'Rest covered for 5 minutes after cooking for fluffier grains.', tip_si:'පිසීමෙන් පසු විනාඩි 5ක් වසා තබන්න.' },
    g:{len:18,wid:4.2,tones:['#EFE3C0','#E6D6AC','#F4EBD2']} },
  { id:'samba', name:'Samba', name_si:'සම්බා', badge:'Everyday', popular:3, photo:'images/samba.jpg',
    desc:'Small, round grains with a fuller flavour — a household favourite.', desc_si:'රසවත්, කුඩා වටකුරු ඇට — ගෙදර හැමෝගෙම ප්‍රියතම.',
    look:'Small, short, round creamy grains', look_si:'කුඩා, කෙටි, වටකුරු ඇට',
    texture:'Rounder, slightly sticky', texture_si:'වටකුරු, මඳක් ඇලෙන සුළු', bestFor:'Daily meals, biriyani', bestFor_si:'දිනපතා ආහාර, බුරියානි',
    price:260, retail:300, stockKg:500, available:true, origin:'Anuradhapura', origin_si:'අනුරාධපුරය',
    cook:{ water:'1¾–2', soak:'—', time:'15–18', tip:'Small grains cook fast — check from 15 minutes.', tip_si:'කුඩා ඇට ඉක්මනින් පිසේ — විනාඩි 15 සිට පරීක්ෂා කරන්න.' },
    g:{len:10,wid:5.6,tones:['#F4EDDA','#EBE0C4','#F8F3E6']} },
  { id:'redkekulu', name:'Red Rice', name_si:'රතු කැකුළු', badge:'Traditional', popular:4, photo:null, // add images/redkekulu.jpg (currently a copy of the Kekulu photo)
    desc:'Rathu Kekulu with the bran kept on — higher in fibre, with a nutty taste.', desc_si:'නිවුඩු සහිත රතු කැකුළු — කෙඳි බහුල, පෝෂ්‍යදායී.',
    look:'Reddish-brown grains with the bran left on', look_si:'නිවුඩු සහිත රතු-දුඹුරු ඇට',
    texture:'Firm, nutty', texture_si:'තදයි', bestFor:'Healthier everyday meals', bestFor_si:'සෞඛ්‍ය සම්පන්න දිනපතා ආහාර',
    price:280, retail:320, stockKg:300, available:true, origin:'Anuradhapura', origin_si:'අනුරාධපුරය',
    cook:{ water:'2½–3', soak:'30 min', time:'35–40', tip:'Soaking shortens cooking time and softens the bran.', tip_si:'පොඟවා ගැනීමෙන් පිසීමේ කාලය අඩු වේ.' },
    g:{len:15,wid:5,tones:['#B5654A','#A55A40','#C27459']} },
  { id:'suwandel', name:'Suwandel', name_si:'සුවඳැල්', badge:'Heirloom', popular:5, photo:'images/suwandel.jpg',
    desc:'A fragrant traditional heirloom rice, prized for kiribath and special meals.', desc_si:'කිරිබත් සහ විශේෂ අවස්ථා සඳහා සුවඳැති පාරම්පරික සහල්.',
    look:'Small, slender, pale-gold grains', look_si:'කුඩා, සිහින්, ලා රන්වන් ඇට',
    texture:'Soft, fragrant', texture_si:'මෘදු, සුවඳැති', bestFor:'Special occasions, kiribath', bestFor_si:'විශේෂ අවස්ථා, කිරිබත්',
    price:420, retail:480, stockKg:120, available:true, origin:'Kurunegala', origin_si:'කුරුණෑගල',
    cook:{ water:'2½', soak:'30 min', time:'25–30', tip:'For kiribath, finish with thick coconut milk and a pinch of salt.', tip_si:'කිරිබත් සඳහා අවසානයේ ඝන පොල්කිරි සහ ලුණු ස්වල්පයක් එක් කරන්න.' },
    g:{len:11,wid:3.8,tones:['#E9D6A2','#DFC98E','#F0E0B4']} },
  { id:'kaluheenati', name:'Kalu Heenati', name_si:'කළු හීනටි', badge:'Heirloom', popular:6, photo:'images/kaluheenati.jpg',
    desc:'A deep maroon heirloom grain with an earthy flavour, traditionally served at festive meals.', desc_si:'සාම්ප්‍රදායිකව උත්සව අවස්ථාවල පිළිගන්වන, තද දුඹුරු පාරම්පරික සහල්.',
    look:'Small, dark maroon-brown grains', look_si:'කුඩා, තද දුඹුරු ඇට',
    texture:'Firm, earthy', texture_si:'තදයි', bestFor:'Traditional & festive meals', bestFor_si:'සාම්ප්‍රදායික හා උත්සව ආහාර',
    price:450, retail:520, stockKg:80, available:true, origin:'Kurunegala', origin_si:'කුරුණෑගල',
    cook:{ water:'3', soak:'2 hrs+', time:'40–45', tip:'Soak for a few hours (or overnight) for the softest result.', tip_si:'පැය කිහිපයක් (හෝ රාත්‍රිය පුරා) පොඟවන්න.' },
    g:{len:12,wid:4.2,tones:['#6E3F32','#5A3128','#83513F']} },
];

const ORDER_STATUSES = ['Pending','Confirmed','Preparing','Packed','Out for delivery','Delivered','Cancelled'];
const TRACK_STEPS = ['Pending','Confirmed','Preparing','Packed','Out for delivery','Delivered'];
const PAYMENT_STATUSES = ['Pending','Paid','Failed','Refunded'];
const SUB_FREQUENCIES = { 'Every week':7, 'Every 2 weeks':14, 'Every month':30 };

function fmt(n){ return 'Rs. ' + Math.round(Number(n) || 0).toLocaleString('en-LK'); }
function clampQty(v, max){ v = Math.round(Number(v)); if(!isFinite(v) || v < 1) v = 1; return Math.min(max || BUSINESS_CONFIG.maxPerItemKg, v); }

function zoneById(id){ return BUSINESS_CONFIG.zones.find(z => z.id === id) || BUSINESS_CONFIG.zones[0]; }
function deliveryFeeFor(totalKg, zoneId){
  if(totalKg >= BUSINESS_CONFIG.freeDeliveryOverKg) return 0;
  return zoneById(zoneId).fee;
}
function addDays(d, n){ const x = new Date(d); x.setDate(x.getDate() + n); return x; }
// Local calendar date (YYYY-MM-DD). Using toISOString() here would give yesterday's date in Sri Lanka before 5.30 am.
function isoDay(d){ const x = new Date(d); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); }
function esc(v){ return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function randomId(n){
  const a = new Uint8Array(n || 8);
  try{ crypto.getRandomValues(a); }catch(e){ for(let i = 0; i < a.length; i++) a[i] = Math.random() * 256; }
  return Array.from(a, b => b.toString(36).padStart(2, '0')).join('').slice(0, (n || 8) * 2);
}
async function sha256(text){
  try{
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
  }catch(e){ return 'plain:' + text; } // insecure-context fallback
}
// Validation (client-side only — a real backend must repeat these checks; see README)
function validPhone(p){ return /^(?:\+?94|0)7\d{8}$/.test(String(p || '').replace(/[\s-]/g, '')); }
function validEmail(e){ return !e || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e); }
// Order helpers that work for both new (numeric) and older (string) order records
function num(v){ return Number(String(v == null ? 0 : v).replace(/[^0-9.]/g, '')) || 0; }
function orderTotal(o){ return typeof o.total === 'number' ? o.total : num(o.total); }
function orderItems(o){
  if(Array.isArray(o.items)) return o.items;
  return [{ id:o.variety, name:o.variety, qty:num(o.qty), unitPrice:0, lineTotal:orderTotal(o) }];
}
function orderItemsText(o){ return orderItems(o).map(i => i.name + ' ' + i.qty + ' kg').join(', '); }
function nextOrderNumber(){
  return 'GB-' + Date.now().toString(36).toUpperCase().slice(-5) + Math.floor(Math.random() * 900 + 100);
}
function productImage(p){ return p.image || (p.photo === undefined ? 'images/' + p.id + '.jpg' : p.photo); }

// Deterministic pseudo-random generator (seeded by variety id) so each
// variety's drawn grain texture looks the same on every load.
function rng(seed){
  return function(){
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
// Close-up grain illustration, shown when a variety has no photo.
function grainSVG(p){
  const g = (p.g && p.g.tones) ? p.g : {len:14,wid:5,tones:['#F0E4C6','#E6D8B4','#F6EEDA']};
  const rand = rng(String(p.id).split('').reduce((a,c) => a * 31 + c.charCodeAt(0), 7));
  const L = g.len * 0.62, W = g.wid * 0.62;
  let out = '<svg viewBox="0 0 240 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="240" height="160" fill="' + g.tones[1] + '" opacity=".55"/>';
  for(let i = 0; i < 170; i++){
    const x = 4 + rand() * 232, y = 4 + rand() * 152, a = rand() * 180;
    const t = g.tones[Math.floor(rand() * g.tones.length)], sc = 0.9 + rand() * 0.2;
    out += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(0)}) scale(${sc.toFixed(2)})">` +
      `<path d="M${-L} 0 C${-L*0.85} ${-W*1.3} ${L*0.65} ${-W*1.3} ${L} 0 C${L*0.65} ${W*1.3} ${-L*0.85} ${W*1.3} ${-L} 0Z" fill="${t}" stroke="rgba(46,32,21,0.35)" stroke-width="0.5"/>` +
      `<path d="M${-L * 0.6} ${-W * 0.25} Q0 ${-W * 0.9} ${L * 0.55} ${-W * 0.2}" fill="none" stroke="rgba(255,255,255,0.35)" stroke-width="0.7"/></g>`;
  }
  return out + '</svg>';
}
