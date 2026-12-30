import { CEKIM, CEKIM_KART, type CekimNeden } from '../data/cekim';
import type { KrediTeklif } from '../sim/ekonomiUsta';
import type { Tesvik } from '../sim/ekonomiUsta';
import { TESVIK, type TesvikOgut, type TesvikSektor, type DestekOgut, type YardimDuzey, BIRIKIM, type BirikimOgut, EKONOMI_USTA, EKONOMI_USTA_KART as K, EKONOMI_USTA_METIN as M, type TicaretMal, type TicaretOgut, type EkoDurum, type EkoOgut, type HibeKosul } from '../data/ekonomiUsta';

export type EkoSekme = 'durum' | 'ticaret' | 'birikim' | 'destek';
export interface TesvikSecim { s: TesvikSektor; a: number }
export interface TesvikGorunum {
  simdi: (Tesvik & { kalan: number; yer: string }) | null;
  son: (Tesvik & { yer: string; ogut: TesvikOgut }) | null;
  /** Tür başına seçilebilen yerler; adlar oyuncunun yazdığı bölge adı olabilir. */
  secenek: Record<TesvikSektor, { no: number; ad: string; aylik: number; bos: number }[]>;
}
export interface DestekGorunum {
  tesvik?: TesvikGorunum;
  issiz: number; yardim: YardimDuzey; tutar: number; donus: number; ogut: DestekOgut;
  teklif: { ikon: string; ad: string; fiyat: number; pay: number; bakim: number; ay: number; kabul: boolean } | null;
}
/** Kredi seçimi: tutarın ve vadenin sırası. */
export interface KrediSecim { t: number; v: number }
export interface BirikimGorunum {
  tutar: number; faiz: number; ogut: BirikimOgut; teklif: KrediTeklif[][];
  kredi: { ikon: string; ad: string; ay: number; taksit: number; oran?: number; kalan: number; ana: number; yeter: boolean } | null;
}
export interface AlimGorunum { eksik: number; al: boolean; tutar: number; uret?: { kur: number; ay: number } }
export interface TicaretGorunum {
  /** Son 12 ayın dünya fiyatı. */
  fiyat: number[];
  dis: number; stok: number; vergi: number; bekle: boolean; ogut: TicaretOgut;
  tasima: 'yol' | 'tren' | 'gemi' | null;
  alim: Record<TicaretMal, AlimGorunum>;
}
export interface EkonomiGorunum {
  ticaret?: TicaretGorunum;
  birikim?: BirikimGorunum;
  destek?: DestekGorunum;
  basit: boolean;
  durum: EkoDurum; ogut: EkoOgut;
  /** Son aylar (en çok 12), −1..1. */
  seri: number[];
  /** Geçiş yılı 0..1. */
  guc: number;
  /** Aylık gelirin parçaları. */
  vergi: number; devlet: number; oteki: number;
  yedekAy: number;
  /** Başarı hibesi: iyi geçen ay sayısı ve bugünkü koşullar. */
  /** SORULAR 289: insanların taşınma isteği ve nedenleri. */
  cekim?: Record<CekimNeden | 'toplam', number>;
  hibe?: { iyi: number; kosul: Record<HibeKosul, boolean> };
}

