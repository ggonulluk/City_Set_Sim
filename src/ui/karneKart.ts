import { KARNE, KARNE_KART, KARNE_METIN, KARNE_SIRASI, type KarneOlcu } from '../data/karne';
import type { Yaris } from '../sim/yaris';
import { karneOzet, olcuOran, yilPuan, type KarneYil } from '../sim/karne';

/** Karne kartının görünümü (main hazırlar). */
export interface KarneGorunum { yillar: KarneYil[]; suren: KarneYil | null; ay: number; geride: { ad: string; eksik: string[] } | null; yaris?: Yaris | null }

const f = (n: number) => Math.round(n).toLocaleString('tr-TR');

/** Yuvarlanmış ölçü puanları yuvarlanmış toplamı versin (kesirleri en büyük olanlar yukarı). */
export function puanBol(puan: Record<KarneOlcu, number>): Record<KarneOlcu, number> {
  const alt = Object.fromEntries(KARNE_SIRASI.map((o) => [o, Math.floor(puan[o] + 1e-9)])) as Record<KarneOlcu, number>;
  let kalan = Math.round(KARNE_SIRASI.reduce((t, o) => t + puan[o], 0)) - KARNE_SIRASI.reduce((t, o) => t + alt[o], 0);
  for (const o of [...KARNE_SIRASI].sort((a, b) => (puan[b] - alt[b]) - (puan[a] - alt[a]))) if (kalan-- > 0) alt[o]++;
  return alt;
}

/** Yılların çizgisi: en az iki yıl varsa; uzun oyunda son 10 yıl. */
function cizgi(yillar: KarneYil[]): string {
  if (yillar.length < 2) return '';
  const l = yillar.slice(-10), ilk = yillar.length - l.length, p = l.map(yilPuan);
  const alt = Math.floor(Math.max(0, Math.min(...p) - 5) / 10) * 10, ust = Math.max(alt + 20, Math.ceil(Math.min(100, Math.max(...p) + 3) / 10) * 10);
  const X = (i: number) => 34 + (i * 226) / (l.length - 1), Y = (v: number) => 10 + ((ust - v) / (ust - alt)) * 80;
  const orta = (alt + ust) / 2, izgara = [alt, orta, ust].map((v) => `<line x1="28" x2="264" y1="${Y(v)}" y2="${Y(v)}"/><text x="22" y="${Y(v) + 4}" text-anchor="end">${v}</text>`).join('');
  const nokta = p.map((v, i) => `<circle cx="${X(i).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="4"/>`).join('');
  const ad = p.map((_, i) => (l.length <= 5 || i === 0 || i === l.length - 1 ? `<text x="${X(i).toFixed(1)}" y="108" text-anchor="middle">${l.length <= 5 ? KARNE_KART.yil(ilk + i + 1) : ilk + i + 1}</text>` : '')).join('');
  return `<svg class="krcizgi" viewBox="0 0 300 114" width="100%" aria-hidden="true">${izgara}<polyline points="${p.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ')}"/>${nokta}${ad}<text class="uc" x="${X(l.length - 1) + 9}" y="${Y(p[p.length - 1]) + 4}">${Math.round(p[p.length - 1])}</text></svg>`;
}

function tablo(g: KarneGorunum): string {
  const o = KARNE_KART.olcu, sat = g.yillar.some((y) => y.satis) || !!g.suren?.satis, satir = (ad: string, y: KarneYil, cls = '') => `<tr${cls}><td>${ad}</td>${(['refah', 'mahalle', 'trafik'] as const).map((k) => `<td>${Math.round(olcuOran(y, k) * 100)}</td>`).join('')}<td>${f(y.son)}</td><td>${Math.round(y.kasa)}</td>${sat ? `<td>${y.satis ?? 0}</td>` : ''}<td><b>${Math.round(yilPuan(y))}</b></td></tr>`;
  const l = g.yillar.map((y, i) => satir(KARNE_KART.yil(i + 1), y));
  if (g.suren) l.push(satir(KARNE_KART.buYil, g.suren, ' class="suren"'));
  return `<h5>${KARNE_KART.tablo}</h5><table><thead><tr><th></th>${KARNE_SIRASI.map((k) => `<th title="${o[k].ad}">${o[k].ikon}</th>`).join('')}${sat ? `<th title="${KARNE_KART.satis.ad}">${KARNE_KART.satis.ikon}</th>` : ''}<th>${KARNE_KART.puan}</th></tr></thead><tbody>${l.reverse().join('')}</tbody></table><p class="kralt">${KARNE_KART.tabloAlt}${sat ? ` ${KARNE_KART.satisAlt}` : ''}</p>`;
}

/** Kartta söylenecek cümle. */
export function karneSoz(g: KarneGorunum): string {
  const z = karneOzet(g.yillar.length ? g.yillar : g.suren ? [g.suren] : []);
  return z ? KARNE_METIN.ogut[z.zayif] : KARNE_METIN.bos;
}

/** `ust` ve `alt`: yarış bölümü. Arkadaşın karnesi varken çizgi orada durur. */
export function karneHtml(g: KarneGorunum, ust = '', altYazi = ''): string {
  const biten = g.yillar.length > 0, z = karneOzet(biten ? g.yillar : g.suren ? [g.suren] : []);
  const bas = `<h4>${KARNE_KART.baslik}</h4>`;
  if (!z) return `${bas}<p class="kralt">${KARNE_METIN.bos}</p>${ust}${altYazi}`;
  const p = puanBol(z.puan);
  const bar = KARNE_SIRASI.map((o) => `<div class="krolcu"><span>${KARNE_KART.olcu[o].ikon} ${KARNE_KART.olcu[o].ad}</span><b>${p[o]} / ${KARNE.pay[o]}</b><i><u style="width:${Math.round((z.puan[o] / KARNE.pay[o]) * 100)}%"></u></i></div>`).join('');
  const m = z.zayif === 'mahalle' && g.geride ? `<small>${KARNE_KART.eksik(g.geride.ad, g.geride.eksik)}</small><button class="go" data-krgit>${KARNE_KART.goster}</button>` : '';
  return `${bas}<div class="krbuyuk"><b>${Math.round(z.toplam)}</b><span>/ 100</span><small>${biten ? KARNE_KART.ortalama(g.yillar.length) : KARNE_KART.suruyor(g.ay)}</small></div>${ust}${g.yaris?.rakip ? '' : cizgi(g.yillar)}${bar}<div class="tip">${KARNE_METIN.ogut[z.zayif]}${m}</div>${tablo(g)}${altYazi}`;
}
