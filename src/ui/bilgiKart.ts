import { BILGI, BILGI_BOLUM, BILGI_BOLUMLER, BILGI_DIGER as D, BILGI_KART as K, BILGI_SIRALAR, type BilgiBolum, type BilgiSira } from '../data/bilgi';
import { BINALAR } from '../data/binalar';
import { HIZMET_FIYAT } from '../data/ekonomi';
import { BINA_KART } from '../data/binaKart';
import type { CeteleTur } from '../data/cetele';
import { HIZMETLER, IHTIYAC_BILGI, KAPSAMLAR, KAPSAM_BILGI, KAYNAKLAR, KAYNAK_BILGI, type HizmetId, type Ihtiyac } from '../data/hizmetler';
import { HIZMET_GRUPLARI } from '../data/menu';
import { T } from '../data/metinler';
import { SUSLAR } from '../data/suslar';
import type { OgeBilgi } from '../sim/bilgi';
import type { DigerBilgi } from '../sim/bilgiDiger';

/** Kartın verisi (main hazırlar). `sozlu`: 5-8 yaş, sayı yerine söz. */
export interface BilgiVeri { ogeler: OgeBilgi[]; sozlu: boolean; indirim: number; ister: Record<1 | 2 | 3, Ihtiyac[][]> }
type Ad = (t: CeteleTur) => { ikon: string; ad: string };

const f = (n: number) => Math.round(n).toLocaleString('tr-TR');
const isaret = (n: number) => (Math.round(n) > 0 ? '+' : Math.round(n) < 0 ? '−' : '') + f(Math.abs(n));
const renk = (n: number) => (Math.round(n) > 0 ? 'ar' : Math.round(n) < 0 ? 'ek' : '');
const bolgeNo = (t: CeteleTur) => (t === 'z1' ? 1 : t === 'z2' ? 2 : t === 'z3' ? 3 : 0) as 0 | 1 | 2 | 3;
/** Aylık etki: sayı ya da küçüklerde söz. */
const deger = (n: number | null, sozlu: boolean) => (n === null ? `<b>${K.yere}</b>` : sozlu ? `<b class="${renk(n)}">${renk(n) === 'ar' ? K.para : renk(n) === 'ek' ? K.bakimli : K.denk}</b>` : `<b class="${renk(n)}">${isaret(n)}</b>`);
const fiyatYazi = (n: number) => (n ? `${f(n)} 🪙` : K.bedava);

const turistlik = (id: HizmetId) => !!HIZMET_FIYAT[id].turizm || !!HIZMETLER[id].turistik || id === 'otel';
/** Listede adın altındaki küçük simgeler. */
function simgeler(t: CeteleTur): string {
  const z = bolgeNo(t);
  if (z) return z === 1 ? '👪 🛍️' : z === 2 ? '👷 🛍️' : '👷 📦';
  const h = HIZMETLER[t as HizmetId];
  return [...new Set([...KAPSAMLAR.filter((k) => h.kapsam[k]).map((k) => KAPSAM_BILGI[k].ikon), ...KAYNAKLAR.filter((k) => h.uretim?.[k]).map((k) => KAYNAK_BILGI[k].ikon),
    ...Object.keys(h.zincir ?? {}).map((k) => K.zincir[k as keyof typeof K.zincir].split(' ')[0]), ...(turistlik(t as HizmetId) ? ['📷'] : [])])].join(' ');
}

/** 🔎 ve 📖 sekmeleri; kart kapalı ayardaysa boş. */
export const bilgiSekme = (acik: 0 | 1): string => (BILGI.acik ? `<div class="esekme bsekme">${K.sekme.map((s, k) => `<button data-bsekme="${k}" class="${k === acik ? 'active' : ''}" aria-pressed="${k === acik}">${s}</button>`).join('')}</div>` : '');

/** Yapılar, yollar, raylar, peyzaj. */
const bolumler = (acik: BilgiBolum): string => (BILGI_BOLUM.diger ? `<div class="bsira bbolum">${BILGI_BOLUMLER.map((b) => `<button data-bbolum="${b}" class="${b === acik ? 'active' : ''}" aria-pressed="${b === acik}">${D.bolum[b]}</button>`).join('')}</div>` : '');

