// Abel Valentino. Shared by every page. Texts for the slider sit in the page itself (window.AV).
var AV = window.AV || {}, P = AV.p || '', $ = function(id){ return document.getElementById(id); };
var root = document.documentElement.style, calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.add('js');
// Links to folders work on the live site. This makes them work too when you open the files on your own computer.
if (location.protocol === 'file:') document.querySelectorAll('a[href]').forEach(function(a){
  var h = a.getAttribute('href'); if (/^(https?:|mailto:|#)/.test(h)) return;
  a.setAttribute('href', h.replace(/(^|\/)(#.*)?$/, function(m, s, x){ return s + 'index.html' + (x || ''); }));
});

// ---------------------------------------------------------------- counting
// Google Analytics: how many people visit and which buttons they press. Never what somebody types.
// It loads after the page is ready, only on the real site, and without cookies for visitors from Europe.
var GA = 'G-89TW2KQFR7', counting = /(^|\.)abelvalentino\.com$/.test(location.hostname) && !navigator.globalPrivacyControl;
window.dataLayer = window.dataLayer || [];
function gtag(){ dataLayer.push(arguments); }
function track(name, more){ if (counting) gtag('event', name, more || {}); }
if (counting) (function(){
  gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
  gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied', region: 'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB CH'.split(' ') });
  gtag('js', new Date()); gtag('config', GA, { allow_google_signals: false, allow_ad_personalization_signals: false });
  var on = false, load = function(){ if (on) return; on = true; var s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA; document.head.appendChild(s); };
  ['pointerdown', 'keydown'].forEach(function(e){ addEventListener(e, load, { once: true, passive: true }); });
  addEventListener('load', function(){ setTimeout(load, 2500); }); addEventListener('pagehide', load);
})();

// ---------------------------------------------------------------- player
var dock = $('dock'), dockIf = $('dock-if'), opener = null;
function playDock(id, title, start, btn, end){
  stopLine(); track('play_video', { video: title }); if ($('reel-audio')) $('reel-audio').pause();
  dockIf.src = 'https://www.youtube.com/embed/' + id + '?autoplay=1&playsinline=1&rel=0&start=' + (start || 0) + (end ? '&end=' + end : '');
  speak(end ? end - start : 60);
  // "Budi Raynar, Troublemaker 2" becomes a big Budi and a small Troublemaker 2
  var cut = title.indexOf(', '), who = (cut < 0 ? title : title.slice(0, cut)).split(' ')[0];
  $('dock-n').textContent = who; $('dock-n').className = 'r-' + who.toLowerCase();
  $('dock-t').textContent = cut < 0 ? '' : title.slice(cut + 2); dock.hidden = false; opener = btn; bar();
}
if (dock) $('dock-x').addEventListener('click', function(){ dock.hidden = true; dockIf.src = 'about:blank'; speak(0); if (opener) opener.focus({ preventScroll: true }); bar(); });

// ---------------------------------------------------------------- volume
var vol = $('vol'), word = $('word'), current = '', V = AV.voices, touched = false, raf = 0;
var phone = window.matchMedia('(max-width: 760px)');
function setVolume(v){
  v = Math.max(0, Math.min(100, v)); vol.value = v;
  var k = v < 25 ? 'archie' : v < 50 ? 'kosho' : v < 75 ? 'farid' : 'budi', o = V[k];
  // Phones get narrower, taller letters so the name still fills the screen.
  var stops = phone.matches ? [.2, .34, .42, .47, .47] : [.06, .14, .2, .26, .27], i = Math.min(3, Math.floor(v / 25));
  word.style.setProperty('--sz', stops[i] + (stops[i+1] - stops[i]) * (v - i * 25) / 25);
  word.style.setProperty('--ml', (phone.matches ? -.03 : -.03 - .036 * Math.pow(v / 100, 3)) + 'em');
  word.style.setProperty('--wg', Math.round(100 + v * 8));
  word.style.setProperty('--wd', (50 + v * (phone.matches ? .3 : 1)) + '%');
  word.style.setProperty('--tr', (-0.045 * v / 100 * (phone.matches ? .5 : 1)) + 'em');
  var t = phone.matches ? 32 : 38;
  root.setProperty('--fill', 'calc(' + t + 'px + (100% - ' + 2 * t + 'px) * ' + (v / 100) + ')');
  if (k === current) return;
  stopLine(); current = k;
  // Budi's lines are there from the start. Others take over once the slider rests on them, so the page does not jump while it passes by.
  if (touched) showLines(); else if (!$('n-lines').dataset.v) mountLines($('n-lines'), 'budi');
  word.innerHTML = o.word.split('').map(function(c){ return '<i>' + c + '</i>'; }).join('');
  // Android phones buzz a little harder for louder voices.
  if (touched && navigator.vibrate) navigator.vibrate({ archie: 6, kosho: 14, farid: 26, budi: [30, 25, 45] }[k]);
  root.setProperty('--bg', o.bg); root.setProperty('--ink', o.ink);
  document.documentElement.classList.toggle('kw', k === 'archie'); root.setProperty('--pop', o.pop || o.bg); root.setProperty('--knob', o.knob || o.bg);
  root.setProperty('--rest', o.rest || 'rgba(26,10,2,.2)');
  $('tc').content = o.bg;
  vol.setAttribute('aria-valuetext', o.name + ', ' + o.feel);
  $('n-feel').textContent = o.feel; $('n-name').textContent = o.name;
  $('n-part').textContent = o.part; $('n-desc').textContent = o.desc;
  var hear = AV.hear + ' ' + (k === 'budi' ? 'Budi' : o.word);
  var can = o.id || LINES[k]; $('n-hear').hidden = !can; $('n-hear').textContent = hear;
  $('n-see').hidden = !!can; if (o.see) $('n-see').href = o.see;
  $('n-pic').setAttribute('aria-label', can ? hear : $('n-see').textContent); $('n-pic').classList.toggle('see', !can);
  var pic = P + 'img/' + o.pic + '.webp', im = $('n-pic').firstElementChild; if (im.getAttribute('src') !== pic) im.src = pic;
  $('n-link').href = o.link; $('n-link').textContent = o.linkText;
  $('b-hear').hidden = !can; $('b-hear').textContent = hear;
  $('b-see').hidden = !!can; if (o.see) $('b-see').href = o.see;
  document.querySelectorAll('.names button').forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.r === k); });
}
// The letters move like sound bars: a wave after the slider moves, under the mouse, and while a clip plays.
var talk = 0;
function bars(fn){ [].forEach.call(word.children, function(l, i){ l.style.setProperty('--y', fn(i, word.children.length).toFixed(3)); }); }
function rest(){ bars(function(){ return 1; }); }
function wave(){
  if (calm || talk || now) return;
  [].forEach.call(word.children, function(l, i){
    setTimeout(function(){ l.style.setProperty('--y', .72); setTimeout(function(){ l.style.setProperty('--y', 1.05); setTimeout(function(){ l.style.setProperty('--y', 1); }, 130); }, 110); }, i * 70);
  });
}
function speak(secs){
  clearInterval(talk); talk = 0; if (!word) return; rest();
  if (!secs || calm) return;
  var till = Date.now() + secs * 1000 + 1200;
  talk = setInterval(function(){
    if (Date.now() > till) { clearInterval(talk); talk = 0; rest(); return; }
    var loud = .1 + .36 * vol.value / 100;
    bars(function(){ return 1.03 - Math.random() * loud; });
  }, 130);
}
var TAPE = ['From my audition tape', 'Dari rekaman audisi saya'], HEADS = { acten: ['In English', 'Bahasa Inggris'], actid: ['In Indonesian', 'Bahasa Indonesia'], kosho: TAPE, brand: ['Samples, in Indonesian', 'Contoh suara'], herox: ['My lines, in Japanese', 'Suara saya, bahasa Jepang'], budi1: ['From my Troublemaker recordings', 'Rekaman saya di Troublemaker'], budi: ['From my Troublemaker 2 recordings', 'Rekaman saya di Troublemaker 2'], archie: ['From my Below The Matrix recordings', 'Rekaman saya di Below The Matrix'] };
// Real recordings. The letters follow the loudness of the recording itself, measured 20 times a second.
var LINES = {"kosho": [{"t": "Rising Phenomenon!", "f": "kosho-rising-phenomenon", "e": "0258997345424349986767988763210"}, {"t": "Time and reality is more than it seems.", "f": "kosho-time-and-reality", "e": "0379998997888888877655431000000000000024334568986654123589875434433100"}, {"t": "Positivity exists in every possibility.", "f": "kosho-positivity", "e": "059963522696956544233356324556635404673233565543332100"}], "budi": [{"t": "Ayo dong! Masa gitu doang?", "f": "budi-masa-gitu-doang", "e": "00133321000688896888765400000000000245675675465877667654200000000015506557777766665679886410000000", "en": "Come on! Is that all you've got?", "loud": 1}, {"t": "Kalau berantem jangan sambil overthinking!", "f": "budi-jangan-overthinking", "e": "07887400000000964863888720000000567536754667774765656246637875200000035897389776577777687788860888610000000", "en": "Don't overthink it in the middle of a fight!", "loud": 1}, {"t": "Gak semuanya harus ada keuntungan.", "f": "budi-bantuin-temen", "e": "023377423256556676666656887464600165406557653200000000460677757247867754675386799864000000000", "en": "Not everything has to be about profit.", "loud": 0}], "budi1": [{"t": "Lu aja dari tadi susah payah nangkis pukulan gua, goblok!", "en": "You can barely block my punches, dumbass!", "loud": 1, "f": "budi-nangkis-pukulan", "e": "05656855627651775643571677564322304775457886377317898300000"}, {"t": "Emang dasar anak-anak kontol! Gak bisa lihat orang PDKT dikit napa ya?", "en": "You little dicks! Can't a guy flirt in peace?", "loud": 0, "f": "budi-pdkt-dikit", "e": "078878878658678747780478887604988875000000057578877777477676645402947992888872000"}, {"t": "Kontol!", "en": "Dick!", "loud": 1, "f": "budi-kontol", "e": "022007997641000000"}], "archie": [{"t": "Gue lagi nyantai padahal, eh malah disenggol.", "f": "archie-malah-disenggol", "e": "0444433333310024455556764344420000000000000365435752665666777766315453453105543200000000000013333001344543615777566530000000000685000000000155645447877666788751000000000356767378752005775558988767654000000", "en": "I was just chilling. They started it.", "loud": 0}, {"t": "Salah mulu gue tiap ngomong.", "f": "archie-salah-mulu", "e": "05443477656773652433444432000000000002455562575576624045546752000000048874100000000000003403421435968866554046640000000", "en": "I can't say anything right.", "loud": 0}, {"t": "Aduh, sakit, sakit, sakit!", "f": "archie-aduh-sakit", "e": "36888886777985200000487397079495877820000000646978747766301647888401100008987539998400000027896887774000036779899967630000000", "en": "Ow, ow, ow, that hurts!", "loud": 1}], "herox": [{"t": "\u4fe1\u983c\u5024\u304c\u30d2\u30fc\u30ed\u30fc\u3092\u751f\u307f\u51fa\u3059\u4e16\u754c\u3067\u306f\u3001\u8ab0\u3082\u304c\u30d2\u30fc\u30ed\u30fc\u306b\u306a\u308b\u3053\u3068\u304c\u3067\u304d\u308b\u3002", "f": "fandub-lin-ling", "e": "0000026899885453765236666445464353302343433310000000000000688888785753566777767662334566207703433000000000", "en": "Lin Ling. In a world where trust creates heroes, anyone can become one.", "idn": "Lin Ling. Di dunia yang pahlawannya lahir dari kepercayaan, siapa aja bisa jadi pahlawan.", "lang": "ja"}, {"t": "\u3069\u3093\u306a\u6c5a\u3044\u624b\u3092\u4f7f\u304a\u3046\u304c\u3001\u5b8c\u74a7\u306b\u5bfe\u51e6\u3057\u3066\u307f\u305b\u308b\u3002", "f": "fandub-nice", "e": "0036678788540065655006654414554245520000000000004888877827964786588537987688740000000", "en": "Nice. No matter how dirty it gets, I'll handle it perfectly.", "idn": "Nice. Mau pakai cara sekotor apa pun, bakal gue beresin dengan sempurna.", "lang": "ja"}], "brand": [{"t": "ASAP. As simple as possible.", "f": "sample-bank-ad", "e": "0466366666565467877766500000000066653378888200000000587520798300000000000000000452566556455543787588500000000747756888776777747500073658778777300009867777556634654200000000000000000005545035530046886520000000056876520554000000000000056425546300066657667364646315867788871000000572766778987777788867873058476868788600002986867666641664300000000000000000000688657715777600045445766866237544267740000006988866544320000000000", "en": "Bank loan ad, quick and playful.", "idn": "Iklan pinjaman bank, cepat dan santai.", "lang": "id"}, {"t": "Rehat sejenak malam ini, besok kita berkarya lagi.", "f": "sample-herbal-calm", "e": "0001222133433333796357665223342448878555666674588876977947877688986432222433323566644465244444432248973234321334347566577978676368877789887653433222243322243213343222334322334332234322269986798648874465422447449975788753322234332288766665322105749500999823776555444323333322233320024435415564764766445423787874100000011376426654343477631103596479947897678888898899668764321122343310154421034322444303888757677724778665567873343444334654354587002247877898889955887631000000000000", "en": "Herbal medicine ad, warm and calm. Rest a bit tonight, we'll create again tomorrow.", "idn": "Iklan obat herbal, hangat dan tenang.", "lang": "id"}, {"t": "Jangan pernah ngerasa sendiri ya.", "f": "sample-herbal-casual", "e": "0000026555444433336998798689862888865444444333444346767777776667666764334555322777765788743344444589688867677877766666866886457776887555321555544465666479868988887437743333434645687342898875444445887863866786637777776678743344444455444433265545556726768744655433255531146687557776566568878788864245555545678565666667888755444455466667633886410003300000000", "en": "Same brand, like talking to a friend. Don't ever feel alone in this, okay?", "idn": "Merek yang sama, kayak ngobrol sama teman.", "lang": "id"}], "acten": [{"t": "Stop! You're gonna get yourself killed!", "f": "english-promise", "e": "0036764333321000000000000037776766750675006615665455664543210004666607678886746677677787654776667750165544766650577454055505667656531000000000365567747676004555461055566665555345655510000000000000055256565476666623666554356500000476699983000000000000000188688576677877406898863000000000100000240000000000000023375575767777665566665677550000000000000002520240440000323333100000045566666543000000000000677745666655633565450554110000000100056555544321000000", "en": "Tired, then angry, then a little shy. 23 seconds.", "idn": "Capek, terus marah, terus agak malu. 23 detik.", "lang": "en"}, {"t": "Come on, just one sip!", "f": "english-potion", "e": "0004675555627666545554400000000000678778786777447777665545530000000000000000013566257883899827887788167756676640000000000000000002554765866638878855576336666765200000000000000000000000000454443000000367765566536732664577725787878750000000000000000000007766788777777777665684368874565888888650000000", "en": "Lazy, playful and up to something. 15 seconds.", "idn": "Santai, iseng, dan ada maunya. 15 detik.", "lang": "en"}, {"t": "Hold on! Skill not ready!", "f": "english-battle", "e": "0003432655530000000232354355576420000000000033433222101222003320013433221000000000001112310031000565331431000000000000000001230002013330111111110000000000000000000000258977777775300000000000000467631000000000000000123455566678887410000000000000000000000000000000000000046899888888888888751000000000000000000000000013444310000000000000002332210000000000000000000000000000000000003456653000000000000000013565776763100000000000", "en": "Battle lines and shouts for a game. 21 seconds.", "idn": "Kalimat dan teriakan bertarung buat game. 21 detik.", "lang": "en"}, {"t": "Everything is a machine, sir.", "f": "english-machine", "e": "074487685356455651278871000000000007877655456776654651564453235554420000000000126777766533200000046655355045153764554210000000144578886400000000067745577753004663355765325643325551430410533210000000000000000000057777776520014468886400000000000000007786067772466551465233566500000006643454231268877666300000000005556655577756455420000000000000000000006777677774776541000000006645468776355355565410000000034576304442330156452244430000000000167755200000052367767456555776543000000000000000000000000003520770257720476634546533565556653442454433101444223324431000000000000040566522676666500000000000445645488755543200000000000000000000000000000006738950067876766544544550143200330000000169886541000000250464035666541002344554668765533211000000000000000000345776447874300000000000258766540000002435435665534554335646665311332000000000003672036774356666200000001454100345551334454100000000004775560044443000000004466455885545320000000000000000675200000005860120000000000032588676555440000055488576556542000727667777647836876400000500741710630630440140000000000000000000000000147876400000000000000000005563655066575635315553333220000000000000000000000000000251035578874200000000000000000004675675577545467772056666400000045434635667776542000000000000000000000000000000146056489887530000000000000000433886158886750066887674345563205655667787775568887300000000000000000000000000000000025444650257776435666766503565666454046364045543344420000000000000000000000000005677878887777766777888661000558867785670557778887200000000000000000000000000010000000000000068446888887666530000000000000000000000000000345444555200000000000005525266354444030000000000000000000000005766689866777038756776535554466676653047566666530453566302550205641556643466510000635624644477565036663553367642100000000000487447776505604535650016613553655553641455331126762334464135666200000003777860367626666453000001688676506500027874675886264227766566046666300000554326877676620066768636567650000047556765546400000687565532564545630000256644776456665344236545666625436645664000000002345325643067720454000000000000000000000000000000000000000000000004666543321000000000000011884036766766100000000000000000000664666876000565550037776530000000000000000457776667776000000000000000000067765320000455276586777751000000000000000000660457777654000000000000000000006345777778768787630000000000000000000000000000000005556677884057738667776227715666777641000000000000000000", "en": "A cheeky student in a practice scene from 3 Idiots. 2 minutes.", "idn": "Mahasiswa bandel, latihan adegan dari film 3 Idiots. 2 menit.", "lang": "en"}], "actid": [{"t": "Aku akan selalu ada untukmu.", "f": "indonesia-kakak", "e": "000002554036642000000000000000000000002436402040545055420000000000000000000000000000000000000000254055456534552267542431414545523454013444310000000000000000000000000000440562066650533664155310000000000000000000056400366663177774006654100000000000000000004551015766504534356765354367740330240045430000000000000000000000000000000000000000000000000000000000000001202665664466667446665677655644655554322000000000000000000000000000000456788887504876768676471626663016667423553000000000000000000000000000000034776763340887765666554600365300000000000000000000000000000000000564368006767765430000000000000000000000000000000000045653456666654100000000000000000035226571564566776656544340255300000000000000000000000000000000000000000000355566503666543100000000000000000000000000000067530488888328868775663567640056643100000000000000000000000003776600067326788851378878899887652000000000000000000000000000461888878676057777999667764676541000000000000000000000000045674550047667415140456665300000000000000", "en": "An older brother says goodbye, in 1 take. I'll always be there for you. 50 seconds.", "idn": "Seorang kakak pamitan ke adiknya, sekali take. 50 detik.", "lang": "id"}]}, au = null, now = null, linesId = 0, tickId = 0, isId = document.documentElement.lang === 'id';
function stopLine(){
  if (!now) return;
  clearInterval(tickId); au.pause(); now = null; if (word) rest();
  document.querySelectorAll('.ln').forEach(function(b){ b.setAttribute('aria-pressed', 'false'); b.style.removeProperty('--w'); });
  if ($('n-hear')) { $('n-hear').textContent = hearText(); $('b-hear').textContent = hearText(); }
}
function playLine(v, i, all){
  stopLine(); if (dock && !dock.hidden) $('dock-x').click(); if ($('reel-audio')) $('reel-audio').pause();
  var l = LINES[v][i], mine = now = {}; if (!au) au = new Audio();
  track('play_voice', { voice: v.replace('1', ''), line: l.f });
  au.src = P + 'audio/' + l.f + '.mp3'; au.onended = function(){ if (now !== mine) return; if (all && LINES[v][i + 1]) setTimeout(function(){ if (now === mine) playLine(v, i + 1, true); }, 350); else stopLine(); };
  au.onerror = stopLine;
  var go = au.play(); if (go) go.catch(function(){ if (now === mine) stopLine(); });
  document.querySelectorAll('.ln[data-k="' + v + i + '"]').forEach(function(b){ b.setAttribute('aria-pressed', 'true'); });
  if (all) { $('n-hear').textContent = 'Stop'; $('b-hear').textContent = 'Stop'; }
  tickId = setInterval(function(){
    var t = au.currentTime, w = Math.min(100, t / (l.e.length / 20) * 100) + '%';
    document.querySelectorAll('.ln[data-k="' + v + i + '"]').forEach(function(b){ b.style.setProperty('--w', w); });
    // A little later for every next letter, so the sound runs through the name.
    if (!calm && word && current === v.replace('1', '')) bars(function(n){ var e = Number(l.e.charAt(Math.max(0, Math.floor((t + .05) * 20) - n))) || 0; return .58 + e * .052; });
  }, 50);
}
function showLines(){
  clearTimeout(linesId); linesId = setTimeout(function(){
    var b = $('n-lines'); b.hidden = !LINES[current]; if (LINES[current] && b.dataset.v !== current) mountLines(b, current);
  }, 160);
}
function mountLines(box, v){
  box.dataset.v = v; box.textContent = ''; var p = document.createElement('p'); p.textContent = HEADS[v][isId ? 1 : 0]; box.appendChild(p);
  LINES[v].forEach(function(l, i){
    var b = document.createElement('button'), s = document.createElement('span'); b.type = 'button'; b.className = 'ln'; b.dataset.k = v + i; b.setAttribute('aria-pressed', 'false'); s.lang = l.lang || (l.en || isId && l.id ? 'id' : 'en'); s.textContent = isId && l.id || l.t;
    var sub = isId ? l.idn : l.en; if (sub) { var m = document.createElement('small'); m.lang = isId ? 'id' : 'en'; m.textContent = sub; s.appendChild(m); }
    b.appendChild(s);
    b.addEventListener('click', function(){ if (b.getAttribute('aria-pressed') === 'true') stopLine(); else playLine(v, i); }); box.appendChild(b);
  });
}
function hearText(){ return AV.hear + ' ' + (current === 'budi' ? 'Budi' : V[current].word); }
document.querySelectorAll('.lines[data-v]').forEach(function(d){ mountLines(d, d.dataset.v); });
function glide(to, ms){
  cancelAnimationFrame(raf);
  if (calm) { setVolume(to); return; }
  var from = Number(vol.value), t0 = 0;
  (function step(t){
    if (!t0 && t) t0 = t;
    var p = t ? Math.min(1, (t - t0) / ms) : 0;
    setVolume(from + (to - from) * (p < .5 ? 2*p*p : 1 - Math.pow(-2*p + 2, 2) / 2));
    if (p < 1) raf = requestAnimationFrame(step); else wave();
  })(0);
}
if (vol) {
  vol.addEventListener('input', function(){ cancelAnimationFrame(raf); setVolume(Number(vol.value)); });
  ['pointerdown','touchstart','keydown'].forEach(function(e){ vol.addEventListener(e, function(){ touched = true; cancelAnimationFrame(raf); showLines(); }, { passive: true }); });
  document.querySelectorAll('.names button').forEach(function(b){ b.addEventListener('click', function(){ touched = true; glide(Number(b.dataset.go), 450); }); });
  var hearNow = function(e){ if (now) { stopLine(); return; } if (LINES[current]) { playLine(current, 0, true); return; } playDock(V[current].id, V[current].title, V[current].start, e.currentTarget, V[current].end); };
  $('n-pic').addEventListener('click', function(e){ if (V[current].id || LINES[current]) hearNow(e); else window.open(V[current].see, '_blank', 'noopener'); });
  // Get the other pictures ready once somebody touches the slider.
  vol.closest('.vol').addEventListener('pointerenter', function(){ Object.keys(V).forEach(function(k){ new Image().src = P + 'img/' + V[k].pic + '.webp'; }); }, { once: true });
  $('n-hear').addEventListener('click', hearNow); $('b-hear').addEventListener('click', hearNow);
  vol.addEventListener('change', wave);
  if (!calm && matchMedia('(hover:hover)').matches) {
    word.addEventListener('pointermove', function(e){
      if (talk || now) return;
      var b = [].map.call(word.children, function(l){ return [l.offsetLeft, l.offsetWidth]; }), x = e.clientX - word.getBoundingClientRect().left + b[0][0];
      bars(function(i){ var d = (x - b[i][0] - b[i][1] / 2) / b[i][1]; return .84 + .22 * Math.exp(-d * d); });
    });
    word.addEventListener('pointerleave', function(){ if (!talk && !now) rest(); });
  }
  phone.addEventListener('change', function(){ setVolume(Number(vol.value)); });
  setVolume(100);
  // Turns itself up once on arrival.
  if (!location.hash && !calm) { setVolume(0); setTimeout(function(){ if (!touched) glide(100, 2600); }, 500); }
  // Character demo: nothing downloads until somebody presses play.
  var reel = $('reel-audio'), rb = $('reel-b'), rs = $('reel-s'), idn = document.documentElement.lang === 'id';
  var clock = function(t){ t = Math.floor(t || 0); return Math.floor(t / 60) + ':' + ('0' + t % 60).slice(-2); };
  var tick = function(){
    var d = reel.duration || 1, on = !reel.paused;
    rs.value = reel.currentTime / d * 1000; rs.style.setProperty('--p', reel.currentTime / d * 100 + '%');
    rs.setAttribute('aria-valuetext', clock(reel.currentTime) + ' / ' + clock(reel.duration));
    $('reel-t').textContent = clock(on || reel.currentTime ? reel.currentTime : reel.duration || 38);
    rb.textContent = on ? (idn ? 'Jeda' : 'Pause') : (idn ? 'Putar' : 'Play');
  };
  var showReel = function(){ rs.setAttribute('aria-label', idn ? 'Posisi' : 'Position'); tick(); };
  rb.addEventListener('click', function(){ if (reel.paused) { stopLine(); if (!dock.hidden) $('dock-x').click(); if (!reel.currentTime) track('play_voice', { voice: 'demo', line: 'character-demo' }); reel.play(); rb.focus({ preventScroll: true }); } else reel.pause(); });
  rs.addEventListener('input', function(){ reel.currentTime = rs.value / 1000 * (reel.duration || 0); tick(); });
  ['play','pause','timeupdate','ended'].forEach(function(e){ reel.addEventListener(e, tick); });
  showReel();
}

// ---------------------------------------------------------------- games
var picks = document.querySelectorAll('.g');
function pickGame(k){
  picks.forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.g === k); });
  document.querySelectorAll('.stage').forEach(function(a){ a.classList.toggle('on', a.id === 'g-' + k); });
}
if (picks.length) pickGame(picks[0].dataset.g);
picks.forEach(function(b){ b.addEventListener('click', function(){ pickGame(b.dataset.g); }); });
document.querySelectorAll('.th').forEach(function(t){ t.addEventListener('click', function(){
  var p = t.closest('.pics'), big = p.querySelector('.shot');
  big.removeAttribute('srcset'); big.src = t.dataset.src; big.alt = t.dataset.alt;
  p.querySelectorAll('.th').forEach(function(o){ o.setAttribute('aria-pressed', o === t); });
}); });
document.querySelectorAll('.play').forEach(function(b){ b.addEventListener('click', function(){
  playDock(b.dataset.id, b.dataset.t, Number(b.dataset.s || 0), b, Number(b.dataset.e || 0));
}); });
// Phones: swipe the big picture to go to the next game.
document.querySelectorAll('.stage .shot').forEach(function(im){
  var x = 0, y = 0;
  im.addEventListener('touchstart', function(e){ x = e.touches[0].clientX; y = e.touches[0].clientY; }, { passive: true });
  im.addEventListener('touchend', function(e){
    var dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y;
    if (Math.abs(dx) < 50 || Math.abs(dy) > 60) return;
    var list = [].map.call(picks, function(p){ return p.dataset.g; }), i = list.indexOf(im.closest('.stage').id.slice(2));
    pickGame(list[(i + (dx < 0 ? 1 : -1) + list.length) % list.length]);
    if (navigator.vibrate) navigator.vibrate(10);
  }, { passive: true });
});

