import { describe, expect, it } from 'vitest';
import { VARSAYILAN_SES, OKU_TURLERI } from '../src/data/ses';
import { loadSoundSettings } from '../src/ui/soundPanel';

/** Not 45: kendiliğinden okuma ayarı. */
describe('seslendirme ayarı', () => {
  it('varsayılan: yapım bilgisi ve (ilk birkaç kez) ipuçları okunur', () => {
    expect(VARSAYILAN_SES.oku).toEqual({ yapim: true, ipucu: true, gorev: false, haber: false, olay: false });
    expect(OKU_TURLERI).toEqual(['yapim', 'ipucu', 'gorev', 'haber', 'olay']);
  });

  it('eski kayıtta oku alanı yoksa varsayılan gelir; kayıtlı seçim korunur', () => {
    const mem = new Map<string, string>();
    (globalThis as { localStorage?: unknown }).localStorage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => mem.set(k, v) };
    mem.set('minik-sehir-ses', JSON.stringify({ ana: 0.5 }));
    expect(loadSoundSettings().oku).toEqual(VARSAYILAN_SES.oku);
    mem.set('minik-sehir-ses', JSON.stringify({ ana: 0.5, oku: { haber: true } }));
    const a = loadSoundSettings();
    expect(a.oku.haber).toBe(true);
    expect(a.oku.yapim).toBe(true);
    expect(VARSAYILAN_SES.oku.haber).toBe(false); // varsayılan nesne bozulmadı
  });
});