export function bilgiListe(v: BilgiVeri, ad: Ad, sira: BilgiSira): string {
  const parali = v.ogeler.some((o) => o.fiyat !== null);
  const satir = (o: OgeBilgi) => {
    const a = ad(o.tur);
    return `<button class="bsatir" data-bt="${o.tur}"><span class="bi">${o.kilit ? '🔒' : a.ikon}</span><span class="ba">${a.ad}<small>${simgeler(o.tur)}</small></span>`
      + (parali ? `<span class="bf">${fiyatYazi(o.fiyat!)}</span><span class="bd">${o.not === 'tek' ? '✓' : deger(o.birDaha, v.sozlu)}</span>` : '') + '</button>';
  };
  let govde: string;
  if (sira === 'tur' || !parali) {
    const m = new Map(v.ogeler.map((o) => [o.tur, o])), grup = (b: string, l: CeteleTur[]) => { const x = l.flatMap((t) => m.get(t) ?? []); return x.length ? `<h5>${b}</h5>${x.map(satir).join('')}` : ''; };
    govde = grup(K.bolge, ['z1', 'z2', 'z3']) + HIZMET_GRUPLARI.map((g) => grup(g.ad, g.idler)).join('');
  } else {
    // Sayısı olmayanlar (yere bağlı, tek) kazanca göre dizilince en alta iner
    const s = [...v.ogeler].sort((a, b) => (sira === 'ucuz' ? a.fiyat! - b.fiyat! : (b.birDaha ?? -1e9) - (a.birDaha ?? -1e9)));
    govde = s.map(satir).join('');
  }
  return `<h4>${parali ? K.baslik : K.baslikParasiz}</h4>${bilgiSekme(1)}${bolumler('yapi')}`
    + (parali ? `<div class="bsira">${BILGI_SIRALAR.map((s) => `<button data-bsira="${s}" class="${s === sira ? 'active' : ''}" aria-pressed="${s === sira}">${K.sira[s]}</button>`).join('')}</div><p class="bnot">💡 ${K.ipucu}</p><div class="bkol"><span>${K.kolon.ad}</span><span>${K.kolon.fiyat}</span><span>${K.kolon.ay}</span></div>` : '')
    + `<div class="bliste">${govde}</div>`;
}

export function bilgiAyrinti(v: BilgiVeri, ad: Ad, t: CeteleTur): string {
  const o = v.ogeler.find((x) => x.tur === t);
  if (!o) return '';
  const a = ad(t), z = bolgeNo(t), h = z ? null : HIZMETLER[t as HizmetId], satir = (x: string, y: string) => `<div class="fsatir"><span>${x}</span>${y}</div>`, liste = (l: string[]) => `<ul>${l.map((x) => `<li>${x}</li>`).join('')}</ul>`;
  const ay = (n: number | null) => (n === null || v.sozlu ? deger(n, v.sozlu) : `<b class="${renk(n)}">${K.ayda(isaret(n))}</b>`);
  let s = `<button class="bgeri" data-bgeri>${K.geri}</button><h4>${a.ikon} ${a.ad} <small>${K.sende(o.adet)}</small></h4>`;
  if (o.fiyat !== null && o.bakim !== null) {
    s += `<div class="bkutu"><div><small>${K.fiyat}</small><b>${fiyatYazi(o.fiyat)}</b></div><div><small>${K.bakim}</small><b>${o.bakim ? `${f(o.bakim)} 🪙` : K.yok}</b></div></div><h5>${K.simdi}</h5>`;
    if (o.simdi !== null) s += satir(K.sehirdeki(o.adet), ay(o.simdi));
    if (z && o.boylar) s += o.boylar.map((n, k) => satir(K.boy(BINA_KART.ad[z][k]), ay(n))).join('');
    else if (o.not !== 'tek') s += satir(o.adet ? K.birDaha : K.ilk, ay(o.birDaha));
    if (!v.sozlu && o.birDaha !== null && o.birDaha >= 1 && o.fiyat) s += satir(K.odeme, `<b>${K.odemeAy(Math.ceil(o.fiyat / o.birDaha))}</b>`);
    if (o.not) s += `<p class="bnot">${K.not[o.not]}</p>`;
    const genel = [...(o.turizm && !v.sozlu ? [satir(K.turizm, `<b>${K.ayda(f(o.turizm))}</b>`)] : []), ...(o.turizm ? [satir(K.sart, `<b>${K.sartYol}</b>`)] : []), ...(o.yenileme >= 1 && !v.sozlu ? [satir(K.yenileme, `<b>${K.ayda(isaret(-o.yenileme))}</b>`)] : []), ...(v.indirim >= 0.01 && o.bakim && !v.sozlu ? [satir(K.indirim, `<b>${K.indirimYuzde(Math.round(v.indirim * 100))}</b>`)] : [])];
    if (genel.length) s += `<h5>${K.genel}</h5>${genel.join('')}`;
  }
  s += `<h5>${K.etki}</h5>`;
  if (z) {
    const say = BINALAR[z].map((b) => b.kapasite).join(', ');
    s += liste([z === 1 ? K.oturan(say) : K.is(say), ...K.bolgeEtki[z]]);
    s += `<h5>${K.ister}</h5>${liste(v.ister[z].map((l, k) => K.seviye(k + 2) + l.map((x) => `${IHTIYAC_BILGI[x].ikon} ${IHTIYAC_BILGI[x].ad.toLocaleLowerCase('tr-TR')}`).join(', ')))}`;
  } else if (h) {
    s += liste([
      ...KAPSAMLAR.filter((k) => h.kapsam[k] && !(k === 'saglik' && h.kapsam.hastane)).map((k) => `${KAPSAM_BILGI[k].ikon} ${K.kapsam[k]}${K.kare(h.kapsam[k]![0])}`),
      ...KAYNAKLAR.filter((k) => h.uretim?.[k]).map((k) => `${KAYNAK_BILGI[k].ikon} ${KAYNAK_BILGI[k].ad}: ${K.uretim(h.uretim![k]!)}`),
      ...Object.keys(h.zincir ?? {}).map((k) => K.zincir[k as keyof typeof K.zincir]),
      ...(turistlik(t as HizmetId) ? [K.turist] : []), ...((h.ziyaret ?? 0) >= BILGI.ziyaret ? [K.trafik] : []), ...(h.gurultu ? [K.gurultu] : []), K.is(f(h.calisan)),
    ]) + `<p class="bipucu">${h.ipucu}</p>`;
  }
  return s + (o.not === 'tek' ? '' : o.kilit ? `<div class="bkilit">${K.kilit(o.kilit)}</div>` : `<button class="bkur" data-bkur="${t}">${K.kur}</button>`);
}