// ---------------------------------------------------------------- videos
// Thumbnail only, the YouTube player loads on click.
function makeFacade(el){
  var id = el.dataset.id;
  if (!el.hasAttribute('aria-label')) { var h = el.parentNode.querySelector('h3'); el.setAttribute('aria-label', 'Play: ' + (h ? h.textContent : 'video')); }
  var fb = document.createElement('span'); fb.className = 'yt-fb'; fb.textContent = el.dataset.fb || '';
  var img = document.createElement('img');
  img.loading = 'lazy'; img.alt = ''; img.onerror = function(){ img.remove(); };
  img.src = 'https://i.ytimg.com/vi/' + id + (el.dataset.big ? '/maxresdefault.jpg' : '/hqdefault.jpg');
  var pb = document.createElement('span'); pb.className = 'pb';
  el.append(fb, img, pb);
  el.addEventListener('click', function(){
    stopLine(); track('play_video', { video: el.dataset.fb || id }); var box = document.createElement('div'), f = document.createElement('iframe');
    box.className = 'yt';
    f.src = 'https://www.youtube.com/embed/' + id + '?autoplay=1&playsinline=1';
    f.title = el.getAttribute('aria-label');
    f.allow = 'accelerometer;autoplay;clipboard-write;encrypted-media;gyroscope;picture-in-picture';
    f.allowFullscreen = true;
    box.appendChild(f); el.replaceWith(box); f.focus();
  });
}
document.querySelectorAll('.yt').forEach(makeFacade);

