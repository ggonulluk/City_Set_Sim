import { BILGI_DIGER as D, type BilgiBirim, type BilgiBolum } from '../data/bilgi';
import type { Eylem } from '../data/eylem';
import { EKONOMI, kilitNufus } from '../data/ekonomi';
import { GISE, GISE_METIN } from '../data/gise';
import { KORDON } from '../data/kordon';
import { T } from '../data/metinler';
import { OTOBUS } from '../data/otobus';
import { PIST, RAYLAR, TELEFERIK, VAPUR, type RayTuru } from '../data/raylar';
import { SUS_GRUPLARI, SUS_SIRASI, SUSLAR, citMi, susVar, type SusId } from '../data/suslar';
import { YAYA_UST } from '../data/yayaUst';
import { BISIKLET, YOLLAR, YURUME } from '../data/yollar';
import { gorunum, net } from './bilgi';
import type { World } from './world';

/** Yol, ray ve peyzaj ögesi: fiyatı sabit, para getirmez; yalnızca yolun bakımı vardır. */
export interface DigerBilgi {
  id: string; grup: string; ikon: string; ad: string; ipucu: string; eylem: Eylem;
  /** Serbest oyunda null. `taban`: birim fiyatın üstüne bir kez ödenen (istasyonlar). */
  fiyat: number | null; taban: number; birim: BilgiBirim;
  /** Kare başına aylık gider (yenileme payı dahil); serbestte null. */
  bakim: number | null;
  adet: number | null; adetBirim: BilgiBirim;
  kilit: number | null;
  ek: [string, string][]; etki: string[];
  /** Çevresine verdiği puan (süsler): hangi kapsam, kaç kare. */
  sus?: SusId;
}

const say = (a: ArrayLike<number>, f: (x: number, k: number) => boolean) => { let n = 0; for (let k = 0; k < a.length; k++) if (f(a[k], k)) n++; return n; };

/** Bütün yolların ve bir kare yolun aylık gideri: bütçeye "yol sayısı böyle olsaydı" diye sorulur. */
export function yolGideri(w: World): { kare: number; toplam: number; adet: number } {
  if (w.mode === 'serbest') return { kare: 0, toplam: 0, adet: 0 };
  const b = w.budgetPerDay(), adet = Math.round(b.yol / EKONOMI.yolBakim), n0 = b.gelir - b.gider;
  const farkli = (n: number) => { const g = gorunum(w, w.buildings); Object.defineProperty(g, 'roadCount', { value: n, writable: true }); return net(g); };
  return { kare: (n0 - farkli(adet + 100)) / 100, toplam: farkli(0) - n0, adet };
}

