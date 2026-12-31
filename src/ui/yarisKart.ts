import { KARNE_KART, KARNE_SIRASI, YARIS, YARIS_KART as K, YARIS_METIN as M } from '../data/karne';
import { HARITA_TURLERI, HARITALAR, type MapType } from '../data/haritalar';
import { yilPuan, type KarneYil } from '../sim/karne';
import { karsilastir, type YarisDosyasi, type Yaris } from '../sim/yaris';
import { puanBol } from './karneKart';

const esc = (t: string) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const RENK = ['#2a78d6', '#1baf7a'];

/** İki şehrin yıllık puan çizgisi; uçtaki adlar üst üste binmez. */
function ikiCizgi(ben: KarneYil[], o: KarneYil[], sure: number): string {
  const L = [ben, o].map((l) => l.slice(0, sure).map(yilPuan)), hepsi = L.flat();
  if (Math.max(L[0].length, L[1].length) < 2) return '';
  const alt = Math.floor(Math.max(0, Math.min(...hepsi) - 5) / 10) * 10, ust = Math.max(alt + 20, Math.ceil(Math.min(100, Math.max(...hepsi) + 3) / 10) * 10);
  const X = (i: number) => 30 + (i * 200) / (sure - 1), Y = (v: number) => 10 + ((ust - v) / (ust - alt)) * 80;
  const uc = L.map((l) => Y(l[l.length - 1] ?? 0) + 4);
  if (L[0].length === L[1].length && Math.abs(uc[0] - uc[1]) < 13) { const m = (uc[0] + uc[1]) / 2, y = uc[0] <= uc[1] ? -1 : 1; uc[0] = m + y * 6.5; uc[1] = m - y * 6.5; }
  const izgara = [alt, (alt + ust) / 2, ust].map((v) => `<line x1="26" x2="234" y1="${Y(v)}" y2="${Y(v)}"/><text x="21" y="${Y(v) + 4}" text-anchor="end">${v}</text>`).join('');
  const yil = Array.from({ length: sure }, (_, i) => (sure <= 4 || i === 0 || i === sure - 1 ? `<text x="${X(i)}" y="108" text-anchor="middle">${KARNE_KART.yil(i + 1)}</text>` : '')).join('');
  const seri = L.map((l, k) => (l.length ? `<polyline style="stroke:${RENK[k]}" points="${l.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ')}"/>${l.map((v, i) => `<circle style="fill:${RENK[k]}" cx="${X(i).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="4"/>`).join('')}<text class="uc" x="${X(l.length - 1) + 8}" y="${uc[k].toFixed(1)}">${k ? K.kisa : K.sen} ${Math.round(l[l.length - 1])}</text>` : '')).join('');
  return `<svg class="krcizgi" viewBox="0 0 300 114" width="100%" aria-hidden="true">${izgara}${yil}${seri}</svg>`;
}

/** Karnenin üstündeki yarış bölümü. */
export function yarisHtml(y: Yaris, yillar: KarneYil[]): string {
  const r = y.rakip, k = r && karsilastir(yillar, r.yillar, y.sure), n = Math.min(yillar.length, y.sure);
  let h = `<div class="kryaris"><h5>${K.baslik} · ${K.durum(n, y.sure)}</h5>`;
  if (r && k) {
    const a = puanBol(k.ben), b = puanBol(k.o), kalin = (x: number, z: number) => (x > z ? `<b>${x}</b>` : `${x}`);
    const satis = (l: KarneYil[]) => l.slice(0, k.n).reduce((t, x) => t + (x.satis ?? 0), 0), sa = satis(yillar), sb = satis(r.yillar);
    h += `<div class="krkim"><span><i style="background:${RENK[0]}"></i>${K.sen}</span><span><i style="background:${RENK[1]}"></i>${esc(r.ad || K.arkadas)}</span></div>${ikiCizgi(yillar, r.yillar, y.sure)}`
      + `<table><thead><tr><th>${K.ilk(k.n, y.sure)}</th><th>${K.sen}</th><th>${K.kisa}</th></tr></thead><tbody>${KARNE_SIRASI.map((o) => `<tr><td>${KARNE_KART.olcu[o].ikon} ${KARNE_KART.olcu[o].ad}</td><td>${kalin(a[o], b[o])}</td><td>${kalin(b[o], a[o])}</td></tr>`).join('')}`
      + `<tr><td><b>${K.toplam}</b></td><td><b>${k.benTop}</b></td><td><b>${k.oTop}</b></td></tr>${sa || sb ? `<tr><td>${KARNE_KART.satis.ikon} ${KARNE_KART.satis.ad}</td><td>${sa}</td><td>${sb}</td></tr>` : ''}</tbody></table>`
      + `<p class="krson">${yarisSoz(y, yillar)}${k.neden ? `<small>${K.neden(KARNE_KART.olcu[k.neden].ad)}</small>` : ''}</p>`;
  } else h += `<p class="kralt">${K.bekle}</p>`;
  if (y.farkli) h += `<p class="kralt">${K.farkli(K.sen)}</p>`;
  if (r?.farkli) h += `<p class="kralt">${K.farkli(K.arkadas)}</p>`;
  return `${h}<button class="go" data-krgonder>${n ? K.gonder : K.gonderBas}</button><button class="ikinci" data-krac>${K.ac}</button><p class="kralt">${K.gonderAlt}</p></div>`;
}

/** Kartta söylenecek yarış cümlesi (karşılaştırma yoksa null). */
export function yarisSoz(y: Yaris, yillar: KarneYil[]): string | null {
  const k = y.rakip && karsilastir(yillar, y.rakip.yillar, y.sure);
  if (!k) return null;
  const son = k.n >= y.sure, f = k.benTop - k.oTop;
  return f > 0 ? (son ? M.kazandi : M.onde) : f < 0 ? (son ? M.kaybetti : M.geride) : son ? M.esit : M.berabere;
}

/** Karnenin altındaki giriş (yarışta değilken). */
export const yarisGirisHtml = (): string => `<div class="kryaris"><button class="ikinci" data-krkur>${K.kur}</button><button class="ikinci" data-krac>${K.ac}</button></div>`;

const alt = (basla: string, ozellik: string) => `<div class="tip">${K.uyari}</div><button class="ikinci" data-krsakla>${K.sakla}</button><button class="go" ${ozellik}>${basla}</button><button class="ikinci" data-krgeri>${K.geri}</button>`;

export function yarisKurHtml(sure: number, harita: MapType): string {
  return `<div class="kryaris"><h4>${K.kur}</h4><p class="kralt">${M.kur}</p>${YARIS.sureler.map((s) => `<button class="krsure ${s === sure ? 'active' : ''}" data-krsure="${s}"><b>${K.sure(s)}${s === sure ? ' ✓' : ''}</b><small>${K.sureAlt[s]}</small></button>`).join('')}`
    + `<label class="krharita">${K.harita}<select data-krharita>${HARITA_TURLERI.map((t) => `<option value="${t}" ${t === harita ? 'selected' : ''}>${HARITALAR[t].ikon} ${HARITALAR[t].ad}</option>`).join('')}</select></label>${alt(K.basla, 'data-krbasla')}</div>`;
}

export function yarisDavetHtml(d: YarisDosyasi): string {
  return `<div class="kryaris"><h4>${K.baslik}</h4><p>${M.davet}</p><p><b>${HARITALAR[d.harita].ikon} ${K.yarisAd(HARITALAR[d.harita].ad, d.sure)}</b>${d.ad ? `<br>🏙️ ${esc(d.ad)}` : ''}</p>${alt(K.katil, 'data-krkatil')}</div>`;
}