// ---------------------------------------------------------------- prices
// Phones show one currency at a time. Rupiah first on the Indonesian pages, dollars first on the English one.
document.querySelectorAll('.cur').forEach(function(c){
  var id = document.documentElement.lang === 'id', box = document.createElement('div');
  box.className = 'cs'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', id ? 'Mata uang' : 'Currency');
  function show(k){ c.dataset.c = k; box.querySelectorAll('button').forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.k === k); }); }
  [['idr', 'Rupiah'], ['usd', 'US$']].forEach(function(x){
    var b = document.createElement('button'); b.type = 'button'; b.dataset.k = x[0]; b.textContent = x[1];
    b.addEventListener('click', function(){ show(x[0]); }); box.appendChild(b);
  });
  c.parentNode.insertBefore(box, c); show(id ? 'idr' : 'usd');
});
document.querySelectorAll('.said').forEach(function(s){ if (phone.matches) { s.tabIndex = 0; s.setAttribute('role', 'group'); s.setAttribute('aria-label', document.documentElement.lang === 'id' ? 'Kutipan' : 'Quotes'); } });
if ($('setup')) {
  $('setup').open = !phone.matches;
  phone.addEventListener('change', function(){ $('setup').open = !phone.matches; });
}

// ---------------------------------------------------------------- email
// On a computer, a plain email link does nothing when no email app is set up.
// So every email button opens a small window: Gmail, the email app, or copy. On phones the email app comes first.
var ML = document.documentElement.lang === 'id'
  ? { t: 'Email saya', g: 'Buka di Gmail', a: 'Pakai aplikasi email', c: 'Salin alamat email', m: 'Salin isi pesannya', d: 'Tersalin', x: 'Tutup' }
  : { t: 'Email me', g: 'Open in Gmail', a: 'Use your email app', c: 'Copy the address', m: 'Copy the message', d: 'Copied', x: 'Close' };