const satir2 = (x: string, y: string) => `<div class="fsatir"><span>${x}</span>${y}</div>`;
/** Kare başına bakım küçük sayıdır: iki basamağa kadar küsurat. */
const kus = (n: number) => n.toLocaleString('tr-TR', { maximumFractionDigits: 2 });
const digerFiyat = (o: DigerBilgi) => (!o.fiyat && !o.taban ? K.bedava : o.taban ? `${f(o.taban)}+ 🪙` : `${f(o.fiyat!)} 🪙`);
const susEtki = (o: DigerBilgi): string[] => (o.sus ? KAPSAMLAR.filter((k) => SUSLAR[o.sus!].kapsam[k]).map((k) => `${KAPSAM_BILGI[k].ikon} ${K.kapsam[k]}${K.kare(SUSLAR[o.sus!].kapsam[k]![0])}`) : []);

/** SORULAR 319, 3. adım: yolların, rayların ya da peyzajın listesi. */
export function digerListe(l: DigerBilgi[], bolum: Exclude<BilgiBolum, 'yapi'>, sozlu: boolean): string {
  const parali = l.some((o) => o.fiyat !== null), gruplar = [...new Set(l.map((o) => o.grup))];
  const satir = (o: DigerBilgi) => `<button class="bsatir" data-bd="${o.id}"><span class="bi">${o.kilit ? '🔒' : o.ikon}</span><span class="ba">${o.ad}${o.fiyat || o.taban ? `<small class="bb">${D.basina[o.taban ? 'hat' : o.birim]}</small>` : ''}</span>`
    + (parali ? `<span class="bf">${digerFiyat(o)}</span><span class="bd">${o.bakim ? `<b class="ek">${sozlu ? K.bakimli : `−${kus(o.bakim)}`}</b>` : K.yok}</span>` : '') + '</button>';
  return `<h4>${parali ? K.baslik : K.baslikParasiz}</h4>${bilgiSekme(1)}${bolumler(bolum)}`
    + (parali ? `<p class="bnot">💡 ${D.ipucu[bolum]}</p><div class="bkol"><span>${D.kolon.ad}</span><span>${D.kolon.fiyat}</span><span>${D.kolon.bakim}</span></div>` : '')
    + `<div class="bliste">${gruplar.map((g) => `<h5>${g}</h5>${l.filter((o) => o.grup === g).map(satir).join('')}`).join('')}</div>`;
}

export function digerAyrinti(o: DigerBilgi, sozlu: boolean, yol: { toplam: number; adet: number }): string {
  let s = `<button class="bgeri" data-bgeri>${K.geri}</button><h4>${o.ikon} ${o.ad} <small>${o.adet === null ? '' : D.sende(o.adet, o.adetBirim)}</small></h4>`;
  if (o.fiyat !== null) {
    const b = o.fiyat || o.bakim ? ` (${D.basina[o.birim]})` : '';
    s += `<div class="bkutu"><div><small>${K.fiyat}${b}</small><b>${o.fiyat ? `${f(o.fiyat)} 🪙` : K.bedava}</b></div><div><small>${K.bakim}${o.bakim ? b : ''}</small><b>${!o.bakim ? K.yok : sozlu ? K.bakimli : `${kus(o.bakim)} 🪙`}</b></div></div>`;
    s += o.ek.map(([a, b]) => satir2(a, `<b>${b}</b>`)).join('');
    if (o.bakim && yol.adet && !sozlu) s += `<h5>${K.simdi}</h5>${satir2(`${D.butunYollar} (${f(yol.adet)} ${D.birim.kare})`, `<b class="ek">${K.ayda(isaret(-yol.toplam))}</b>`)}`;
  }
  const etki = [...susEtki(o), ...o.etki];
  if (etki.length) s += `<h5>${K.etki}</h5><ul>${etki.map((x) => `<li>${x}</li>`).join('')}</ul>`;
  return s + `<p class="bipucu">${o.ipucu}</p>` + (o.kilit ? `<div class="bkilit">${K.kilit(o.kilit)}</div>` : `<button class="bkur" data-bkurd="${o.id}">${K.kur}</button>`);
}

export const kapatDugme = `<button class="x" aria-label="${T.secim.kapat}">✖</button>`;
