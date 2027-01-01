import { beforeEach, describe, expect, it, vi } from 'vitest';
import { HataSayaci, yineMi } from '../src/ui/hataKoruma';
import { HATA_KORUMA } from '../src/data/ekran';
import { otoAyir, readMeta, readSave, writeSave } from '../src/ui/storage';

const depo = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) }; };
const meta = (seed: number, population: number) => ({ map: 'vadi' as const, seed, population, savedAt: 1 });

describe('hata koruması (SORULAR 322)', () => {
  beforeEach(() => vi.stubGlobal('localStorage', depo()));

  it('tek hata oyunu durdurmaz ama o anda kayıt yapılmaz', () => {
    const s = new HataSayaci();
    expect(s.saglam).toBe(true);
    expect(s.sonuc(true)).toBe(false);
    expect(s.saglam).toBe(false);
    s.sonuc(false);
    expect(s.saglam).toBe(true);
  });
  it('üst üste hata gelince bir kez durur; dağınık hatada durmaz', () => {
    const s = new HataSayaci();
    const d = Array.from({ length: HATA_KORUMA.sinir + 5 }, () => s.sonuc(true));
    expect(d.filter(Boolean).length).toBe(1);
    expect(d[HATA_KORUMA.sinir - 1]).toBe(true);
    const t = new HataSayaci();
    for (let k = 0; k < 500; k++) { t.sonuc(k % 2 === 0); expect(t.bitti).toBe(false); }
  });
  it('kısa sürede ikinci kez durunca bilir', () => {
    const d = depo();
    expect(yineMi(1e9, d)).toBe(false);
    expect(yineMi(1e9 + 20_000, d)).toBe(true);
    expect(yineMi(1e9 + 20_000 + HATA_KORUMA.yine * 1000 + 1, d)).toBe(false);
  });
  it('açılamayan şehir silinmez, kenara konur; önceki yedeğe dokunulmaz', () => {
    writeSave('oto', { tick: 1 } as never, meta(1, 50));
    writeSave('oto', { tick: 2 } as never, meta(2, 400)); // 1 numaralı şehir yedeğe geçti
    expect(otoAyir()).toBe(true);
    expect(readSave('oto')).toBeNull();
    expect((readSave('ayrilan') as unknown as { tick: number }).tick).toBe(2);
    expect(readMeta('onceki')?.seed).toBe(1);
    // Yeni küçük şehir de durursa kenardaki büyük şehir ezilmez
    writeSave('oto', { tick: 3 } as never, meta(3, 5));
    expect(otoAyir()).toBe(true);
    expect(readMeta('ayrilan')?.seed).toBe(2);
    expect(readMeta('1')?.seed).toBe(3); // boş yuvaya geçti
    expect(readMeta('oto')).toBeNull();
  });
  it('kayıt yoksa ayıracak bir şey yok', () => expect(otoAyir()).toBe(false));
});