var mbox = null;
function mailTo(href){
  var u = new URL(href), to = decodeURIComponent(u.pathname), q = function(k){ var m = u.search.match(new RegExp('[?&]' + k + '=([^&]*)')); return m ? decodeURIComponent(m[1]) : ''; };
  var su = q('subject'), body = q('body');
  if (!window.HTMLDialogElement) { location.href = href; return; }
  if (!mbox) {
    mbox = document.createElement('dialog'); mbox.className = 'mbox'; mbox.tabIndex = -1; mbox.setAttribute('aria-labelledby', 'mb-t');
    mbox.innerHTML = '<div class="mb-in"><div class="mb-h"><h2 id="mb-t"></h2><button class="mb-x" type="button"></button></div><p class="mb-to"></p><pre tabindex="0"></pre><div class="mb-b"><a class="mb-g" target="_blank" rel="noopener"></a><a class="mb-a" data-go="1"></a><button class="mb-c" type="button"></button></div></div>';
    document.body.appendChild(mbox);
    mbox.addEventListener('click', function(e){ if (e.target === mbox) mbox.close(); });
    mbox.querySelector('.mb-x').addEventListener('click', function(){ mbox.close(); });
    // The links themselves stay empty, so the message never ends up in the statistics.
    mbox.querySelector('.mb-g').addEventListener('click', function(e){ e.preventDefault(); track('generate_lead', { way: 'gmail' }); window.open(mbox.gm, '_blank', 'noopener'); });
    mbox.querySelector('.mb-a').addEventListener('click', function(e){ e.preventDefault(); track('generate_lead', { way: 'email app' }); location.href = mbox.ma; });
    mbox.querySelector('.mb-c').addEventListener('click', function(){
      var b = this, old = b.textContent; track('generate_lead', { way: 'copy' });
      if (navigator.clipboard) navigator.clipboard.writeText(b.dataset.text).then(function(){ b.textContent = ML.d; setTimeout(function(){ b.textContent = old; }, 1800); }, function(){});
    });
  }
  var $m = function(s){ return mbox.querySelector(s); };
  $m('h2').textContent = ML.t; $m('.mb-to').textContent = to; $m('.mb-x').textContent = ML.x;
  $m('pre').textContent = body.trim(); $m('pre').hidden = !body; mbox.classList.toggle('msg', !!body);
  $m('.mb-g').textContent = ML.g; $m('.mb-g').href = 'https://mail.google.com/'; mbox.gm = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(to) + '&su=' + encodeURIComponent(su) + (body ? '&body=' + encodeURIComponent(body) : '');
  $m('.mb-a').textContent = ML.a; $m('.mb-a').href = 'mailto:' + to; mbox.ma = href;
  $m('.mb-c').textContent = body ? ML.m : ML.c; $m('.mb-c').dataset.text = body ? body.trim() : to;
  track('open_email', { subject: su, page: location.pathname }); mbox.showModal(); mbox.focus();
}
document.addEventListener('click', function(e){
  var a = e.target.closest && e.target.closest('a[href^="mailto:"]');
  if (!a || a.dataset.go) return;
  e.preventDefault(); mailTo(a.href);
});

// ---------------------------------------------------------------- quote form, copy button
var form = $('quote');
if (form) form.addEventListener('submit', function(e){
  e.preventDefault();
  var lines = [].filter.call(form.elements, function(f){ return f.name && f.value; }).map(function(f){ return f.name + ': ' + f.value; });
  mailTo('mailto:' + form.dataset.to + '?subject=' + encodeURIComponent(form.dataset.subject) + '&body=' + encodeURIComponent(AV.hi + '\n\n' + lines.join('\n') + '\n\n'));
});
document.querySelectorAll('.copy').forEach(function(b){ b.addEventListener('click', function(){
  var old = b.textContent, done = function(){ b.textContent = b.dataset.done; setTimeout(function(){ b.textContent = old; }, 1800); };
  if (navigator.clipboard) navigator.clipboard.writeText(b.dataset.copy).then(done, function(){});
}); });

