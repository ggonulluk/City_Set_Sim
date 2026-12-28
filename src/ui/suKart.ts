import { SU_YONETIM, SU_YONETIM_KART as K, SU_YONETIM_METIN as M } from '../data/suYonetim';
import { AYLAR } from '../data/zaman';
import type { SuKarti } from '../sim/suTahmin';

const f = (n: number) => Math.round(n).toLocaleString('tr-TR');
const yuzde = (x: number) => Math.round(x * 100);

/** Baraj ihtiyacının okunan cümlesi (sayısız). */
export function suGerekSoz(k: SuKarti): string {
  if (k.kuleEksik) return M.oner.sukulesi;
  if (k.gerek <= k.tesis.baraj) return k.tesis.baraj ? M.barajYeter : M.kaynakYeter;
  return !k.barajAcik ? M.kilitli : k.yer ? M.gerekir : M.yerYok;
}

/** “En az N baraj gerekir” kutusu ve 📍 düğmesi. */
export function suGerekHtml(k: SuKarti): string {
  if (k.kuleEksik) return `<div class="sgerek">💡 ${suGerekSoz(k)}</div>`;
  if (k.gerek <= k.tesis.baraj) return `<div class="sgerek iyi">✅ ${suGerekSoz(k)}</div>`;
  // Daha ucuz yapı eksikse (kule, arıtma) önce o söylenir: baraj ihtiyacını da azaltır
  const once = k.oner === 'sukulesi' || k.oner === 'aritma' ? `<p>💡 ${M.oner[k.oner]}</p>` : '';
  return `<div class="sgerek">${K.gerek(k.gerek, k.tesis.baraj)}${once}${!k.barajAcik ? `<p>🔒 ${M.kilitli}</p>` : k.yer ? `<p>${K.yerAyir}</p><button data-suyer>${K.yerDugme}</button>` : `<p>${M.yerYok}</p>`}</div>`;
}

/** 12 aylık tahmin: iki çizgi ve kesinti bandı. Aya dokununca ya da üstüne gelince sayılar yazar. */
function grafik(k: SuKarti): string {
  const X0 = 34, X1 = 336, Y0 = 8, Y1 = 92, x = (n: number) => X0 + ((X1 - X0) * n) / 12, y = (v: number) => Y1 - (Y1 - Y0) * v;
  const cizgi = (l: number[], ek: string) => `<polyline points="${l.map((v, n) => `${x(n).toFixed(1)},${y(v).toFixed(1)}`).join(' ')}" fill="none" stroke-width="2" stroke-linejoin="round" ${ek}/>`;
  const izgara = [0, 0.5, 1].map((v) => `<line x1="${X0}" x2="${X1}" y1="${y(v)}" y2="${y(v)}" stroke="#dfe7ec"/><text x="${X0 - 5}" y="${y(v) + 3.5}" text-anchor="end">%${v * 100}</text>`).join('');
  const aylar = Array.from({ length: 12 }, (_, n) => {
    const ad = AYLAR[(k.ay + n) % 12];
    return `<text x="${(x(n) + x(n + 1)) / 2}" y="106" text-anchor="middle">${ad.slice(0, 1)}</text><rect x="${x(n)}" y="${Y0}" width="${x(1) - x(0)}" height="100" fill="transparent"><title>${K.nokta(ad, yuzde(k.olagan[n]), yuzde(k.kurak[n]))}</title></rect>`;
  }).join('');
  return `<svg viewBox="0 0 340 110" role="img" aria-label="${K.tahmin}"><rect x="${X0}" y="${y(SU_YONETIM.kesinti)}" width="${X1 - X0}" height="${Y1 - y(SU_YONETIM.kesinti)}" fill="#f3c9c2"/>${izgara}${cizgi(k.kurak, 'stroke="#c8641a" stroke-dasharray="5 4"')}${cizgi(k.olagan, 'stroke="#2a86cc"')}${aylar}</svg>`
    + `<div class="sgost"><span><i></i>${K.olagan}</span><span class="k"><i></i>${K.kurak}</span><span class="z"><i></i>${K.kesinti}</span></div><p class="snot">${K.tahminNot}</p>`;
}

/** Usta Başkan'ın su kartı (SORULAR 274, 3. adım). */
export function suUstaKart(k: SuKarti, d: { uretim: number; tuketim: number; usta?: { kuyuDolu: boolean; dereAz: boolean } }): string {
  const enCok = Math.max(k.istek, k.kule, k.aritma, 1), t = k.tesis, kap = t.baraj + t.depo > 0;
  const satir = (ad: string, n: number) => `<div class="sk"><span>${ad}</span><i><u style="width:${yuzde(n / enCok)}%"></u></i><b>${f(n)}</b></div>`;
  return `<p>${K.istek(f(k.istek))}${k.litre ? K.litre(k.litre) : ''}</p>${d.uretim < d.tuketim ? `<p class="wait">${M.yetmiyor}</p>` : ''}`
    + `<h5>${K.nereden}</h5>${satir(K.kule(t.kule), k.kule)}${d.usta?.kuyuDolu ? `<p class="wait">${M.kuyuDolu}</p>` : ''}`
    + (t.aritma ? satir(K.aritma(t.aritma), k.aritma) + (d.usta?.dereAz ? `<p class="wait">${M.dereAz}</p>` : '') : '') + (kap ? satir(K.cekilen, k.cekilen) : '')
    + (kap ? `<h5>${K.barajlar(t.baraj, t.depo)}</h5><i class="sbar"><u style="width:${yuzde(k.doluluk)}%"></u></i><p>${K.dolu(yuzde(k.doluluk))} · ${K.yeter(k.yeter)}</p><h5>${K.tahmin}</h5>${grafik(k)}` : '')
    + suGerekHtml(k)
    + `<h5>${K.kisinti}</h5><div class="skis">${K.kisintiAd.map(([ad, alt], n) => `<button data-kis="${n}" class="${n === k.kisinti ? 'on' : ''}" aria-pressed="${n === k.kisinti}">${ad}${alt ? `<small>${alt}</small>` : ''}</button>`).join('')}</div>`;
}
