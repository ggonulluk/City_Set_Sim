import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DOSYA_OGRET } from '../src/data/ekran';
import { dosyaHatirlandi, dosyaHatirlat } from '../src/ui/dosya';
import { kayitNedeni, writeSave } from '../src/ui/storage';

const meta = { map: 'vadi' as const, seed: 1, population: 5, savedAt: 1 };
const depo = (hata: string | null, dolu = 1) => {
  const m = new Map<string, string>();
  return { get length() { return m.size + dolu; }, getItem: (k: string) => m.get(k) ?? null, removeItem: (k: string) => void m.delete(k),
    setItem: (k: string, v: string) => { if (hata) throw Object.assign(new Error('x'), { name: hata }); m.set(k, v); } };
};
const GUN = 86_400_000;

describe('kayıt uyarısının nedeni ve dosya öğretimi (SORULAR 326)', () => {
  beforeEach(() => vi.stubGlobal('localStorage', depo(null, 0)));
  it('depo dolu ile kapalı ayırt edilir', () => {
    const dene = (d: unknown) => { vi.stubGlobal('localStorage', d); expect(writeSave('1', {} as never, { ...meta })).toBe(false); return kayitNedeni(); };
    expect(dene(depo('QuotaExceededError'))).toBe('dolu');
    expect(dene(depo('NS_ERROR_DOM_QUOTA_REACHED'))).toBe('dolu');
    expect(dene(depo('QuotaExceededError', 0))).toBe('kapali'); // eski Safari gizli sekme
    expect(dene(depo('SecurityError'))).toBe('kapali');
    expect(dene(undefined)).toBe('kapali');
  });
  it('şehir büyüyünce hatırlatır; dosyaya kaydedince ya da gösterilince günlerce susar', () => {
    const t = 1e12;
    expect(dosyaHatirlat(DOSYA_OGRET.nufus - 1, t)).toBe(false);
    expect(dosyaHatirlat(DOSYA_OGRET.nufus, t)).toBe(true);
    dosyaHatirlandi(t);
    expect(dosyaHatirlat(5000, t + (DOSYA_OGRET.gun - 1) * GUN)).toBe(false);
    expect(dosyaHatirlat(5000, t + DOSYA_OGRET.gun * GUN)).toBe(true);
    vi.stubGlobal('localStorage', depo('SecurityError')); // depo kapalıyken de bu oturumda tekrarlamaz
    dosyaHatirlandi(t + 9 * GUN);
    expect(dosyaHatirlat(5000, t + 10 * GUN)).toBe(false);
  });
  it('kapatma anahtarı', () => {
    DOSYA_OGRET.acik = false;
    try { expect(dosyaHatirlat(5000, 5e12)).toBe(false); } finally { DOSYA_OGRET.acik = true; }
  });
});
