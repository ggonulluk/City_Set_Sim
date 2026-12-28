import html from '../index.html?raw';
import { expect, it } from 'vitest';

const kod = /<script id="webgl-denetim">([\s\S]*?)<\/script>/.exec(html)![1];

/** Denetimi sahte bir sayfada çalıştır; dönen: gösterilen yol (null = uyarı yok). */
function kos(o: { baglam?: boolean; eski?: boolean; ua?: string; dokunma?: number; hata?: boolean }): string | null {
  const ogeler: Record<string, { hidden: boolean; textContent: string }> = { i: { hidden: false, textContent: '' }, span: { hidden: false, textContent: '' }, button: { hidden: true, textContent: '' } };
  let yol: string | null = null, birakildi = 0;
  const acilis = { className: '', querySelector: (s: string) => ogeler[s], insertBefore: (p: { textContent: string }) => { yol = p.textContent; } };
  const document = {
    getElementById: () => acilis,
    createElement: (ad: string) => (ad === 'canvas' ? { getContext: () => { if (o.hata) throw new Error('kapalı'); return o.baglam ? { getExtension: () => ({ loseContext: () => { birakildi++; } }) } : null; } } : { textContent: '' }),
  };
  new Function('window', 'document', 'navigator', kod)(o.eski ? {} : { WebGL2RenderingContext: 1 }, document, { userAgent: o.ua ?? 'Windows', maxTouchPoints: o.dokunma ?? 0 });
  if (yol === null) { expect(birakildi).toBe(1); expect(acilis.className).toBe(''); }
  else { expect(acilis.className).toBe('olmadi'); expect(ogeler.button.hidden).toBe(false); expect(ogeler.i.hidden).toBe(true); }
  return yol;
}

it('WebGL 2 varsa uyarı yok, deneme bağlamı bırakılır (SORULAR 275)', () => { expect(kos({ baglam: true })).toBeNull(); });

it('kapalıysa cihaza uygun yol gösterilir', () => {
  expect(kos({})).toContain('hızlandırma');
  expect(kos({ hata: true })).toContain('hızlandırma');
  expect(kos({ eski: true })).toContain('güncel');
  expect(kos({ ua: 'Android' })).toContain('güncel');
  expect(kos({ ua: 'iPhone' })).toContain('Yazılım Güncelleme');
  expect(kos({ ua: 'Macintosh', dokunma: 5 })).toContain('Yazılım Güncelleme'); // iPad kendini Mac diye tanıtır
  expect(kos({ ua: 'Macintosh' })).toContain('hızlandırma');
});

it('denetim oyun kodundan önce çalışır', () => { expect(html.indexOf('webgl-denetim')).toBeLessThan(html.indexOf('/src/main.ts')); });