function yollar(w: World): DigerBilgi[] {
  const Y = EKONOMI.yol, bak = yolGideri(w).kare, l: DigerBilgi[] = [], yeni = w.cag !== '1900' && w.cag !== '1950';
  const ekle = (r: number, o: Partial<DigerBilgi>) => l.push({
    id: `yol${r}`, grup: D.grup.ek, ikon: '🛣️', ad: T.yolTurleri[r], ipucu: T.yolIpucu[r], eylem: { arac: 'yol', yol: r }, fiyat: Y[r] ?? 0, taban: 0, birim: 'kare', bakim: 0,
    adet: null, adetBirim: 'kare', kilit: w.isUnlocked('yol', r) ? null : kilitNufus('yol', r), ek: [], etki: [], ...o });
  const hiz = (t: number) => (t === 1 ? [] : [D.hiz(YOLLAR[t].hiz / YOLLAR[1].hiz), D.kap(YOLLAR[t].kapasite / YOLLAR[1].kapasite)]);
  const kopru = (r: number): [string, string] => [D.su, D.suDeger(Y[r] * EKONOMI.kopruCarpani)];
  const duz = (r: number) => say(w.roads, (x, k) => x === r && !w.tunnels[k] && !w.viaduct[k]);
  const yol = { grup: D.grup.yol, bakim: bak };
  for (const r of [1, 2, 3, 8]) ekle(r, { ...yol, adet: duz(r), etki: hiz(r), ek: [...(r === 2 || r === 3 ? [[D.genislet, D.suSade(Y[r] - Y[1])] as [string, string]] : []), kopru(r)] });
  if (KORDON.sahil.acik) ekle(13, { ...yol, ikon: '🌊', etki: hiz(2), ek: [kopru(13)] });
  ekle(5, { ...yol, ikon: '⛰️', adet: say(w.tunnels, (x) => !!x), etki: hiz(2) });
  ekle(6, { ...yol, ikon: '🌉', adet: say(w.viaduct, (x) => !!x), etki: hiz(2) });
  l.push({ id: 'patika', grup: D.grup.yol, ikon: '🚶', ad: T.araclar.patika, ipucu: T.ipucu.patika, eylem: { arac: 'patika' }, fiyat: EKONOMI.patika, taban: 0, birim: 'kare', bakim: 0,
    adet: say(w.paths, (x) => !!x), adetBirim: 'kare', kilit: null, ek: [[D.su, D.suSade(EKONOMI.patika * EKONOMI.kopruCarpani)]], etki: [D.patika(YURUME.patikaYakin, YURUME.patikaPay)] });
  ekle(7, { grup: D.grup.yol, ikon: '🚲', adet: say(w.bikes, (x) => !!x), etki: [D.bisiklet(BISIKLET.yakin, BISIKLET.pay)] });
  const tane = { birim: 'tane', adetBirim: 'tane' } as const;
  ekle(11, { ...tane, ikon: '🚏', adet: w.otobusDuraklari().length, etki: [D.binen(OTOBUS.yakin, OTOBUS.pay)] });
  ekle(4, { ...tane, ikon: '🚸', ad: SUSLAR.gecit.ad, ipucu: SUSLAR.gecit.ipucu, fiyat: SUSLAR.gecit.fiyat, adet: say(w.crossings, (x) => !!x) });
  if (YAYA_UST.acik && YAYA_UST.caglar.includes(w.cag)) ekle(12, { ...tane, ikon: '🚶', adet: say(w.yayaUst, (x) => !!x), ek: yeni ? [[D.asansor, D.suSade(EKONOMI.asansor)]] : [] });
  ekle(9, { ...tane, ikon: '🎫', ad: GISE_METIN.ad, adet: say(w.gise, (x) => !!x), etki: [w.mode === 'serbest' ? '' : w.events.yas === 'kucuk' ? D.giseSoz : D.gise(GISE.ucret[w.giseKademe])].filter(Boolean) });
  ekle(10, { ikon: '⬆️', fiyat: 0, adet: say(w.tekYon, (x) => !!x) });
  for (const [r, ikon] of [[0, '⚠️'], [1, '🚦'], ...(yeni ? [[5, '📷']] : []), [2, '⭕'], [4, '↗️'], [3, '🌉']] as [number, string][]) l.push({
    id: `kavsak${r}`, grup: D.grup.kavsak, ikon, ad: T.kavsakTurleri[r], ipucu: T.kavsakIpucu[r], eylem: { arac: 'kavsak', kavsak: r }, fiyat: EKONOMI.kavsak[r], taban: 0, birim: 'tane', bakim: 0,
    adet: r ? say(w.junctions, (x) => x === r) : null, adetBirim: 'tane', kilit: w.isUnlocked('kavsak', r) ? null : kilitNufus('kavsak', r), ek: [], etki: [] });
  return l;
}

