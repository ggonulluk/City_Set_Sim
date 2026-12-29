import { EKONOMI_USTA, EKONOMI_USTA_KART as K, EKONOMI_USTA_METIN as M, type TicaretMal, type TicaretOgut, type EkoDurum, type EkoOgut, type HibeKosul } from '../data/ekonomiUsta';

export type EkoSekme = 'durum' | 'ticaret';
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

export function ekonomiSoz(e: EkonomiGorunum, sekme: EkoSekme = 'durum'): string { if (sekme === 'ticaret' && e.ticaret && !e.basit) return M.ticaret.ogut[e.ticaret.ogut]; return e.basit ? M.basitte : `${M.durum[e.durum]} ${M.ogut[e.ogut]}`; }

/** Ekonomi kartı bütçe kartının yerine açılır: tek kart, telefonda da aynı yer. */
export function ekonomiHtml(e: EkonomiGorunum, terim: boolean, sekme: EkoSekme = 'durum'): string {
  const sekmeli = !e.basit && !!e.ticaret, tic = sekmeli && sekme === 'ticaret';
  const govde = e.basit ? `<p class="eogut">${M.basitte}</p>`
    : tic ? ticaretHtml(e.ticaret!) : `<h5>${K.hava}</h5><b class="ehava">${K.ikon[e.durum]} ${M.durum[e.durum]}</b>${e.seri.length > 1 ? `${grafik(e.seri)}<p>${K.grafik}</p>` : ''}`
      + (e.guc < 1 ? `<p class="egecis">${K.gecis(Math.floor(e.guc * 100))}</p>` : '')
      + `<h5>${K.gelir}</h5>${parcalar(e)}<h5>${K.yedek}</h5><div class="esatir"><span>${K.yedekSatir}</span><b>${K.yedekAy(Math.round(e.yedekAy * 10) / 10)}</b></div><p class="eogut">${M.ogut[e.ogut]}</p>${e.hibe ? hibeHtml(e.hibe) : ''}`
      + `<button class="vergi ${terim ? 'active' : ''}" data-eko-terim>${K.nedir}</button>${terim ? K.terim.map(([a, b]) => `<p class="eterim"><b>${a}</b> ${b}</p>`).join('') : ''}`;
  return `<button class="egeri" data-eko-geri>${K.geri}</button><h4>${K.baslik}</h4><div class="eko">${sekmeli ? `<div class="esekme">${(['durum', 'ticaret'] as const).map((s) => `<button data-eko-sekme="${s}" class="${(s === 'ticaret') === tic ? 'active' : ''}">${K.sekme[s]}</button>`).join('')}</div>` : ''}${govde}${tic ? '</div>' : `<h5>${K.sec}</h5>`
    + `<div class="taxes"><button data-eko-sec="0" class="${e.basit ? '' : 'active'}">${K.gercek}</button><button data-eko-sec="1" class="${e.basit ? 'active' : ''}">${K.basit}</button></div><p>${K.secAlt}</p></div>`}`;
}
