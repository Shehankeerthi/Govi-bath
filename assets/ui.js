/*
 * UI helpers shared by every page: language (English / සිංහල), light/dark theme,
 * scroll effects, toasts. Load after data.js and before site.js / admin.js.
 *
 * Translating: static text uses data-i18n="key" (English stays in the HTML, Sinhala lives in SI below).
 * Placeholders use data-i18n-ph="key". In scripts use t('key', 'English text', {vars}).
 * Policy pages stay in English. Please have a native speaker review the Sinhala before launch.
 */
const SI = {
  'nav.shop':'සහල් මිලදී ගන්න','nav.how':'ක්‍රියාවලිය','nav.cook':'පිසීමේ මඟපෙන්වීම','nav.story':'අපේ කතාව','nav.delivery':'බෙදාහැරීම',
  'nav.track':'ඇණවුම සොයන්න','nav.faq':'ප්‍රශ්න','nav.account':'මගේ ගිණුම','nav.cart':'කරත්තය',
  'hero.pill':'ශ්‍රී ලංකාව පුරා බෙදාහරිමු',
  'hero.title':'නැවුම් ලාංකීය සහල්, <span class="hl">කුඹුරේ සිට ඔබේ නිවසට.</span>',
  'hero.sub':'පොළොන්නරුව, අනුරාධපුරය සහ කුරුණෑගල මෝල්වලින් ලබාගත් සහල් වර්ග හයකින් තෝරන්න. එක් වරක් ඇණවුම් කරන්න, නැතහොත් නිතිපතා බෙදාහැරීම සකසා බර සහල් මල්ල ගෙදර ගෙන යාමෙන් නිදහස් වන්න.',
  'hero.cta':'සහල් මිලදී ගන්න','hero.cta2':'ක්‍රියාවලිය බලන්න','hero.s1':'සහල් වර්ග','hero.s2':'වගා ප්‍රදේශ','hero.s3':'නොමිලේ බෙදාහැරීම','hero.s4':'හෝ බැංකු මාරුව',
  'calc.title':'මිල ගණකය','calc.tag':'සජීවී','calc.qty':'ප්‍රමාණය','calc.add':'කරත්තයට එක් කරන්න',
  'how.eyebrow':'ක්‍රියාවලිය','how.title':'පියවර තුනයි. ඉන්පසු සහල් ඔබ වෙතට.',
  'how.sub':'ඇප් එකක් අවශ්‍ය නැත, කඩේ පෝලිම් නැත, බර මල්ල උස්සාගෙන යන්න අවශ්‍ය නැත.',
  'how.1t':'ඔබේ සහල් තෝරන්න','how.1p':'දිනපතා නාඩු, කැකුළු සහ සම්බා, සෞඛ්‍ය සම්පන්න රතු සහල්, හෝ පාරම්පරික සුවඳැල් සහ කළු හීනටි — කිලෝ 1 සිට 50 දක්වා ඕනෑම ප්‍රමාණයක්.',
  'how.2t':'ඔබට පහසු ලෙස ගෙවන්න','how.2p':'නොමිලේ ගිණුමක් සාදා, බෙදාහැරීමේ දිනයක් තෝරා, භාණ්ඩ ලැබුණු පසු මුදලින් හෝ බැංකු මාරුවෙන් ගෙවන්න. නැවත නැවත ලබාගැනීමට “නිතිපතා බෙදාහැරීම” සලකුණු කරන්න.',
  'how.3t':'ඔබේ දොරකඩටම','how.3p':'මුද්‍රා තබා ඇසුරුම් කර ඔබේ නිවසට ගෙනෙනු ලැබේ. ඇණවුමේ සෑම පියවරක්ම සොයා බලන්න — නිතිපතා බෙදාහැරීම් ඕනෑම වේලාවක වෙනස් කිරීමට හෝ නවතා තැබීමට හැකිය.',
  'shop.eyebrow':'සාප්පුව','shop.title':'ලාංකීය සහල් වර්ග හයක්.','shop.sub':'සියලු මිල කිලෝවකට. පෙන්වන තොගය සජීවීයි — ඔබ දකින දේ අපට බෙදාහැරිය හැකිය.',
  'shop.search':'සහල් සොයන්න','shop.searchPh':'සහල් සොයන්න, උදා. කිරිබත්',
  'shop.sortPop':'වඩාත් ජනප්‍රිය','shop.sortLow':'මිල: අඩු සිට වැඩි','shop.sortHigh':'මිල: වැඩි සිට අඩු','shop.sortSave':'වැඩිම ඉතිරිය',
  'price.eyebrow':'සසඳන්න','price.title':'කිලෝවකට සහ මල්ලකට ඔබ ඉතිරි කරන මුදල.',
  'price.sub':'සාමාන්‍ය කොළඹ කඩ මිල සමඟ සසඳා ඇත. ප්‍රදේශය සහ කාලය අනුව කඩ මිල වෙනස් වන බැවින් මෙය මඟපෙන්වීමක් ලෙස සලකන්න.',
  'price.c1':'වර්ගය','price.c2':'GoviBath / කිලෝ','price.c3':'සාමාන්‍ය කඩ / කිලෝ','price.c4':'ඉතිරිය / කිලෝ','price.c5':'කිලෝ 10ක ඉතිරිය',
  'cook.eyebrow':'පිසීමේ මඟපෙන්වීම','cook.title':'සෑම වර්ගයක්ම නිවැරදිව පිසින්න.',
  'cook.sub':'එක් එක් සහල් වර්ගයට අවශ්‍ය ජල ප්‍රමාණය වෙනස්ය. මෙම අනුපාත ආරම්භයක් ලෙස භාවිත කර ඔබේ භාජනයට සහ රුචියට අනුව සකසා ගන්න.',
  'story.eyebrow':'අපේ කතාව','story.title':'හොඳ සහල් සොයා ගැනීම අපහසු නොවිය යුතුයි.',
  'story.p1':'GoviBath — “ගොවි බත්” — ආරම්භ වූයේ සරල අදහසකින්: ගෙදරට අත්‍යවශ්‍ය ආහාරයක් මිලදී ගැනීම පහසු, සාධාරණ සහ විශ්වාසදායී විය යුතුයි. අපි ශ්‍රී ලංකාවේ සහල් වගා කරන දිස්ත්‍රික්ක තුනක මෝල් සහ නිෂ්පාදකයින් සමඟ කටයුතු කර, ඔවුන්ගේ සහල් ඔබේ කුස්සියටම ගෙනෙමු.',
  'story.v1t':'දේශීය මූලාශ්‍ර','story.v1p':'ශ්‍රී ලංකාවේ වගා ප්‍රදේශවල මෝල් සහ නිෂ්පාදකයින්ගෙන් මිලදී ගනී.',
  'story.v2t':'මුද්‍රා තබා, ලේබල් කර','story.v2p':'වර්ගය පැහැදිලිව සඳහන් කළ, මුද්‍රා තැබූ මලුවල ඇසුරුම් කර ඇත.',
  'story.v3t':'සැබෑ මිනිසුන්','story.v3p':'ප්‍රශ්න හෝ වෙනස්කම්? WhatsApp හරහා පණිවිඩයක් එවා කෙනෙකු සමඟ කතා කරන්න.',
  'story.v4t':'දේශීයයට සහාය','story.v4p':'ඔබේ ඇණවුම ආනයනික තොග නොව, ලාංකීය සහල් නිෂ්පාදකයින්ට සහාය වේ.',
  'story.mapT':'ඔබේ සහල් පැමිණෙන්නේ කොහි සිටද','story.mapF':'සිතියම දළ සටහනකි, පරිමාණයට නොවේ. අපි දිවයින පුරා බෙදාහරිමු.',
  'r.pol':'පොළොන්නරුව','r.polp':'නාඩු සහ කැකුළු','r.anu':'අනුරාධපුරය','r.anup':'සම්බා සහ රතු සහල්','r.kur':'කුරුණෑගල','r.kurp':'සුවඳැල් සහ කළු හීනටි',
  'sub.eyebrow':'නිතිපතා බෙදාහැරීම','sub.title':'ආයෙත් කවදාවත් සහල් ඉවර වෙන්නේ නැහැ.',
  'sub.p':'ගෙවීමේදී “මෙම ඇණවුම නිතිපතා නැවත කරන්න” සලකුණු කරන්න. අපි සතිපතා, සති දෙකකට වරක් හෝ මාසිකව එම සහල්ම ගෙනෙමු. ගිවිසුමක් හෝ අමතර ගාස්තුවක් නැත.',
  'sub.cta':'ඔබේ පළමු ඇණවුමෙන් අරඹන්න','sub.t1':'සතිපතා, සති දෙකකට වරක් හෝ මාසිකව තෝරන්න','sub.t2':'සහල් වර්ගය, ප්‍රමාණය, දිනය හෝ ලිපිනය ඕනෑම වේලාවක වෙනස් කරන්න',
  'sub.t3':'ඔබ ගමනක ගිය විට නවතා, ආපසු පැමිණි විට නැවත අරඹන්න','sub.t4':'ඔබේ ගිණුමෙන් එක් ස්පර්ශයකින් අවලංගු කරන්න',
  'del.eyebrow':'බෙදාහැරීම','del.title':'දිවයින පුරා බෙදාහැරීම, පැහැදිලි මිල ගණන්.','del.sub':'බෙදාහැරීමේ ගාස්තු ප්‍රදේශය අනුව වන අතර ගෙවීමට පෙර පෙන්වයි. විශාල ඇණවුම් නොමිලේ.',
  'track.eyebrow':'ඔබේ ඇණවුම සොයන්න','track.title':'මගේ සහල් කොහෙද?','track.sub':'ඔබේ ඇණවුම් අංකය සහ ඇණවුම් කළ දුරකථන අංකය ඇතුළත් කරන්න. ලොග් වීම අවශ්‍ය නැත.',
  'track.no':'ඇණවුම් අංකය, උදා. GB-ABC12345','track.phone':'දුරකථනය 07X XXX XXXX','track.btn':'සොයන්න',
  'acc.eyebrow':'ගෙවීම සහ ගිණුම','acc.title':'විනාඩියකින් ඇණවුම් කරන්න.',
  'acc.sub':'ඇණවුම් කිරීමට, බෙදාහැරීම් සොයා බැලීමට සහ එක් ස්පර්ශයකින් නැවත ඇණවුම් කිරීමට ලොග් වන්න හෝ නොමිලේ ගිණුමක් සාදන්න.',
  'acc.yourCart':'ඔබේ කරත්තය','acc.t1':'ගෙවීම','acc.t2':'මගේ ඇණවුම්','acc.t3':'නිතිපතා බෙදාහැරීම්','acc.t4':'පැතිකඩ',
  'auth.login':'ලොග් වන්න','auth.signup':'ගිණුමක් සාදන්න','auth.forgot':'මුරපදය අමතකද','auth.create':'නොමිලේ ගිණුමක් සාදන්න',
  'auth.forgotP':'අපි WhatsApp හරහා ඔබව තහවුරු කර තාවකාලික මුරපදයක් එවන්නෙමු. පසුව එය පැතිකඩ තුළ වෙනස් කළ හැකිය.',
  'auth.forgotBtn':'WhatsApp හරහා ඉල්ලන්න','auth.note':'වෙනත් වෙබ් අඩවිවල භාවිත කරන මුරපදයක් නැවත භාවිත නොකරන්න.','auth.logout':'ලොග් අවුට්',
  'f.phone':'ජංගම දුරකථන අංකය','f.password':'මුරපදය','f.name':'සම්පූර්ණ නම','f.email':'ඊමේල් (අත්‍යවශ්‍ය නැත)','f.newpw':'මුරපදයක් තෝරන්න (අකුරු 6+)',
  'f.regphone':'ලියාපදිංචි ජංගම අංකය','f.saved':'සුරැකි ලිපින','f.address':'බෙදාහැරීමේ ලිපිනය','f.addressPh':'නිවසේ අංකය, වීදිය, නගරය',
  'f.zone':'බෙදාහැරීමේ ප්‍රදේශය','f.date':'කැමති බෙදාහැරීමේ දිනය','f.saveAddr':'මෙම ලිපිනය සුරකින්න','f.addrLabel':'නම (නිවස, කාර්යාලය…)',
  'f.notes':'ඇණවුම් සටහන් (අත්‍යවශ්‍ය නැත)','f.notesPh':'සලකුණු, ගේට්ටු කේතය, පැමිණීමට පෙර අමතන්න…','f.pay':'ගෙවීමේ ක්‍රමය',
  'f.repeat':'මෙම ඇණවුම නිතිපතා නැවත කරන්න','f.freq':'කොපමණ වාරයක්ද?','f.place':'ඇණවුම තහවුරු කරන්න',
  'f.agree':'ඇණවුම් කිරීමෙන් ඔබ අපගේ <a href="terms.html">නියම</a>, <a href="privacy.html">පෞද්ගලිකත්වය</a>, <a href="delivery.html">බෙදාහැරීම</a>, <a href="refund.html">මුදල් ආපසු</a> සහ <a href="cancellation.html">අවලංගු කිරීම</a> ප්‍රතිපත්තිවලට එකඟ වේ. ඇණවුම් කරන විට තොගය නැවත පරීක්ෂා කෙරේ.',
  'faq.eyebrow':'ප්‍රශ්න','faq.title':'ඔබේ ප්‍රශ්නවලට පිළිතුරු.',
  'con.eyebrow':'සම්බන්ධ වන්න','con.title':'සැබෑ කෙනෙකු සමඟ කතා කරන්න.',
  'con.p':'සහල් ගැන ප්‍රශ්න, බැංකු මාරු රිසිට්පත්, කඩ සහ අවන්හල් සඳහා තොග ඇණවුම්, හෝ ඇණවුමක වෙනස්කම් — WhatsApp ඉක්මන්ම ක්‍රමයයි.',
  'con.wa':'WhatsApp හරහා කතා කරන්න','con.call':'අමතන්න','con.email':'ඊමේල්','con.hours':'වේලාවන්',
  'foot.p':'පොළොන්නරුව, අනුරාධපුරය සහ කුරුණෑගලින් ලාංකීය සහල්, ඔබේ දොරකඩටම — එක් වරක් හෝ නිතිපතා.',
  'foot.shop':'සාප්පුව','foot.compare':'මිල සසඳන්න','foot.help':'උදව්','foot.del':'බෙදාහැරීමේ ප්‍රතිපත්තිය','foot.sub':'නිතිපතා බෙදාහැරීම්',
  'foot.ref':'මුදල් ආපසු','foot.can':'අවලංගු කිරීම්','foot.contact':'සම්බන්ධ වන්න','foot.lkr':'මිල ගණන් රුපියල්වලින්',

  // ---- used from scripts ----
  'b.Everyday':'එදිනෙදා','b.Traditional':'සාම්ප්‍රදායික','b.Heirloom':'පාරම්පරික','b.New':'අලුත්','all':'සියල්ල',
  'add':'කරත්තයට','added':'එක් කළා ✓','details':'විස්තර','outOfStock':'තොග අවසන්','unavailable':'නොමැත',
  'onlyLeft':'කිලෝ {n}ක් පමණක් ඉතිරියි','kgAvail':'කිලෝ {n}ක් ඇත','perKg':'/කිලෝ','saveX':'{x} ඉතිරියි','noMatch':'ගැළපෙන සහල් හමු නොවීය. වෙනත් වචනයක් උත්සාහ කරන්න.',
  'origin':'ප්‍රභවය','texture':'වයනය','bestFor':'සුදුසු','stock':'තොගය','addKg':'කිලෝ {n} කරත්තයට',
  'typicalSave':'සාමාන්‍ය ඉතිරිය {x}','calcLine':'{name} · කිලෝවකට {p} × කිලෝ {q} · බෙදාහැරීම {fee} සිට (කිලෝ {free}+ නොමිලේ)',
  'addedToast':'{name} කිලෝ {q} කරත්තයට එක් කළා','viewCart':'කරත්තය','soldOut':'සමාවන්න, එම සහල් තොග අවසන්.',
  'cartEmpty':'ඔබේ කරත්තය හිස්ය','cartEmptyP':'සහල් වර්ගයක් තෝරා “කරත්තයට” ඔබන්න.','browse':'සහල් බලන්න',
  'subtotal':'උප එකතුව','delivery':'බෙදාහැරීම','total':'මුළු එකතුව','free':'නොමිලේ','fromFee':'{x} සිට','checkout':'ගෙවීමට යන්න',
  'freeLeft':'නොමිලේ බෙදාහැරීමට තවත් කිලෝ {n}ක් එක් කරන්න','freeGot':'🎉 ඔබට නොමිලේ බෙදාහැරීම ලැබේ!','minOrder':'අවම ඇණවුම කිලෝ {n}යි.',
  'remove':'ඉවත් කරන්න','emptyCart':'කරත්තය හිස් කරන්න','editCart':'කරත්තය සංස්කරණය','kg':'කිලෝ',
  'water':'ජලය (කෝප්පයකට)','soak':'පොඟවීම','time':'කාලය (මිනි.)','cookNote':'කෝප්ප 1ක් සහල් සඳහා. රයිස් කුකර් සඳහා ජලය මඳක් අඩු කරන්න.',
  'zoneEta':'දින {n}ක් පමණ','freeNotice':'කිලෝ {n} හෝ ඊට වැඩි ඇණවුම් සඳහා ඕනෑම ප්‍රදේශයකට නොමිලේ බෙදාහැරීම. අවම ඇණවුම කිලෝ {m}.',
  'trackNotFound':'එම ඇණවුම් අංකය සහ දුරකථන අංකය සමඟ ඇණවුමක් හමු නොවීය. දෙකම පරීක්ෂා කර නැවත උත්සාහ කරන්න.',
  'trackNeed':'ඇණවුම් අංකය සහ දුරකථන අංකය දෙකම ඇතුළත් කරන්න.','estDel':'ඇස්තමේන්තුගත බෙදාහැරීම','placed':'ඇණවුම් කළේ',
  's.Pending':'ඇණවුම් කළා','s.Confirmed':'තහවුරුයි','s.Preparing':'සූදානම් කරමින්','s.Packed':'ඇසුරුම් කළා','s.Out for delivery':'බෙදාහැරීමට පිටත්ව','s.Delivered':'ලැබුණා','s.Cancelled':'අවලංගුයි',
  'cancelledMsg':'මෙම ඇණවුම අවලංගු කර ඇත.','hi':'ආයුබෝවන්, {name}',
  'acc.titleIn':'ඔබේ ගිණුම.','acc.subIn':'ඇණවුම් කරන්න, බෙදාහැරීම් සොයා බලන්න සහ නිතිපතා බෙදාහැරීම් කළමනාකරණය කරන්න.',
  'loginErr':'දුරකථන අංකය හෝ මුරපදය වැරදියි, නැතහොත් ගිණුම අක්‍රීයයි.','forgotErr':'ඔබ ලියාපදිංචි වූ ජංගම අංකය ඇතුළත් කරන්න.',
  'forgotOk':'අපි WhatsApp විවෘත කළා. ඔබව තහවුරු කර තාවකාලික මුරපදයක් එවන්නෙමු.',
  'errEmpty':'ඔබේ කරත්තය හිස්ය.','errAddr':'කරුණාකර සම්පූර්ණ ලිපිනයක් ඇතුළත් කරන්න (නිවස/වීදිය, නගරය).','errDate':'බෙදාහැරීමේ දිනය {d} හෝ ඊට පසු විය යුතුය.',
  'placing':'ඇණවුම් කරමින්…','orderOk':'ස්තූතියි, {name}!','orderOkP':'ඇණවුම් අංකය {no} · මුළු මුදල {total} · ඇස්තමේන්තුගත බෙදාහැරීම {date}.',
  'codNote':'භාණ්ඩ ලැබුණු පසු මුදල් ගෙවන්න.','subNote':'නිතිපතා බෙදාහැරීම සකසා ඇත — “නිතිපතා බෙදාහැරීම්” යටතේ කළමනාකරණය කරන්න.',
  'sendWa':'WhatsApp හරහා ඇණවුම යවන්න','trackIt':'මෙම ඇණවුම සොයන්න',
  'noOrders':'තවම ඇණවුම් නැත — කරත්තයට සහල් එක් කර ඇණවුම් කරන්න.','current':'දැනට පවතින ඇණවුම්','previous':'පෙර ඇණවුම්','none':'කිසිවක් නැත.',
  'reorder':'නැවත ඇණවුම් කරන්න','cancelOrder':'ඇණවුම අවලංගු කරන්න','confirmCancel':'මෙම ඇණවුම අවලංගු කරන්නද?','deliverTo':'බෙදාහරින ස්ථානය','payment':'ගෙවීම','notes':'සටහන්',
  'reordered':'අයිතම කරත්තයට එක් කළා (වත්මන් මිල ගණන්).','preferred':'කැමති දිනය','deliveryFee':'බෙදාහැරීමේ ගාස්තුව',
  'noSubs':'තවම නිතිපතා බෙදාහැරීම් නැත. ගෙවීමේදී “මෙම ඇණවුම නිතිපතා නැවත කරන්න” සලකුණු කරන්න.',
  'rice':'සහල්','qtyKg':'ප්‍රමාණය (කිලෝ)','frequency':'වාර ගණන','nextDel':'ඊළඟ බෙදාහැරීම','address':'ලිපිනය','saveChanges':'සුරකින්න',
  'pause':'නවතන්න','resume':'නැවත අරඹන්න','cancelSub':'අවලංගු කරන්න','confirmCancelSub':'මෙම නිතිපතා බෙදාහැරීම අවලංගු කරන්නද?','subUpdated':'යාවත්කාලීන කළා',
  'pickDate':'අද හෝ ඊට පසු දිනයක් තෝරන්න.','f.Every week':'සතිපතා','f.Every 2 weeks':'සති දෙකකට වරක්','f.Every month':'මාසිකව',
  'Active':'සක්‍රීයයි','Paused':'නවතා ඇත','Cancelled':'අවලංගුයි',
  'personal':'පෞද්ගලික තොරතුරු','saveProfile':'පැතිකඩ සුරකින්න','phoneFixed':'දුරකථන අංකය: {p} (වෙනස් කිරීමට අප අමතන්න)','savedAddrs':'සුරැකි ලිපින',
  'noneSaved':'තවම සුරකා නැත.','label':'නම','area':'ප්‍රදේශය','addAddr':'ලිපිනය එක් කරන්න','changePw':'මුරපදය වෙනස් කරන්න','curPw':'වත්මන් මුරපදය','newPw':'නව මුරපදය',
  'pwChanged':'මුරපදය වෙනස් කළා.','profileSaved':'පැතිකඩ සුරැකුණා','errName':'කරුණාකර ඔබේ නම ඇතුළත් කරන්න.','errEmail':'ඊමේල් ලිපිනය නිවැරදි නොවේ.',
  'newAddr':'නව ලිපිනයක් ඇතුළත් කරන්න…','deliveryDate':'බෙදාහැරීමේ දිනය',
  'mq1':'භාණ්ඩ ලැබුණු පසු ගෙවීම','mq2':'කිලෝ {n} සිට නොමිලේ බෙදාහැරීම','mq3':'නිතිපතා බෙදාහැරීම් ඕනෑම වේලාවක වෙනස් කරන්න','mq4':'මුද්‍රා තැබූ, ලේබල් කළ මලු',
  'mq5':'දිවයින පුරා බෙදාහැරීම','mq6':'ලාංකීය සහල් වර්ග හයක්','mq7':'සෑම ඇණවුමක්ම සජීවීව සොයන්න',
  'bn.home':'මුල් පිටුව','bn.shop':'සහල්','bn.track':'සොයන්න','bn.account':'ගිණුම','faq.more':'සියලු ප්‍රශ්න බලන්න','faq.less':'අඩුවෙන් පෙන්වන්න',
  'stripItems':'අයිතම {n} · කිලෝ {kg}',
  'foot.dev':'නිර්මාණය කළේ',
  'lang':'English'
};