// Services: a tap picks that project in the quote form.
document.querySelectorAll('[data-pick]').forEach(function(a){ a.addEventListener('click', function(){ if (form) form.querySelector('select').selectedIndex = Number(a.dataset.pick); }); });

// Script price, from the same prices as the table. Nothing is sent or saved.
if ($('calc')) (function(){
  var idn = document.documentElement.lang === 'id', box = $('calc-t'), kind = 'ad', fresh = true, sum = '';
  var idr = function(n){ return idn ? 'Rp' + n.toLocaleString('de-DE') : 'IDR ' + n.toLocaleString('en-US'); }, usd = function(n){ return 'US$' + n.toLocaleString('en-US'); };
  var words = function(t){ return t.split(/\s+/).filter(function(w){ return /[\p{L}\p{N}]/u.test(w); }).length; };
  function count(){
    var t = box.value, w = words(t), s = 0;
    t.split(/[.!?\u2026]+|\n+/).forEach(function(x){ var n = words(x); if (n) s += Math.ceil(n / 15); });
    var n = kind === 'ad' ? w : s, a = idr(n * (kind === 'ad' ? 20000 : 50000)), b = usd(n * (kind === 'ad' ? 2 : 5));
    var label = kind === 'ad' ? n + (idn ? ' kata' : n === 1 ? ' word' : ' words') : n + (idn ? ' kalimat' : n === 1 ? ' sentence' : ' sentences');
    $('calc-n').textContent = label + (kind === 'ad' ? (n > 500 ? (idn ? ', paketan bisa nego' : ', bundles are negotiable') : '') : (n > 100 ? (idn ? ', paketan bisa nego' : ', bundles are negotiable') : ''));
    $('calc-a').textContent = idn ? a : b; $('calc-b').textContent = idn ? 'atau ' + b : 'or ' + a;
    $('calc-go').disabled = !n; sum = label + ', ' + (idn ? a + ' / ' + b : b + ' / ' + a);
  }
  box.addEventListener('focus', function(){ if (fresh) { fresh = false; box.select(); } });
  box.addEventListener('input', count); box.addEventListener('change', function(){ track('use_price_calculator', { kind: kind }); });
  document.querySelectorAll('.calc-k button').forEach(function(b){ b.addEventListener('click', function(){
    kind = b.dataset.k; document.querySelectorAll('.calc-k button').forEach(function(x){ x.setAttribute('aria-pressed', x === b); }); count();
  }); });
  $('calc-go').addEventListener('click', function(){
    var t = box.value.trim(); if (t.length > 1400) t = t.slice(0, 1400) + (idn ? ' [...] (sisanya saya kirim sebagai file)' : ' [...] (I will attach the rest)');
    mailTo('mailto:abelasabel21@gmail.com?subject=' + encodeURIComponent(idn ? 'Naskah voice over' : 'Voice over script') + '&body=' + encodeURIComponent((AV.hi || 'Halo Abel,') + '\n\n' + (idn ? 'Ini naskah saya. Perkiraan dari website: ' : 'Here is my script. Estimate from your website: ') + sum + '.\n\n' + t + '\n\n'));
  });
  $('calc').hidden = false; count();
})();