function grafik(d: number[], et: string = K.buAy): string {
  const W = 300, H = 74, x = (k: number) => 6 + k * (W - 60) / Math.max(1, d.length - 1), y = (v: number) => H / 2 - v * (H / 2 - 8), n = d.length - 1;
  return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><line x1="6" x2="${W - 54}" y1="${y(0)}" y2="${y(0)}" stroke="#dfe6ea"/>`
    + `<polyline fill="none" stroke="#2a78d6" stroke-width="2" stroke-linejoin="round" points="${d.map((v, k) => `${x(k).toFixed(1)},${y(v).toFixed(1)}`).join(' ')}"/>`
    + `<circle cx="${x(n)}" cy="${y(d[n])}" r="4.5" fill="#2a78d6" stroke="#fff" stroke-width="2"/><text x="${x(n) + 9}" y="${y(d[n]) + 4}">${et}</text></svg>`;
}

function parcalar(e: EkonomiGorunum): string {
  const top = Math.max(1, e.vergi + e.devlet + e.oteki);
  const l = (['vergi', 'devlet', 'oteki'] as const).map((id) => ({ id, y: Math.round(e[id] / top * 100) })).filter((p) => p.y > 0);
  return `<div class="ebar">${l.map((p) => `<i class="e-${p.id}" style="flex:${p.y}"></i>`).join('')}</div>`
    + `<p class="elej">${l.map((p) => `<span><i class="e-${p.id}"></i>${K.parca[p.id]} %${p.y}</span>`).join('')}</p>`;
}

function cekimHtml(c: NonNullable<EkonomiGorunum['cekim']>): string {
  const C = CEKIM_KART, etki = (v: number) => (v >= 0.01 ? `<b>▲ ${C.arti}</b>` : v <= -0.01 ? `<b>▼ ${C.eksi}</b>` : `<b>${C.esit}</b>`);
  return `<h5>${C.baslik}</h5><b class="ehava">${C.durum[c.toplam >= CEKIM.belli ? 'cok' : c.toplam <= -CEKIM.belli ? 'az' : 'olagan']}</b>`
    + (Object.keys(C.neden) as CekimNeden[]).map((k) => `<div class="esatir"><span>${C.neden[k]}</span>${etki(c[k])}</div>`).join('');
}

function hibeHtml(h: NonNullable<EkonomiGorunum['hibe']>): string {
  const H = EKONOMI_USTA.hibe;
  return `<h5>${K.hibe}</h5><p>${K.hibeAlt(H.gerek, H.ay)}</p><div class="esatir"><span>${K.hibeSay}</span><b>${h.iyi} / ${H.gerek}</b></div>`
    + `<div class="ehibe"><i style="width:${Math.min(100, Math.round(h.iyi / H.gerek * 100))}%"></i></div>`
    + `<ul class="ekosul">${(Object.keys(K.hibeKosul) as HibeKosul[]).map((k) => `<li class="${h.kosul[k] ? 'on' : ''}">${h.kosul[k] ? '✅' : '⬜'} ${K.hibeKosul[k]}</li>`).join('')}</ul>`;
}

const say = (n: number) => Math.round(n).toLocaleString('tr-TR');
const satir = (a: string, b: string) => `<div class="esatir"><span>${a}</span><b>${b}</b></div>`;
function ticaretHtml(t: TicaretGorunum): string {
  const T = K.ticaret, p = t.fiyat[t.fiyat.length - 1], iki = (ad: string, a: string, b: string, ikinci: boolean, d0: string, d1: string) => `<div class="taxes" aria-label="${ad}"><button ${d0} class="${ikinci ? '' : 'active'}">${a}</button><button ${d1} class="${ikinci ? 'active' : ''}">${b}</button></div>`;
  const alim = (ne: TicaretMal, ad: string) => {
    const x = t.alim[ne];
    return `<h5>${ad}</h5>` + (x.eksik < 1 ? `<p>${T.yeter}</p>` : satir(T.eksik, say(x.eksik)) + satir(T.alirsan, T.ayda(say(x.tutar)))
      + (x.uret ? satir(T.uretirsen, T.uret(say(x.uret.kur), say(x.uret.ay))) : ''))
      + (x.eksik >= 1 || x.al ? iki(ad, T.alma, T.al, x.al, `data-eko-al="${ne}:0"`, `data-eko-al="${ne}:1"`) : '');
  };
  return `<h5>${T.mal}</h5>${t.fiyat.length > 1 ? grafik(t.fiyat.map((v) => (v - 1) / 0.3), say(p * 100)) : ''}<p class="efiyat">${T.fiyat}</p>`
    + satir(T.disari, say(t.bekle ? 0 : t.dis)) + (t.stok >= 1 ? satir(T.bekleyen, say(t.stok)) : '') + satir(T.vergi, `${say(t.vergi)} 🪙`)
    + iki(T.mal, T.sat, T.beklet, t.bekle, 'data-eko-bekle="0"', 'data-eko-bekle="1"') + (t.stok >= 1 ? `<p>${T.fire}</p>` : '') + `<p class="eogut">${M.ticaret.ogut[t.ogut]}</p>`
    + alim('ekmek', T.ekmek) + (t.alim.ekmek.uret && t.alim.ekmek.eksik >= 1 ? `<p class="eogut">${M.ticaret.firsat}</p>` : '') + alim('mal', T.dukkan)
    + `<p>${t.tasima ? T.tasima[t.tasima] : M.ticaret.yolYok}</p>`;
}

const yuzde = (n: number) => (n * 100).toLocaleString('tr-TR', { maximumFractionDigits: 2 });
function birikimHtml(b: BirikimGorunum, s: KrediSecim): string {
  const B = K.birikim, secenek = (ad: string, l: number[], sec: number, d: string, yaz: (n: number) => string) => `<div class="taxes" aria-label="${ad}">${l.map((n, k) => `<button ${d}="${k}" class="${k === sec ? 'active' : ''}">${yaz(n)}</button>`).join('')}</div>`;
  const [az, cok] = BIRIKIM.adim, bos = b.tutar < 1 ? 'soluk' : '';
  const hesap = `<h5>${B.hesap}</h5>${satir(B.hesapta, `${say(b.tutar)} 🪙`)}${satir(B.faiz(yuzde(BIRIKIM.faiz)), `+${say(b.faiz)} 🪙`)}`
    + `<p>${b.tutar >= 1 ? `${B.ornek(BIRIKIM.ornekAy, say(b.tutar * (1 + BIRIKIM.faiz) ** BIRIKIM.ornekAy))} ` : ''}${B.kural}</p>`
    + `<div class="taxes"><button data-eko-birikim="${az}">${B.yatir(say(az))}</button><button data-eko-birikim="${cok}">${B.yatir(say(cok))}</button></div>`
    + `<div class="taxes"><button class="${bos}" data-eko-birikim="${-az}">${B.cek(say(az))}</button><button class="${bos}" data-eko-birikim="-1e12">${B.hepsi}</button></div>`
    + `<p class="eogut">${M.birikim.ogut[b.ogut]}</p>`;
  const k = b.kredi;
  if (k) {
    const biten = k.ay - k.kalan;
    return `${hesap}<h5 class="ekredi">${B.kredi}</h5>${k.oran ? satir(B.oran, `%${yuzde(k.oran)}`) : ''}${satir(B.taksit, `${say(k.taksit)} 🪙`)}`
      + `<div class="ehibe"><i style="width:${Math.round(biten / k.ay * 100)}%"></i></div><p>${B.kaldi(biten, k.kalan)}</p><button class="eana ${k.yeter ? '' : 'kapali'}" data-eko-ode>${B.ode(say(k.ana))}</button>`;
  }
  const t = b.teklif[s.t][s.v];
  return `${hesap}<h5 class="ekredi">${B.kredi}</h5><p>${B.tutar}</p>${secenek(B.tutar, BIRIKIM.kredi.tutar, s.t, 'data-eko-tutar', say)}<p>${B.vade}</p>${secenek(B.vade, BIRIKIM.kredi.vade, s.v, 'data-eko-vade', B.ay)}`
    + satir(B.oran, `%${yuzde(t.oran)}`) + satir(B.taksit, `${say(t.taksit)} 🪙`) + satir(B.toplam, `${say(t.toplam)} 🪙`) + satir(B.bunun, `${say(t.toplam - t.tutar)} 🪙`)
    + `<p class="eogut">${t.red ? M.birikim.red[t.red] : M.birikim.vade}</p><button class="eana ${t.red ? 'kapali' : ''}" data-eko-kredi>${t.red ? '🔒 ' : ''}${B.al}</button><p>${B.oranNeden}</p>`;
}

const esc = (t: string) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
function tesvikHtml(t: TesvikGorunum, s: TesvikSecim): string {
  const D = K.destek, T = M.tesvik, baslik = (x: { sektor: TesvikSektor; yer: string }) => `<b class="ehava">${D.sektor[x.sektor]} · ${esc(x.yer)}</b>`;
  if (t.simdi) return `<h5>${D.tesvik}</h5>${baslik(t.simdi)}${satir(D.kalan, D.ay(t.simdi.kalan))}${satir(D.simdiye, `${t.simdi.maliyet >= 1 ? '−' : ''}${say(t.simdi.maliyet)} 🪙`)}${satir(D.gelen, say(t.simdi.gelen))}<p class="eogut">${T.suruyor}</p>`;
  const l = t.secenek[s.s], x = l.find((y) => y.no === s.a) ?? l[0], n = t.son, ek = n ? n.gelen - n.olurdu : 0;
  return (n ? `<h5>${D.bitti}</h5>${baslik(n)}${satir(D.simdiye, `−${say(n.maliyet)} 🪙`)}${satir(D.gelen, say(n.gelen))}${n.gelen ? satir(D.olurdu, say(n.olurdu)) : ''}${ek > 0 ? satir(D.basina, `${say(n.maliyet / ek)} 🪙`) : ''}<p class="eogut">${T.sonuc[n.ogut]}</p>${n.gelen ? `<p>${D.tahminNot}</p>` : ''}` : '')
    + `<h5>${n ? D.yeni : D.tesvik}</h5><p>${D.kime}</p><div class="taxes">${([2, 3] as const).map((k) => `<button data-eko-sektor="${k}" class="${k === s.s ? 'active' : ''}">${D.sektor[k]}</button>`).join('')}</div>`
    + (l.length > 1 ? `<p>${D.nerede}</p><div class="taxes eyer">${l.map((y) => `<button data-eko-alan="${y.no}" class="${y === x ? 'active' : ''}">${esc(y.ad)}</button>`).join('')}</div>` : '')
    + satir(D.tahmin, D.ayda(say(x.aylik))) + satir(D.bos, say(x.bos)) + `<p>${D.indirim(TESVIK.indirim * 100, TESVIK.ay)}</p><p class="eogut">${x.bos < 3 ? T.yerYok : T.bilgi}</p><button class="eana" data-eko-tesvik="${x.no}">${D.basla}</button>`;
}
function destekHtml(d: DestekGorunum, secim: TesvikSecim): string {
  const D = K.destek, M2 = M.destek, t = d.teklif;
  return `<h5>${D.yardim}</h5>${satir(D.issiz, say(d.issiz))}<div class="taxes" aria-label="${D.yardim}">${D.duzey.map((ad, k) => `<button data-eko-yardim="${k}" class="${k === d.yardim ? 'active' : ''}">${ad}</button>`).join('')}</div>`
    + (d.yardim ? satir(D.gider, `−${say(d.tutar)} 🪙`) + satir(D.donus, `+${say(d.donus)} 🪙`) : '') + `<p class="eogut">${M2.ogut[d.ogut]}</p><h5>${D.sartli}</h5>`
    + (!t ? `<p>${D.yok}</p>` : `<b class="ehava">${t.ikon} ${t.ad}</b>${satir(D.fiyat, `${say(t.fiyat)} 🪙`)}${satir(D.pay, `${say(t.pay)} 🪙`)}${satir(D.bakim, `−${say(t.bakim)} 🪙`)}${satir(D.sure, D.ay(t.ay))}<p class="eogut">${M2.plan}</p>`
      + (t.kabul ? `<p>${D.soz}</p>` : `<div class="taxes"><button data-eko-teklif="0">${D.gec}</button><button class="active" data-eko-teklif="1">${D.kabul}</button></div>`))
    + (d.tesvik ? tesvikHtml(d.tesvik, secim) : '');
}

export function ekonomiSoz(e: EkonomiGorunum, sekme: EkoSekme = 'durum'): string { if (sekme === 'destek' && e.destek && !e.basit) return M.destek.ogut[e.destek.ogut]; if (sekme === 'birikim' && e.birikim && !e.basit) return M.birikim.ogut[e.birikim.ogut]; if (sekme === 'ticaret' && e.ticaret && !e.basit) return M.ticaret.ogut[e.ticaret.ogut]; return e.basit ? M.basitte : `${M.durum[e.durum]} ${M.ogut[e.ogut]}`; }

/** Ekonomi kartı bütçe kartının yerine açılır: tek kart, telefonda da aynı yer. */
export function ekonomiHtml(e: EkonomiGorunum, terim: boolean, sekme: EkoSekme = 'durum', secim: KrediSecim = { t: 0, v: 0 }, tesvik: TesvikSecim = { s: 2, a: 0 }): string {
  const sekmeler = e.basit ? [] : (['durum', ...(e.ticaret ? ['ticaret'] : []), ...(e.birikim ? ['birikim'] : []), ...(e.destek ? ['destek'] : [])] as EkoSekme[]), sekmeli = sekmeler.length > 1;
  const acik = sekmeler.includes(sekme) ? sekme : 'durum', tic = acik !== 'durum';
  const govde = e.basit ? `<p class="eogut">${M.basitte}</p>`
    : acik === 'ticaret' ? ticaretHtml(e.ticaret!) : acik === 'birikim' ? birikimHtml(e.birikim!, secim) : acik === 'destek' ? destekHtml(e.destek!, tesvik) : `<h5>${K.hava}</h5><b class="ehava">${K.ikon[e.durum]} ${M.durum[e.durum]}</b>${e.seri.length > 1 ? `${grafik(e.seri)}<p>${K.grafik}</p>` : ''}`
      + (e.guc < 1 ? `<p class="egecis">${K.gecis(Math.floor(e.guc * 100))}</p>` : '')
      + (e.cekim ? cekimHtml(e.cekim) : '') + `<h5>${K.gelir}</h5>${parcalar(e)}<h5>${K.yedek}</h5><div class="esatir"><span>${K.yedekSatir}</span><b>${K.yedekAy(Math.round(e.yedekAy * 10) / 10)}</b></div><p class="eogut">${M.ogut[e.ogut]}</p>${e.hibe ? hibeHtml(e.hibe) : ''}`
      + `<button class="vergi ${terim ? 'active' : ''}" data-eko-terim>${K.nedir}</button>${terim ? K.terim.map(([a, b]) => `<p class="eterim"><b>${a}</b> ${b}</p>`).join('') : ''}`;
  return `<button class="egeri" data-eko-geri>${K.geri}</button><h4>${K.baslik}</h4><div class="eko">${sekmeli ? `<div class="esekme">${sekmeler.map((s) => `<button data-eko-sekme="${s}" class="${s === acik ? 'active' : ''}">${K.sekme[s]}</button>`).join('')}</div>` : ''}${govde}${tic ? '</div>' : `<h5>${K.sec}</h5>`
    + `<div class="taxes"><button data-eko-sec="0" class="${e.basit ? '' : 'active'}">${K.gercek}</button><button data-eko-sec="1" class="${e.basit ? 'active' : ''}">${K.basit}</button></div><p>${K.secAlt}</p></div>`}`;
}