function raylar(w: World): DigerBilgi[] {
  const l: DigerBilgi[] = [];
  const ekle = (r: number, o: Partial<DigerBilgi>) => l.push({
    id: `ray${r}`, grup: D.grup.ray, ikon: T.rayIkon[r], ad: T.rayModlari[r], ipucu: T.rayIpucu[r], eylem: { arac: 'ray', ray: r }, fiyat: 0, taban: 0, birim: 'kare', bakim: 0,
    adet: null, adetBirim: 'hat', kilit: r === 4 || w.isUnlocked('ray', r) ? null : kilitNufus('ray', r), ek: [], etki: [], ...o });
  for (const r of [1, 2, 3] as RayTuru[]) ekle(r, { fiyat: RAYLAR[r].fiyat, adetBirim: 'kare', adet: r === 3 ? say(w.metro, (x) => !!x) : say(w.rails, (x) => x === r),
    ek: [[D.durak, D.suSade(RAYLAR[r].istasyon)], ...(r === 1 ? [[D.su, D.suSade(RAYLAR[1].fiyat * EKONOMI.kopruCarpani)] as [string, string]] : [])], etki: [D.binen(RAYLAR[r].yakin, RAYLAR[r].pay)] });
  ekle(4, { birim: 'tane', adetBirim: 'tane', fiyat: RAYLAR[2].istasyon, adet: say(w.stops, (x) => !!x) + say(w.metroStops, (x) => !!x), ek: [[D.durakAra, [2, 1, 3].map((r) => RAYLAR[r as RayTuru].istasyon).join(', ')]] });
  ekle(TELEFERIK.mod, { fiyat: TELEFERIK.fiyat, taban: 2 * TELEFERIK.istasyon, adet: w.cables.length, ek: [[D.istasyon, D.suSade(2 * TELEFERIK.istasyon)]] });
  ekle(VAPUR.mod, { fiyat: VAPUR.fiyat, taban: 2 * VAPUR.iskele, adet: w.vapurlar.length, ek: [[D.iskele, D.suSade(2 * VAPUR.iskele)]], etki: [D.binen(VAPUR.yakin, VAPUR.pay)] });
  ekle(PIST.mod, { fiyat: PIST.fiyat, adet: w.pistes.length, etki: [D.pist] });
  return l;
}

function peyzaj(w: World): DigerBilgi[] {
  const l: DigerBilgi[] = [];
  const adet = (id: SusId): number | null => {
    const s = SUSLAR[id], no = SUS_SIRASI.indexOf(id) + 1;
    if (id === 'kordonSade') return null; // aynı taş: kordonla birlikte sayılır
    return s.katman === 'zemin' ? say(w.ground, (x) => x === no) : s.katman === 'kaldirim' ? say(w.lamps, (x) => !!x) : s.katman === 'set' ? say(w.setler, (x) => !!x) : w.susSay(id);
  };
  for (const g of SUS_GRUPLARI) for (const id of g.idler) {
    if (!susVar(id, w.map, w.events.yas, w.cag)) continue;
    const s = SUSLAR[id], kare = s.alan || id === 'cali' || citMi(id), kordon = id === 'kordon' || id === 'kordonSade';
    l.push({ id: `sus-${id}`, sus: id, grup: g.ad, ikon: s.ikon, ad: s.ad, ipucu: s.ipucu, eylem: { arac: 'sus', sus: id }, fiyat: s.fiyat, taban: 0, birim: kare ? 'kare' : 'tane', bakim: 0,
      adet: adet(id), adetBirim: kare || s.obek ? 'kare' : 'tane', kilit: null, ek: kordon ? [[D.kordon, D.kendi]] : [], etki: id === 'toplanma' ? [D.hazirlik] : [] });
  }
  for (const [firca, fiyat] of [['yukselt', EKONOMI.arazi.kose], ['orman', EKONOMI.arazi.agac]] as const) l.push({
    id: `arazi-${firca}`, grup: D.grup.arazi, ikon: T.atolye.ikon[firca], ad: T.atolye.firca[firca], ipucu: T.atolye.ipucu[firca], eylem: { arac: 'arazi', firca }, fiyat, taban: 0,
    birim: firca === 'orman' ? 'kare' : 'kose', bakim: 0, adet: null, adetBirim: 'kare', kilit: null, ek: [], etki: [] });
  return l;
}

/** SORULAR 319, 3. adım. Saf: şehri değiştirmez. */
export function digerBilgileri(w: World, bolum: Exclude<BilgiBolum, 'yapi'>): DigerBilgi[] {
  const l = bolum === 'yol' ? yollar(w) : bolum === 'ray' ? raylar(w) : peyzaj(w);
  return w.mode === 'serbest' ? l.map((x) => ({ ...x, fiyat: null, bakim: null, ek: [] })) : l;
}