const UI = (function(){
  const store = { get:k => { try{ return localStorage.getItem(k); }catch(e){ return null; } }, set:(k, v) => { try{ localStorage.setItem(k, v); }catch(e){} } };
  let lang = store.get('govibath-lang') === 'si' ? 'si' : 'en';
  document.documentElement.lang = lang;

  function t(key, en, vars){
    let s = (lang === 'si' && SI[key]) || en || key;
    if(vars) s = s.replace(/\{(\w+)\}/g, (m, k) => vars[k] !== undefined ? vars[k] : m);
    return s;
  }
  // pick a field in the current language from a data record (e.g. p.name / p.name_si)
  const pick = (obj, field) => (lang === 'si' && obj && obj[field + '_si']) || (obj ? obj[field] : '');

  function applyI18n(root){
    (root || document).querySelectorAll('[data-i18n]').forEach(el => {
      if(el.dataset.en === undefined) el.dataset.en = el.innerHTML;
      const k = el.dataset.i18n;
      el.innerHTML = (lang === 'si' && SI[k]) ? SI[k] : el.dataset.en;
    });
    (root || document).querySelectorAll('[data-i18n-ph]').forEach(el => {
      if(el.dataset.enPh === undefined) el.dataset.enPh = el.placeholder;
      const k = el.dataset.i18nPh;
      el.placeholder = (lang === 'si' && SI[k]) ? SI[k] : el.dataset.enPh;
    });
    const b = document.getElementById('langBtn');
    if(b){ b.textContent = lang === 'si' ? 'EN' : 'සිං'; b.title = lang === 'si' ? 'Switch to English' : 'සිංහලෙන් බලන්න'; }
  }
  function setLang(l){
    lang = l === 'si' ? 'si' : 'en'; store.set('govibath-lang', lang); document.documentElement.lang = lang;
    applyI18n(); document.dispatchEvent(new CustomEvent('langchange', { detail:lang }));
  }

  // ---- theme ----
  function setTheme(th){
    const go = () => { document.documentElement.setAttribute('data-theme', th); store.set('govibath-theme', th); };
    if(document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(go); else go();
  }
  const theme = () => document.documentElement.getAttribute('data-theme') || 'light';

  // ---- toast ----
  function toast(msg, action){
    const el = document.getElementById('toast'); if(!el) return;
    el.innerHTML = ''; el.append(document.createTextNode(msg));
    if(action){ const b = document.createElement('button'); b.type = 'button'; b.textContent = action.label; b.onclick = () => { el.classList.remove('show'); action.fn(); }; el.append(b); }
    el.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('show'), action ? 4000 : 2600);
  }

  // ---- scroll reveal ----
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin:'0px 0px -8% 0px', threshold:.08 }) : null;
  function reveal(root){ (root || document).querySelectorAll('.reveal:not(.in)').forEach(el => io ? io.observe(el) : el.classList.add('in')); }

  // ---- animated counters ----
  function counters(){
    const els = document.querySelectorAll('[data-count]'); if(!els.length || !io) return;
    const cio = new IntersectionObserver(es => es.forEach(e => {
      if(!e.isIntersecting) return; cio.unobserve(e.target);
      const el = e.target, end = Number(el.dataset.count), t0 = performance.now(), dur = 1100;
      const step = now => { const k = Math.min(1, (now - t0) / dur); el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))); if(k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }), { threshold:.6 });
    els.forEach(el => cio.observe(el));
  }

  function init(){
    applyI18n(); reveal(); counters();
    const lb = document.getElementById('langBtn'); if(lb) lb.addEventListener('click', () => setLang(lang === 'si' ? 'en' : 'si'));
    const tb = document.getElementById('themeBtn'); if(tb) tb.addEventListener('click', () => setTheme(theme() === 'dark' ? 'light' : 'dark'));
    const header = document.getElementById('siteHeader'), bar = document.getElementById('progress'), top = document.getElementById('toTop');
    const onScroll = () => {
      const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
      if(header) header.classList.toggle('scrolled', y > 8);
      if(bar) bar.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
      if(top) top.classList.toggle('show', y > 900);
    };
    addEventListener('scroll', onScroll, { passive:true }); onScroll();
    if(top) top.addEventListener('click', () => scrollTo({ top:0, behavior:'smooth' }));
    const nt = document.getElementById('navToggle'), mm = document.getElementById('mobileMenu');
    if(nt && mm){
      nt.addEventListener('click', () => { const o = mm.classList.toggle('open'); nt.setAttribute('aria-expanded', o); });
      mm.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { mm.classList.remove('open'); nt.setAttribute('aria-expanded', false); }));
    }
    // highlight the nav link for the section in view
    const links = [...document.querySelectorAll('nav.links a[href^="#"]')];
    if(links.length && io){
      const sio = new IntersectionObserver(es => es.forEach(e => { if(e.isIntersecting) links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id)); }), { rootMargin:'-45% 0px -50% 0px' });
      links.forEach(a => { const s = document.querySelector(a.getAttribute('href')); if(s) sio.observe(s); });
    }
    document.querySelectorAll('[data-wa]').forEach(a => a.href = 'https://wa.me/' + BUSINESS_CONFIG.whatsapp + '?text=' + encodeURIComponent(a.dataset.wa || 'Hi GoviBath'));
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  return { t, pick, lang:() => lang, setLang, applyI18n, toast, reveal, theme, setTheme };
})();
const t = UI.t;
