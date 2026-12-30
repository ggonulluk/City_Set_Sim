// Deneme oyuncusu: denge sınamak için bir şehri kurallı bir sırayla kendi kendine kurar (docs/METRIKLER.md bölüm 9).
// Kullanım: node scripts/deneme-oyuncusu.mjs <plan> [tohum] [ay]   ör. node scripts/deneme-oyuncusu.mjs tam 5 48
// Planlar aşağıda. İnsan gibi oynamaz: kredi, toplu taşıma, bölge planı ve teşvik kullanmaz; sonuçları birbiriyle karşılaştırmak içindir.
import { createServer } from 'vite';
const [P = 'tam', tohum = '5', ay = '48'] = process.argv.slice(2), SEED = Number(tohum), AYLAR = Number(ay);
const server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error' }), al = (m) => server.ssrLoadModule(`/src/${m}.ts`);
const { World } = await al('sim/world'), { HIZMET_FIYAT: F } = await al('data/ekonomi'), { turizm } = await al('sim/refah'), { oteller } = await al('sim/pazarOtel');
// tam: önerilen sıra · tamYuksek: aynısı, vergi hep yüksek · yalnizSu: su ve elektrikten başka hizmet yok · hizmetsiz: su bile kurmaz · pazarYigan: sınırsız pazar · hizmetOnce: hizmetler peşin · evler: işi geciktirir · daginik: uzak yerleşim
const PLANLAR = { dengeli: {}, hizmetOnce: { pesin: 1 }, turizm: { turErken: 1 }, evler: { evCok: 1 }, yuksek: { vergi: 2 }, turizmsiz: { turYok: 1 }, sabirsiz: { yedekYok: 1 }, yayilan: { yayil: 1 }, dikey: { dikey: 1 }, daginik: { genis: 1 }, onerilen: { yayil: 1, isci: 1 }, hizmetsiz: { yayil: 1, isci: 1, ciplak: 1 }, hizmetsizYuksek: { yayil: 1, isci: 1, ciplak: 1, vergi: 2 }, tam: { yayil: 1, isci: 1, turOnce: 1 }, tamYuksek: { yayil: 1, isci: 1, turOnce: 1, vergi: 2 }, yalnizSu: { yayil: 1, isci: 1, ciplak: 1, su: 1 }, pazarYigan: { yayil: 1, isci: 2 }, onerilenYuksek: { yayil: 1, isci: 1, vergi: 2 } }; const K = PLANLAR[P];
if (!K) { console.log('Planlar: ' + Object.keys(PLANLAR).join(', ')); await server.close(); process.exit(1); }
{
  const w = new World(SEED, 96, { flat: true }); w.mode = 'simulasyon'; w.yardimSec('sim'); w.terrain.trees = [];
  if (!process.env.HIZLI) w.gelis = { hak: 0, ay: 0, geldi: 0 }; // SORULAR 294: yeni şehir kasabadan başlar; HIZLI=1 hızlı başlangıç
  w.events.yas = 'orta';
  if (K.vergi) w.tax = K.vergi;
  const Y0 = 42, X0 = 12, log = (s) => console.log(s);
  const row = (i, j, n) => Array.from({ length: n }, (_, k) => [i + k, j]), col = (i, j, n) => Array.from({ length: n }, (_, k) => [i, j + k]);
  const yolla = (t, tur = 1) => { t = t.filter(([i, j]) => w.inBounds(i, j) && !w.isRoad(i, j)); if (t.length) w.placeRoads(t, tur); };
  yolla(row(0, Y0, 96), 2);
  const SUT = { ev: [1, 3], hz: [2, 5], dk: [2, 4], fb: [4, 0] }, acilan = { ev: 0, hz: 0, dk: 0, fb: 0 }, sira = [0, -1, 1, -2, 2, -3, 3, -4, 4, -5, 5, -6], Z = { ev: 1, dk: 2, fb: 3 }, alan = [];
  const ac = (tur) => { const PL = { ev: [[1,0],[3,0],[1,-1],[3,-1],[1,1],[3,1],[1,-2],[3,-2],[1,2],[3,2],[1,-3],[3,-3],[1,3],[3,3],[0,-2],[4,-2]], dk: [[2,0],[4,0],[2,-2],[2,2],[4,2],[0,2],[2,4]], fb: [[4,-1],[0,-1],[0,0],[4,1],[0,1],[5,1],[5,2]], hz: [[2,-1],[2,1],[2,-3],[2,3],[5,-1],[5,0],[0,-3],[4,-3],[4,3]] }[tur], n = acilan[tur];
    // çember: ortada hizmet, 12-14 kare içinde her şey; dolunca yanına ikinci çember
    const CM = { hz: [[0,0],[0,-2]], ev: [[-1,0],[1,0],[-1,-1],[1,-1],[-1,1],[-1,-2],[1,-2]], dk: [[0,-1],[0,1],[1,1]], fb: [[0,2],[1,2],[-1,2]] }[tur], MR = [0, 1, -1, 2, -2];
    if (!K.genis && MR[Math.floor(n / CM.length)] === undefined) return false;
    const [c, r] = K.genis ? PL[n] ?? [] : (() => { const m = MR[Math.floor(n / CM.length)], q = CM[n % CM.length]; return [q[0] + m * 3 + 2.5, q[1]]; })(); if (c === undefined) return false; if (w.money < (K.genis ? 700 : 300)) return false;
    const G = K.genis ? 12 : 7, x = K.genis ? X0 + c * 12 : Math.round(X0 + 14 + c * 7), y = Y0 + r * 6; acilan[tur]++; yolla(row(x, y, G + 1)); yolla(row(x, y + 6, G + 1)); yolla(col(x, y, 7)); yolla(col(x + G, y, 7)); if (!K.genis) for (let q = Math.min(y, Y0); q < Math.max(y, Y0); q++) yolla([[x, q]]);
    const t = []; for (let j = 1; j <= 5; j++) for (let i = 1; i < G; i++) t.push([x + i, y + j]); if (r < 0) t.reverse(); if (tur === 'hz') alan.push(...t); else if (K.yayil) w.zoneTiles(t, Z[tur]); else kuyruk[tur].push(t); return true; };
  const kuyruk = { ev: [], dk: [], fb: [] }; const boya = (tur, n) => { if (K.yayil) return ac(tur); if (!kuyruk[tur].length && !ac(tur)) return false; const q = kuyruk[tur][0]; w.zoneTiles(q.splice(0, n), Z[tur]); if (!q.length) kuyruk[tur].shift(); return true; };
  const kur = [], ayNo = () => (w.tick / 3600).toFixed(1);
  const net = () => { const b = w.budgetPerDay(); return b.gelir - b.gider; }, gider = () => w.budgetPerDay().gider;
  const koy = (id, hedef = null, esikP = -1e8) => { if (!w.isUnlocked('hizmet', id) || w.money < F[id].fiyat) return false; let en = null, ep = -1e9;
    for (const [i, j] of alan) { if (!w.canService(i, j, id)) continue; const p = hedef ? hedef(i, j) : -Math.hypot(i - (K.genis ? 48 : 47), j - Y0) * .01; if (p > ep) { ep = p; en = [i, j]; } }
    if (!en) { if (!ac('hz')) return false; return koy(id, hedef, esikP); } if (ep < esikP) return false;
    if (hedef && ep < 3 && alan.length < 600) { ac('hz'); }
    if (!w.placeService(en[0], en[1], id)) return false; kur.push(`${ayNo()}:${id}@${w.population}`); return true; };
  const IDS = { egitim: ['okul', 10], saglik: ['saglikOcagi', 8], hastane: ['hastane', 14], guvenlik: ['polis', 12], yangin: ['itfaiye', 12], mutluluk: ['cami', 9], ekonomi: ['banka', 8], tamir: ['tamirci', 10], yakit: ['benzinci', 12] };
  const TUR = ['heykel', 'anit', 'saat', 'muze', 'lokanta', 'sinema', 'konser', 'lunapark', 'buyukAnit', 'avm', 'otogar'];
  const turKar = (id) => { const say = new Map(); let g = 0; for (const b of w.buildings.values()) { const t = b.service && F[b.service].turizm; if (t) { const k = (say.get(b.service) ?? 0) + 1; say.set(b.service, k); g += t / k; } }
    const c = (n) => 1 + Math.min(.48, .06 * Math.max(0, n - 1)), ot = 1 + .25 * [...oteller(w).values()].filter((x) => x === 'dolu').length; const once = g * c(say.size), k = (say.get(id) ?? 0) + 1, son = (g + F[id].turizm / k) * c(say.size + (k === 1 ? 1 : 0)); return (son - once) * .4 * ot; };
  const yen = () => 1 + .7 * Math.min(1, Math.max(0, (w.population - 400) / 2600)) * w.ekoGuc;
  ac('hz'); boya('ev', 22); boya('dk', 11); boya('fb', 9);
  if (K.pesin) for (const id of ['sukulesi', 'ruzgar', 'okul', 'saglikOcagi', 'polis', 'itfaiye', 'park']) koy(id);
  const esik = {}; let enAz = 1e9, once = w.money; const ozet = [];
  for (let t = 1; t <= AYLAR * 3600; t++) { w.step(); if (w.money < enAz) enAz = w.money;
    for (const e of [100, 250, 500, 1000, 1500, 2000, 3000]) if (!esik[e] && w.population >= e) esik[e] = +ayNo();
    if (t % 1800 === 0) { const b = w.budgetPerDay(); ozet.push({ a: t / 3600, n: w.population, is: w.jobs, p: Math.round(w.money), net: Math.round(net()), ref: w.refah.deger, tur: Math.round(b.turizm), gelir: Math.round(b.gelir), h: +w.ekoHava.toFixed(1), g: +w.ekoGuc.toFixed(2), tr: +w.traffic.score.toFixed(2), d: [w.demand.r, w.demand.c, w.demand.i].map((x) => +x.toFixed(1)).join('/') }); }
    if (t % 300) continue;
    // 1) bölge: isteği olan ve boş yeri az kalan tür
    const bos = [0, 0, 0, 0]; w.zones.forEach((z, k) => { if (z && !w.buildings.has(k)) bos[z]++; });
    // derli toplu: büyüyebilecek (ihtiyacı tamam) bina varken yeni yer açma
    const hazir = [0, 0, 0, 0]; if (!K.yayil) for (const b of w.buildings.values()) if (!b.service && b.level < 3 && !w.missingNeed(b)) hazir[b.zone]++;
    const uy = (z, d) => K.yayil ? bos[z] < 8 && d > 0 : bos[z] < 3 && d > (K.dikey ? .35 : .1) && hazir[z] < (K.dikey ? 6 : 4);
    if (K.evCok ? bos[1] < 8 && acilan.ev < 8 : uy(1, w.demand.r)) boya('ev', 11); if (!K.evCok || w.population > 500) { if (uy(2, w.demand.c)) boya('dk', 6); if (uy(3, w.demand.i)) boya('fb', 5); }
    const n0 = net(), g0 = gider(), yedek = K.yedekYok ? 0 : Math.max(400, g0 * .5), olur = (id, m = 1) => w.money - F[id].fiyat >= yedek * m && (K.yedekYok || n0 - F[id].bakim * yen() >= -Math.max(0, w.money - F[id].fiyat) / 10);
    // 2) su ve elektrik
    for (const [k, l] of [['su', ['aritma', 'sukulesi', 'yagmurdeposu']], ['elektrik', ['gunes', 'ruzgar']]]) { const s = w.supply[k]; if (s.uretim < s.tuketim * 1.1 && w.population > 15 && (!K.ciplak || K.su)) for (const id of l) if (w.isUnlocked('hizmet', id) && !(id === 'sukulesi' && w.serviceCount(id) >= 3) && (w.money - F[id].fiyat > 100) && (F[id].fiyat < 1000 || s.tuketim > 1500) && koy(id)) break; }
    let biriktir = false; const turAdim = () => {
    // 4) turizm: kendini en hızlı ödeyen
    if (!K.turYok && !(biriktir && !K.turErken && !K.turOnce) && w.traffic.connected && (K.turErken || w.population > 250)) { let en = null, eg = K.turErken ? 60 : 36; for (const id of TUR) { if (!w.isUnlocked('hizmet', id)) continue; const kar = turKar(id) - F[id].bakim * yen(); if (kar <= 0) continue; const ge = F[id].fiyat / kar; if (ge < eg) { eg = ge; en = id; } }
      const dolu = [...oteller(w).values()].filter((x) => x === 'dolu').length, yer = TUR.slice(0, 4).filter((x) => w.serviceCount(x)).length; if (w.isUnlocked('hizmet', 'otel') && w.serviceCount('otel') < Math.min(3, yer)) { const tg = turizm(w).gelir / (1 + .25 * dolu), kar = Math.min(tg * .25, 150) - 40 * yen(); if (kar > 0 && 1500 / kar < eg) { eg = 1500 / kar; en = 'otel'; } }
      if (en && w.money - F[en].fiyat >= yedek * (K.turErken || K.turOnce ? .5 : 1.5)) koy(en); }
    }; if (K.turOnce) turAdim();
    // iş açığı: ev isteği düşükken bakımı az, çalışanı çok yapı
    if (K.isci && w.population > 100 && w.demand.r < .25) { const L = K.isci === 2 ? ['pazar'] : ['pazar', 'banka', 'otel', 'trenGari', 'kargo', 'otogar', 'avm', 'havalimani']; const EN = K.isci === 2 ? 999 : { pazar: 2, otel: 3, avm: 1, havalimani: 1, trenGari: 1 };
      for (const id of L) { if (!w.isUnlocked('hizmet', id) || w.serviceCount(id) >= (EN[id] ?? (K.isci === 2 ? 999 : 1))) continue; if (olur(id)) koy(id, id === 'pazar' ? (i, j) => { let n = 0; for (const b of w.buildings.values()) if (b.zone === 1 && !b.service && Math.hypot(b.i - i, b.j - j) < 7) n++; return n; } : null); break; } }
    // 3) en çok binanın beklediği ihtiyaç
    const say = {}; for (const b of w.buildings.values()) { const m = !b.service && w.missingNeed(b); if (m) (say[m] ??= []).push(b); }
    if (!K.ciplak) for (const [m, l] of Object.entries(say).sort((a, b) => b[1].length - a[1].length)) { if (l.length < (w.population < 300 ? 6 : 10)) continue; let id = null, R = 9;
      if (IDS[m]) [id, R] = IDS[m]; else if (m === 'gida') { const g = w.gida; const n = (x) => w.serviceCount(x); id = n('tarla') * 400 < w.population * 1.05 ? 'tarla' : !n('firin') ? 'firin' : 'market'; if (id !== 'market') R = 0; } else if (m === 'hammadde' || m === 'mal') { id = 'tasocagi'; R = 0; } else if (m === 'paket') { id = 'kargo'; R = 14; }
            if (!id || !w.isUnlocked('hizmet', id)) continue; if (n0 - F[id].bakim * yen() < -Math.max(0, w.money - F[id].fiyat) / 10 && !K.yedekYok) continue; if (w.money - F[id].fiyat < yedek * (K.yedekYok ? 0 : 1)) { biriktir = true; break; }
      if (koy(id, R ? (i, j) => l.filter((b) => Math.hypot(b.i - i, b.j - j) < R * .75).length - Math.hypot(i - (K.genis ? 48 : 47), j - Y0) * .001 : null, R ? 5 : -1e8)) break; }
    if (!K.turOnce) turAdim();
    // 5) belediye, görev süsü, trafik
    if (!K.ciplak && w.population > 400 && !w.serviceCount('belediye') && olur('belediye') && !biriktir) koy('belediye');
    if (w.serviceCount('park') && w.decorCount < 12 && w.money > 1500) w.placeDecor(alan.filter(([i, j]) => w.canDecor(i, j, 'cicek')).slice(-12), 'cicek');
    if (w.population > 150 && w.serviceCount('park') < 4 && w.money > 1500) koy('park');
    if (w.traffic.score < .7 && w.money > yedek + 2500 && t % 1800 === 0) { const c = row(0, Y0, 96).filter(([i, j]) => w.roads[w.idx(i, j)] === 1); if (c.length) { w.placeRoads(c, 2); kur.push(`${ayNo()}:cadde@${w.population}`); } else for (let c2 = 0; c2 <= 6; c2++) { const v = col(K.genis ? X0 + c2 * 12 : X0 + 14 + 17 + c2 * 7 - 21, 0, 96).filter(([i, j]) => w.roads[w.idx(i, j)] === 1); if (v.length) { w.placeRoads(v, 2); break; } } }
  }
  const S = {}; for (const b of w.buildings.values()) if (b.service) S[b.service] = (S[b.service] ?? 0) + 1; const lv = [1, 2, 3].map((z) => [1, 2, 3].map((l) => [...w.buildings.values()].filter((b) => !b.service && b.zone === z && b.level === l).length).join('/'));
  const D = {}; for (const g of w.butce.gecmis) for (const [k, v] of Object.entries(g.k)) D[k] = Math.round((D[k] ?? 0) + v);
  log(`${P} tohum ${SEED} görev ${w.missions.index} kasa en az ${Math.round(enAz)} destek ${w.destekSayi} kredi ${!!w.kredi} eşik ${JSON.stringify(esik)}`); log(`seviye ev ${lv[0]} dük ${lv[1]} fab ${lv[2]} yapı ${JSON.stringify(S)}`);
  for (const o of ozet) log(JSON.stringify(o)); log(kur.join(' ')); log('defter ' + JSON.stringify(D)); log('refah ' + w.refah.parcalar.map((p) => p.id + p.puan).join(' ')); const sy = {}; for (const b of w.buildings.values()) { const m = !b.service && w.missingNeed(b); if (m) sy[m] = (sy[m] ?? 0) + 1; } log('bekleyen ' + JSON.stringify(sy));
}
await server.close();
