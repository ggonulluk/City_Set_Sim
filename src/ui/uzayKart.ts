import { ASAMALAR, UYDU_RENK, UZAY_KART, UZAY_METIN } from '../data/uzay';
import { AYLAR } from '../data/zaman';
import { FIRTINA_KART } from '../data/firtina';
import type { RampaBilgi, TahminDilim, UzayBilgi } from '../sim/uzay';

/** Uydunun resmi: çizimde kesik çizgi, montajda parçalar gelir, denemeden sonra anten ve ışıltı. */
export function uyduSvg(asama: number, renk: string): string {
  const cizim = asama < 1, panel = asama >= 2, tam = asama >= 3;
  const st = (dolu: boolean, r: string) => (dolu ? `fill="${r}" stroke="#24506a" stroke-width="1.5"` : 'fill="#eef6fa" stroke="#7fa9bf" stroke-width="1.5" stroke-dasharray="3 3"');
  const kanat = (x: number) => `<rect x="${x}" y="20" width="26" height="16" rx="2" ${st(panel, '#5aa7e8')}/><path d="M${x + 8.7} 20v16M${x + 17.4} 20v16M${x} 28h26" stroke="${panel ? '#dff0ff' : '#b9d3e0'}" stroke-width="1"/>`;
  return `<svg viewBox="0 0 96 56" width="96" height="56" aria-hidden="true"><path d="M30 28h36" stroke="#7f939e" stroke-width="3"/>${kanat(4)}${kanat(66)}`
    + `<rect x="36" y="14" width="24" height="28" rx="4" ${st(!cizim, renk)}/><circle cx="48" cy="25" r="5" ${st(!cizim, '#fff')}/>`
    + `<path d="M40 48a8 6 0 0 1 16 0z" ${st(tam, '#fff')}/>${tam ? '<path d="M78 4l1.6 4.4L84 10l-4.4 1.6L78 16l-1.6-4.4L72 10l4.4-1.6z" fill="#ffd23a"/><circle cx="14" cy="9" r="2" fill="#ffd23a"/>' : ''}</svg>`;
}

/** 3. adım: şimdi ve sıradaki dört dilim. */
export function tahminHtml(l: TahminDilim[]): string {
  if (!l.length) return '';
  const K = UZAY_KART, F = FIRTINA_KART;
  const ikon = (t: TahminDilim) => t.firtina ? (t.tur === 'kar' ? F.ikonKar : F.ikon) : t.tur === 'acik' && t.sira === 0 ? K.geceIkon : K.havaIkon[t.tur];
  return `<div class="utahmin" role="group" aria-label="${K.tahmin}">${l.map((t, k) => `<div class="${k ? '' : 'simdi'}${t.firtina ? ' firtina' : ''}"><small>${k ? K.dilim[t.sira] : K.simdi}</small><b role="img" aria-label="${t.firtina ? F.ad : K.havaAd[t.tur]}">${ikon(t)}</b><small class="uay">${t.yeniAy ? AYLAR[t.ay] : ''}</small></div>`).join('')}</div>`;
}

/** SORULAR 207: teknoloji merkezinin kartı (seçim kartının içinde). */
export function uzayHtml(g: UzayBilgi, gotur: string | null): string {
  const cubuk = ASAMALAR.map((a, k) => {
    const dolu = k < g.asama ? 1 : k === g.asama ? g.pay ?? 0 : 0;
    return `<div class="${k === g.asama ? 'simdi' : ''}"><div class="tbar"><i style="width:${Math.round(dolu * 100)}%"></i></div><small>${UZAY_KART.asama[a]}</small></div>`;
  }).join('');
  const renk = UYDU_RENK.map((r, k) => `<button data-uzay="renk" data-no="${k}" class="urenk ${k === g.renk ? 'on' : ''}" aria-label="${r.ad}" aria-pressed="${k === g.renk}"><i style="background:${r.renk}"></i></button>`).join('');
  const ust = g.gokte ? '' : `<div class="urenkler" role="group" aria-label="${UZAY_METIN.renkSec}">${renk}</div>`; // giden uydunun rengi değişmez
  return `<div class="uust">${uyduSvg(g.asama, UYDU_RENK[g.renk].renk)}<div><strong>${UZAY_KART.baslik}</strong>${ust}</div></div>`
    + (g.gokte ? tahminHtml(g.tahmin) : `<div class="uasama">${cubuk}</div>`) + `<div class="tne">${g.metin}${g.kurak === null ? '' : `<br>${g.kurak ? `☀️ ${UZAY_METIN.kurak}` : `💧 ${UZAY_METIN.kurakYok}`}`}</div>`
    + (g.gokte ? `<button data-uzay="foto" class="ubasla">${UZAY_KART.foto}</button>` : '')
    + (g.engel || g.rampaGerek ? (gotur ? `<button data-uzay="git" class="tgit">${gotur}</button>` : '')
      : g.simdi && g.pay === null ? `<button data-uzay="basla" class="ubasla">${UZAY_KART.basla(g.simdi, g.bedel)}</button>` : '');
}

/** 2. adım: fırlatma rampasının kartı. */
export function rampaHtml(g: RampaBilgi, gotur: string | null): string {
  const sart = (ok: boolean, ikon: string, ad: string) => `<i class="${ok ? 'ok' : 'yok'}">${ikon} <small>${ad}</small> ${ok ? '✓' : '!'}</i>`, S = UZAY_KART.sart;
  return `<div class="uust">${uyduSvg(g.asama, UYDU_RENK[g.renk].renk)}<strong>${UZAY_KART.baslik}</strong></div>`
    + (g.gokte ? '' : `<div class="kp">${sart(g.uydu, '🛰️', S.uydu)}${sart(g.yol, '🛣️', S.yol)}${sart(g.gok, '🌤️', S.gok)}</div>`)
    + `<div class="tne">${g.metin}</div>`
    + (g.gokte ? (g.merkez ? `<button data-uzay="git" class="tgit">${UZAY_KART.merkez}</button>` : '') : !g.engel ? `<button data-uzay="firlat" class="ubasla">${UZAY_KART.sayimDugme}</button>`
      : gotur && (g.engel === 'uydu' || g.engel === 'yol') ? `<button data-uzay="git" class="tgit">${gotur}</button>` : '');
}