// ---------------------------------------------------------------- phone extras
var bottom = document.querySelector('.bar'), heroEl = document.querySelector('.hero'), contact = $('contact');
function bar(){
  if (!bottom) return;
  var past = !heroEl || heroEl.getBoundingClientRect().bottom < innerHeight * .55, atForm = contact && contact.getBoundingClientRect().top < innerHeight * .6;
  bottom.classList.toggle('on', past && !atForm && (!dock || dock.hidden));
}
addEventListener('scroll', bar, { passive: true }); bar();
var hint = $('hint');
if (hint && /^(id|jv|su|ms)\b/i.test(navigator.language || '')) hint.hidden = false;
// Old links like abelvalentino.com/#vtuber still work.
if (AV.main && /^#(vtuber|videos|kit|model)$/.test(location.hash)) location.replace(P + 'vtuber/' + (location.protocol === 'file:' ? 'index.html' : '') + location.hash);

// Optional: live badge and latest uploads. Get a free YouTube Data API v3 key
// (console.cloud.google.com, enable "YouTube Data API v3", Credentials, API key,
// restrict it to your domain) and paste it between the quotes.
var YT_API_KEY = '';
var YT_CHANNEL = 'UCPXRnQeP4q_w9zwBaHSasRg';
if (YT_API_KEY) {
  var grid = $('latest-grid');
  if (grid) fetch('https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&maxResults=3&playlistId=UU' + YT_CHANNEL.slice(2) + '&key=' + YT_API_KEY)
    .then(function(r){ return r.json(); })
    .then(function(d){
      if (!d.items || !d.items.length) return;
      grid.hidden = false;
      d.items.forEach(function(it){
        var vc = document.createElement('article'); vc.className = 'vc';
        vc.innerHTML = '<button class="yt" type="button"></button><p class="who">Latest upload</p><h3></h3>';
        vc.querySelector('h3').textContent = it.snippet.title;
        vc.querySelector('.yt').dataset.id = it.snippet.resourceId.videoId;
        grid.appendChild(vc); makeFacade(vc.querySelector('.yt'));
      });
    }).catch(function(){});
  fetch('https://www.googleapis.com/youtube/v3/search?part=id&channelId=' + YT_CHANNEL + '&eventType=live&type=video&maxResults=1&key=' + YT_API_KEY)
    .then(function(r){ return r.json(); })
    .then(function(d){
      if (!d.items || !d.items.length) return;
      $('hd-live').hidden = false;
    }).catch(function(){});
}

// Animated pumpkin favicon. Phones keep the still one, to save battery.
(function(){
  if (calm || phone.matches) return;
  var FAV = ["data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAAA/1BMVEUAAACUalQ8NkR+UT45KST76OP2rS2tayFYNij/t7vvWzf/cHjbZmsuM2YdDRLFXWr/wTEzGR3/vwDYZSz1mCfroQD/j5X7lwH3yXv60HgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD0Y/PLAAAAQHRSTlMA/////////////////////////////////wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAaFPKkAAAASBJREFUeNp9k4uSgyAMRSWEBN/Wtvv4/x/dG7SKqBtGcTxnQghaVRaEqO6DSEKQe4UaoRBIGrrn0zTNtwYJvaj/7V94uOHv2TLM72sDbxvqGxurwMyl0KZYBXbOc5mB+ranVXCxiqXREn3jtpdwFLDNZ9s+s21G/qdRKDEWZeatBvXeeR9PynISCYPDKZZZYuEW14ZxdfeGcdmFs8HInwvHhqYEO3dqzjFFnsAvwjEFu1VITNN2+bCCU1HcMLxtZ+lXJojfhFjHJDjhjCsEEMWoa8zAyLkZzKoihixCqGNERZofCWMFD7RE7b+iaNEIcY9hGB4hpAmrnHotWQbHJ15JlF1gYj0dp3ZdlzBm1Hz+Hoxu18/FT07jONrH9Znt7R+9uQu2AYqZCwAAAABJRU5ErkJggg==", "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAAA/1BMVEUAAACUalQ8NkR+UT45KST66OP2rS2tayFYNij/t7vvWzf/cHjbZmsuM2YdDRLFXWr/wTEzGR3/vwDYZSz1mCfroQD/j5X7lwH3yXv60HgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD0FAPGAAAAQHRSTlMA/////////////////////////////////wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAaFPKkAAAASlJREFUeNp1kwmShCAMRSWEBHfbXmbm/hedH7RdQEMplu9VCEGryoIQ1X0QiUi4V6gRohBCQ/d8mqY5yI1BQi/q//oXHm74e7YM8/vawNuG+sbGKjBzLrQpVoGd85xnoL7taRVcrGJutEQ/uO0lnIVGwrNtn7RvM3LWCHSJvhwlxqxMtDqg16nVoN4772OhLCeRMDicbJklFm5xbRhXd28Yl10oDUb+o3BuaEqwc6fmnFMcE/hFOKdgtwqJadoun1ZwKoobhrftLP06COI3IdYxCU74wBUCiGLUNWZg5NwMZlURQxYh1DGiIj0eCWMFD7RE7T9RNGuEuMcwDI8Q0oRVil7LIYPjglcSZReYWIvj1K7rEsaMmsvvweh2/V785DSOo31c39ne/gPRRQu8CEvTswAAAABJRU5ErkJggg==", "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAAA/1BMVEUAAACUalQ8NkR+UT45KST66OP2rS2tayFYNij/t7vvWzfbZmv/cHhfYoouM2YdDRLFXWr/wTEzGR3/vwD1mCfroQD3yXvYZSz/j5X7lwH/zdD60Hj/7sUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACdt2BWAAAAQHRSTlMA/////////////////////////////////////wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4I6RSQAAASpJREFUeNp1k4mygyAMRSWEBJdqW7u87f+/892gVXC5jGXGcyYEsFVlIaQ6D5Eg5wo1YhUk0Dm/3W5jCCcGCT2o/+0fQeiYX56jVRifdGhAaKhvbMwCM2+FLmUW2DnPpfBD1Hc9zYKLVdwY4Y/om7qshVLA/l5d9yZpPkLkss0gF2TmaDFu2syPGtR7533cKdNNJAwOZ7PMlIlbjg3j6s4N47IKe4NRPxfKA00FVu7UnLJEXsBPQlmC3Swkpmm7XKzgVBQ/GN62M51XJohfhFjHJDjhjCsEEMWoa8zAqLkYzKoihiwh1DGiI82vhLGCB5pS+68oujkIcfdhGO4hpAmr7M5asgqOd7ySKKvAxLq7Tm3bNmHM6Hn/PRhdntfBn5yu16t9XJ/Z3v4DbKYMSbCwcjMAAAAASUVORK5CYII=", "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAAA/1BMVEUAAACUalT46OQ8NkR+UT45KST2rS2tayFYNij/t7tfYorvWzfbZmv/7sUdDRLFXWr/wTEuM2YzGR3/cHj/vwD3yXv/zdD/7J/+/7H/j5X1mCfroQD60HgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACzbn4aAAAAQHRSTlMA/////////////////////////////////////wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4I6RSQAAAStJREFUeNp1k4uSgyAMRYWQBFF81LrtPv7/OzdBqygaxjLjOXOBYKtKC6Sq+wIgqXsFGtIEauCWh2EYnrcGUHjB+Df+WAs3/P3WhOfvtQHWfoXQjDJWARHPQoxxmqZVQGMcFgkhjtAAqWB85c9GDOEVYqBtC0dBjjnHOIf9mB6LRkitXLboT9vMWy3UOeOcL5TlJhIWLs5pmaUWrnVtKGdzbyinXSgNlPxcODY0BezcsDrHiDzALcIxAs0qJMbpuHhYwTCx/MhwepylX5lAbhN87ZNgCDPOIghhGXUts2DJ3AxEZiJFWtbW3suOOL8SlBWcoKVq9+2JT40g8+i67mFtmmSVoteUJRgseEWedgEBubhObts2YZllz+X3oHR75os/OfR9rx/XZ9a3/6gCDMaWkZzWAAAAAElFTkSuQmCC", "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAAA/1BMVEUAAACUalQ8NkT46OR+UT45KST2rS2tayFYNij/t7tfYorvWzfbZmv/7sX+/7EdDRLFXWozGR3/zdD/cHjYZSzroQD/vwD/7J8uM2b/j5X1mCf/wTH3yXsAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAw8lh+AAAAQHRSTlMA/////////////////////////////////////wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4I6RSQAAAShJREFUeNp1k4mShCAMROVIgnjOOMde//+d2wFH8WpKqbJfdSBgVaksVF3LWoauEdtwjIAae+33/e/rkrDOvWPsv34s2wv/2atez3MCQBPjHaNxLgFEtAe6pHsGyBhfEshFQuyQkgETqrAnphjfsZsrqLZAw/YxTY9im4H2jdBWzz6WGHbLLFsN13vjfTgg+SSSDR/MrkxW9lXnhPpirgn1eQWOBCG/BLYNTQGrb0SZbUQZ4DOwjSAzA8mTtF3aVDDCgheG1+3kfhUA+wUIdUiAYSp8AQBHMOoaM2xkLgSRCLNaKufqELAiKY+EUMHDyqr9d2DZNYLNbRiGm3NpQpVDr7lIMHTwKw68AmRJDscpbdsmGzPWfLwP6i7P38lPbsdx1Mv1mfXrPyz3DHAJQlBuAAAAAElFTkSuQmCC", "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAAA/1BMVEUAAACUalQ8NkR+UT45KST66OP2rS2tayFYNij/t7tfYor+/7HbZmv/cHjvWzcdDRLFXWr/zdAzGR3/7sUuM2bYZSz/j5X7lwH1mCfroQD/vwD3yXv/7J8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD+xv5dAAAAQHRSTlMA/////////////////////////////////////wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4I6RSQAAASdJREFUeNp1k4uygyAMRCWEBFGqre19//933gWq4msZZcY9s4SATZNEUHMtIoGuEXISILnRle9cB10SJO4rhC78BaFzn75/uq5k0Dlwo+c9pFEAZt4DMcZpmt4AG2N5n0DPGOYE4xu/JyLRJ0W3lrAFbkKvGF/Y7Qx43pYJAhI3l+h3ZdathmutsdYfkHIS2YYPZrdMUfGTzonkq7kmki8rcCQY+TWwbWgOWH2jidlG1AG2ANsINm8ge5q3y5sVjIrihWHTdkq/KkDsAvjWZ8AIV74CgKMYbYsZNjIXgllVJFlJzrXeoyKtj4SxgoVV1NoPL7prhJjHMAwP5/KEVQ69lirB8MFvxMsKMLEejlP7vs82ZtR8vA/JXZ7fk5+cxnFMl2ue09d/dTsMThDXbxAAAAAASUVORK5CYII=", "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAAA/1BMVEUAAACUalQ8NkR+UT45KST66OP2rS2tayFYNij/t7vvWzf/cHjbZmsdDRIuM2bFXWr/wTFfYoozGR3+/7HYZSz/vwD/j5X7lwH1mCfroQD3yXv60Hj/7J8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADlvUgFAAAAQHRSTlMA/////////////////////////////////////wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4I6RSQAAASxJREFUeNp1k4mSgyAQRGWYA+8kJnv//3duA0lE1KGEKvtVMzTaNLEI1ZwXkajqOUKdiNBVOzrTVS6Xy3JKkNIXTb/Xv6vSif79gMNjWY4JAB1NXRyUAWaugT7VE2DnPNcONPUTPQEXmlATPdEnprWFLdAp3fv+LusxA9dBIEuR7tViqNpE1EhaUtRQvXfehx2SbyLJ0MFU2+TKeqxjIurmzomo6wrsCYZ/CWwDTQar7iwyW4vSwGdga8HuCSTN0nF5s4MzNUwYPh4n51UA6t9AaEMCnHKhGwAohtG2WCHD800wm6lGKZZIGwI6svJKGDt4SLla/xHUqiDU3cZxvImkBbvsstbCwfFObzToCjCx7a7ThmFIMlb0vP8eovp+fg5+cprnOX5crzW+/QcmxwwckA76QwAAAABJRU5ErkJggg==", "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAAA/1BMVEUAAACUalQ8NkR+UT45KST76OP2rS2tayFYNij/t7vvWzf/cHjbZmsuM2YdDRLFXWr/wTEzGR3/vwDYZSz1mCfroQD/j5X7lwH3yXv60HgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD0Y/PLAAAAQHRSTlMA/////////////////////////////////wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAaFPKkAAAASBJREFUeNp9k4uSgyAMRSWEBN/Wtvv4/x/dG7SKqBtGcTxnQghaVRaEqO6DSEKQe4UaoRBIGrrn0zTNtwYJvaj/7V94uOHv2TLM72sDbxvqGxurwMyl0KZYBXbOc5mB+ranVXCxiqXREn3jtpdwFLDNZ9s+s21G/qdRKDEWZeatBvXeeR9PynISCYPDKZZZYuEW14ZxdfeGcdmFs8HInwvHhqYEO3dqzjFFnsAvwjEFu1VITNN2+bCCU1HcMLxtZ+lXJojfhFjHJDjhjCsEEMWoa8zAyLkZzKoihixCqGNERZofCWMFD7RE7b+iaNEIcY9hGB4hpAmrnHotWQbHJ15JlF1gYj0dp3ZdlzBm1Hz+Hoxu18/FT07jONrH9Znt7R+9uQu2AYqZCwAAAABJRU5ErkJggg==", "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAAA/1BMVEUAAACUalQ8NkQ5KSR+UT766OP2rS2tayFYNij/t7vvWzf/cHjbZmsuM2YdDRLFXWr/wTEzGR3/vwD/j5XYZSz7lwH1mCfroQBrOin3yXv/zdD60HgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB+SbFIAAAAQHRSTlMA////////////////////////////////////AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYAQtvQAAATVJREFUeNp9k4mShDAIRA0QEm9H59jj//9zm+joGHWxSqz0q4YQUxQWhCiug0hV/TVClRJ57yu61odhGL1eEKT0pPa3feLjQn+N5jC+zgmsVtRW9iwAIzKgTrEA7JwIZw7U1i0tgItFlMyiJnrgtbYQOdumv9f1neZtooG4bwIEpkSzDlUEPcR9n+Qxaxt1kqGDycrMhzXrFgcihenB/UOwiG6AEz4auE/A5RaMxRUI2TwzA0lAZoEOZiBpwWrsLdgFDRFywAawHclqoMIKxDImYFeDFQCUgKcskVHQKX/oIaiaZOF9GaOzpZXAAaKCQJqjlClq2B0ri7pb13U371OyKtkg0Mbm4DhwPmuNugFMHA7HufVQCho8uQNN0/yYjvz4PtNN+5qmlPXkklPf9/ZzvbOt/gHYMQxcv3f8HgAAAABJRU5ErkJggg==", "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAAA/1BMVEUAAACUalQ8NkR+UT766OM5KST2rS2tayFYNij/t7vvWzfbZmv/cHhfYoouM2YdDRLFXWr/wTEzGR3/vwD/j5X7lwH1mCfroQD3yXv/zdBrOinYZSz60Hj/7sUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACXDpBEAAAAQHRSTlMA//////////////////////////////////////8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD1Wu3AAAATVJREFUeNp1kwmShCAMRSWQgEu7tPY2y/2vOT/gKG6hSqp8r5IQtCg0CFFcB5EgrhWqRDOIo2s+DMPo3IVBQk9qf9qnEzrnt9eoGcYXzQbzTqiorXTNAhvLO6GJMQtsQsgNCB+itmlpFkwoil0K90v0oIaWJsO2CZzv3TTfJFWswBx416aTGyJyUGuNtWGjrKOOGBzOrky6rMQ1DkYaELg314ZyWYWjwcifC9uBxgQrN16dbYo8gU3CNgXuKAmR+Xhc3lQwXjweWFaPk+aVCWIXIZQhCkY44x4CiMcqS+zAyLkYzN6LKNJwrgwBHfn8ShgVLFCK0k5B/G4QYu5d192dixuqHGYtWQbDB15IkFVgYn+4zrWH0qLnk5+kruuPcuyP9xlX9jVNcZeTn5z6vteP63/Xt3/btAz17hgfbgAAAABJRU5ErkJggg==", "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAAA/1BMVEUAAACUalT46OR+UT48NkQ5KST2rS2tayFYNij/t7tfYorvWzfbZmv/7sUdDRLFXWr/wTEuM2YzGR3/zdD/cHj/j5X/vwD3yXv/7J/+/7FrOin7lwH1mCfroQD60HgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQqDp4AAAAQHRSTlMA////////////////////////////////////////AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAXoRnwAAATVJREFUeNp1k4mygyAMRWVJWJSqrdb2bf//mS8Bq6ASZmTGc+YSQJuGS1M19dIaqeqKbpETsNVV7odheFYNjf6lx7/xR0pd4e83Jzx/VwMACkHKh/ftSCMJIISCgxBCmKZpFYRtbG6kBB9G3Wr8NHGMCN6/fPAbt3Dc5hLC4tM2qUV7bJMMqsiJKiWUsoWyH3XExMk5LJMuK3GukxGLuRF1gznuwtkAys+F8kBjwM6FYaeMyANUEsoIEKsQmYnbhWIFYdDQg4bi7aTzygRUm2CdjYJAyLghgYih4RzNhClzMwCMQWTEJaWzljoy+ZUAraAIpXJqtmgOB4Hifrvd7lLGiVY5nTVmCQJOvEGLuwAazOk69x6cop4vfpKu6x7Maf5erjizr3mOM1785Lrve/64PjO//QcAoQ1pkWfoCAAAAABJRU5ErkJggg==", "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAAA/1BMVEUAAACUalQ8NkT46OR+UT45KST2rS2tayFYNij/t7tfYorvWzfbZmv/7sX+/7EdDRLFXWr/zdAzGR3/cHj/j5XYZSzroQD/vwD/7J8uM2ZrOin7lwH1mCf/wTH3yXsAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAC12VFAAAAQHRSTlMA////////////////////////////////////////AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAXoRnwAAATNJREFUeNp1k4mOgzAMRIkTOwct0JYee/7/Z+44YUu4JhKWmKeJ40DTqAhqjkUk0DFCraQEqKVjv+t+nocEWftKqfv4JqED/9Gpno+JYOYV0KZ0wWqtVYCNcbwCzlmXApjQhJpALhLSGSkFUC0jhG4pvdJ59gOvjkn32+0+HRMthnWbIGgaFFznjHNhgcyjzjZ8MKttymUVX7UhstT35phQX2ZgSzDya2A50Bww+8Yrs4yoA1wBlhFsJiB7Ph+XFzsYLx4PLKfHKfOqAHFvIMSQASNc+R4AHI8VIypsZL4JZu9F1FJZG0NAR76+EsYODlZRdGMQvxqEmGvf91drc8Eum1lLlWB44zcSZAaY2G+uc+4hOvS885OcTqeL+qhfv3u+ep/jmKvs/OQ0DIN+XP9V3/4BWFINEZyR/00AAAAASUVORK5CYII=", "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAAA/1BMVEUAAACUalQ8NkR+UT766OM5KST2rS2tayFYNij/t7tfYor+/7HbZmv/cHjvWzcdDRLFXWr/zdAzGR3/j5X/7sUuM2bYZSz7lwFrOin1mCfroQD/vwD3yXv/7J8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQVo4wAAAAQHRSTlMA//////////////////////////////////////8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD1Wu3AAAATFJREFUeNp1k4uygyAMRCWQgFiqffe+/v837wbaCj6WGTPjnllC0K5TEdTti0igfYScREiOtOc7N0C7BIn7inGIf1Fo26fvn2EoGZlg5gVwpNsp6soAG2N5AaSUrtfrCzChCzWRE+iW4jtBtYxIRA9K7uOHtomj0D2lO05LpcWwbBMEJOrDtdZYGxpkHnW24YNZbFMuq/iqFZGlvjf7hPoyA2uCkV8D7UBzwOwbr0wbUQfYArQRbF5A9nw+Ljc7GC8eDyyrxynzqgCxHyD0IQNGuPI9ADgeq+9RYSPzQzB7L6KWyrk+BHTk6yth7GBhFfX2EsQvBiHmPI7j2blcsMtq1lIlGF75nQSZASb2q+uce+gtet74SQ6Hw0l91Mfvlq/e83LJVTZ+cpqmST+ud9W3/8sCDOh6MUGAAAAAAElFTkSuQmCC", "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAAA/1BMVEUAAACUalQ8NkR+UT766OM5KST2rS2tayFYNij/t7vvWzf/cHjbZmsdDRIuM2bFXWr/wTFfYoozGR3/j5X+/7HYZSz7lwH/vwBrOin1mCfroQD3yXv/zdD60Hj/7J8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEgTEFAAAAQHRSTlMA////////////////////////////////////////AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAXoRnwAAATVJREFUeNp1k4mygyAMRSWQgEtdqm3f/v+f2Rv0KaKGGTPjORNC0KLQIERxHURORK4VqpxzNEhFV1xc3/fTpUFCn9T+Dn+D0AX/eqHCa5oWg5kzoaK20kVRYGMsZ0IdYxFMKEJqxArU1i0tgkZeoiZ64rHywNkx6VHXDzcfEy2GvE0YhFkpB7XWWBt2ChEm7XTUEYPDybaZL2vmGgcjhnJvrg3lsglHg1E/FfYDjQU2brw6+xJpATsL+xJsFiEyH4/Lux2MF48HltXjzPNKBLGrEMoQBSOccA8BxGOVJTIwaq4Gs/ciijScK0NARz69EsYOFmiO0o5BfDYIMffb7XZ3Libscpi1JBUMH3ghQTaBif3hOrceSoueT36Spml+lCM/v8+4so9xjFlOfnLquk4/rv+sb9+K4gzDt6gmaAAAAABJRU5ErkJggg==", "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAAA/1BMVEUAAACUalQ8NkR+UT45KST76OL2rS2tayFYNij/t7vvWzf/cHjbZmsuM2YdDRLFXWr/wTEzGR3/vwD/j5XYZSz7lwH1mCfroQBrOin3yXv/zdD60HgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACBGaDlAAAAQHRSTlMA////////////////////////////////////AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYAQtvQAAASlJREFUeNp1k4uyhCAIQBMRtPfWPu7j///zgnbTrHAmmj1nEHFrGg2QaO4DgJyjewVaAueAWrjn8zwvtwYQvGH4Hd7ycsM/i1ZYPpuBiJXQwtDqSgIaY7ESuhibYHzjSyNWgKEboM1N1CU6gJc8du6xPuaz657bMaVFX7dZDEqotcZaf1DyqCMWLk61TbqsxDVORgzlbO4N5ZSFs4FSvxSOA40FMjeszrFEWcAm4VgCzSZExvG4eNjBMLE8ZFk9TppXIZDdBR98FAxhwVkEISwrBMmCpeZuIDITKdJwLngvHXF5JSg7WEEpgl09cTUIMo9xHB/OxSS7nGZNRQWDJ96QpywgIJ+uM/cQrPR88ZH0ff+jXPLr+4or+1rXmOniI4dpmvTP9Z/11z/mZAxYckaWIgAAAABJRU5ErkJggg==", "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAAA/1BMVEUAAACUalQ8NkR+UT766OM5KST2rS2tayFYNij/t7vvWzf/cHjbZmsuM2YdDRLFXWr/wTEzGR3/vwD/j5XYZSz7lwH1mCfroQBrOin3yXv/zdD60HgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACmVMC5AAAAQHRSTlMA////////////////////////////////////AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYAQtvQAAATJJREFUeNp1kwmShCAMRSWQgLutvcxy/3vODziKqKHKWP1ehRDaqtIgRHUfRCLi7hVqhMg519A9n6ZpdnJjkNCb+t/+jZcb/pm1wvxZDWYuhIb6RlcS2BjLhdDGWAUTqpAbsQL1bU/N3kRZoiV64bHxwMUx3bNtn5SOiRZD2WaDKVHioNYaa8NBwRwxax11xOBwim3SZSWucTJiKPfm3lAuu3A2GPVz4TjQWGDnxqtzLJEXsEk4lmCzCpH5eFw+7GC8eDywrB4nzSsTxG5CqEMUjHDGPQQQj1XXyMCouRnM3oso0nCuDgEd+fxKGDtYoBS1XYL4YhBiHsMwPJyLCbucZi1ZBcMnXkmQXWBif7rOvYfaoueLj6Truh/lyK/vK67sa1lilouPnMZx1D/Xf9Zf/wAnGwxckplZCwAAAABJRU5ErkJggg==", "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAAA/1BMVEUAAACUalQ8NkR+UT766OM5KST2rS2tayFYNij/t7vvWzfbZmv/cHhfYoouM2YdDRLFXWr/wTEzGR3/vwD/j5X7lwH1mCfroQD3yXv/zdBrOinYZSz60Hj/7sUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACXDpBEAAAAQHRSTlMA//////////////////////////////////////8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD1Wu3AAAATJJREFUeNp1kwmShCAMRSWQBGzbpbW3We5/zUnAaRD1UyVVvlchgDaNBiTNeQBIcq5AS1qBHJzzaZpm504MIHhA/9M/HMExvz5nrTA/IRmIWAkt9K2OJKAxFiuhi1kF4xtfGiK8Afquh1XQVCXcL8Adusz9tgnZ36vrvoFaSC36uk1HV0nkQq011vqNko86YuHiVMuky0pcszNilLM5N5RTFvYGSv1S2B5oLJC5YXW2JcoCNgnbEmhWITKO28XNCoaJ5SHD6nbSeRUC2Y/gg4+CISw4iyCEZYQgs2Cp+TEQmYkUaZwL3ktHXF4JygpWUEqwiyeuDoLMbRiGm3NxklV2Z01FBYM73pCnLCAg764z9xCs9Hzwk1wul7dyme+vI67sa1niTAc/OYzjqB/X/6xv/wDFIAztUDlO/wAAAABJRU5ErkJggg==", "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAAA/1BMVEUAAACUalT46OR+UT48NkQ5KST2rS2tayFYNij/t7tfYorvWzfbZmv/7sUdDRLFXWr/wTEuM2YzGR3/zdD/cHj/j5X/vwD3yXv/7J/+/7FrOin7lwH1mCfroQD60HgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQqDp4AAAAQHRSTlMA////////////////////////////////////////AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAXoRnwAAATVJREFUeNp1k4mygyAMRWVJWJSqrdb2bf//mS8Bq6ASZmTGc+YSQJuGS1M19dIaqeqKbpETsNVV7odheFYNjf6lx7/xR0pd4e83Jzx/VwMACkHKh/ftSCMJIISCgxBCmKZpFYRtbG6kBB9G3Wr8NHGMCN6/fPAbt3Dc5hLC4tM2qUV7bJMMqsiJKiWUsoWyH3XExMk5LJMuK3GukxGLuRF1gznuwtkAys+F8kBjwM6FYaeMyANUEsoIEKsQmYnbhWIFYdDQg4bi7aTzygRUm2CdjYJAyLghgYih4RzNhClzMwCMQWTEJaWzljoy+ZUAraAIpXJqtmgOB4Hifrvd7lLGiVY5nTVmCQJOvEGLuwAazOk69x6cop4vfpKu6x7Maf5erjizr3mOM1785Lrve/64PjO//QcAoQ1pkWfoCAAAAABJRU5ErkJggg==", "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAAA/1BMVEUAAACUalQ8NkT46OR+UT45KST2rS2tayFYNij/t7tfYorvWzfbZmv/7sX+/7EdDRLFXWr/zdAzGR3/cHj/j5XYZSzroQD/vwD/7J8uM2ZrOin7lwH1mCf/wTH3yXsAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAC12VFAAAAQHRSTlMA////////////////////////////////////////AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAXoRnwAAATNJREFUeNp1k4mOgzAMRIkTOwct0JYee/7/Z+44YUu4JhKWmKeJ40DTqAhqjkUk0DFCraQEqKVjv+t+nocEWftKqfv4JqED/9Gpno+JYOYV0KZ0wWqtVYCNcbwCzlmXApjQhJpALhLSGSkFUC0jhG4pvdJ59gOvjkn32+0+HRMthnWbIGgaFFznjHNhgcyjzjZ8MKttymUVX7UhstT35phQX2ZgSzDya2A50Bww+8Yrs4yoA1wBlhFsJiB7Ph+XFzsYLx4PLKfHKfOqAHFvIMSQASNc+R4AHI8VIypsZL4JZu9F1FJZG0NAR76+EsYODlZRdGMQvxqEmGvf91drc8Eum1lLlWB44zcSZAaY2G+uc+4hOvS885OcTqeL+qhfv3u+ep/jmKvs/OQ0DIN+XP9V3/4BWFINEZyR/00AAAAASUVORK5CYII=", "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAAA/1BMVEUAAACUalQ8NkR+UT45KST66OP2rS2tayFYNij/t7tfYor+/7HbZmv/cHjvWzcdDRLFXWr/zdAzGR3/7sUuM2bYZSz/j5X7lwH1mCfroQD/vwD/7J8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAhQDgUAAAAQHRSTlMA////////////////////////////////////AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYAQtvQAAAS1JREFUeNp1k4mShCAMRCWEBFGc2Tn2/P//3A6ODqI2ZVFlPzskateZCOrORSTQOUJBEiQTnfkhDNApQRK+UxrSXxI69unndxjmjEIwcwNM9PhItgrAznlugJzz/X5/AS52sSZKAj1yWhJMbUQm+qIc3ofcApPQM+cnul2AyNs+QEASlh5i00c9arjeO+/jDpnfRLHhg2nKzIKvruiYgC8v4JCA7ypgT7B/BxTA83mAU2O2EQhYAW9AE8HRoUJcHtZSo45gcWqAYnmMQ21ewpWvfgViHwuAR1aC2QA4itX32HEip/XEWUXMMoXQx4gjb7tABQ9rVu8/YwPYMW+Xy+UWQtlQZTdrqRIc7/xOorwBJtbd69RxHIuNXVX234O56yUHPzldr1f7uJbd7v4DrRkMTd5vRaUAAAAASUVORK5CYII=", "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAAA/1BMVEUAAACUalQ8NkR+UT45KST66OP2rS2tayFYNij/t7vvWzf/cHjbZmsdDRIuM2bFXWr/wTFfYoozGR3+/7HYZSz/vwD/j5X7lwH1mCfroQD60Hj/7J8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAC29xlWAAAAQHRSTlMA////////////////////////////////////AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYAQtvQAAASxJREFUeNp1k4mSgyAQRGWYA/FKYpK9/v8/t4EkKupQQpX9qhkabZpUhGrOi0hU9RyhKCJ01UhnusrlcplPCVL6pvH3+ndVOtF/HnB4zPMxASDSGNOgAjBzDXS5XgA757l2oLEb6QW40ISa6Ii+MC0tbIGodO+6uyzHDFwHgSxF4rvFULWJqJG05Kiheu+8Dzuk3ESWoYOptilV9FTHRNLNnRNJ1wXYEwz/NbANNBssurPEbC3WBr4AWwt2LyBrlo/Lmx2cqWHC8Ok4Ja8VoP4DhDZkwCmvdAMAxTDaFitkeH4IZjPVJKUSaUNAR7a+EsYOHlKp1j+DWhWEutswDDeRvGCXXda6cnC80xsNugBMbLvrtL7vs4wVPe+/h6R+Hj34yWmapvRxvdf09h8cgQwGi0rc1AAAAABJRU5ErkJggg=="], link = $('fav'), i = 0, timer = null;
  function tick(){ i = (i + 1) % FAV.length; link.href = FAV[i]; }
  function go(on){ clearInterval(timer); timer = on ? setInterval(tick, 100) : null; }
  document.addEventListener('visibilitychange', function(){ go(!document.hidden); });
  go(true);
})();
