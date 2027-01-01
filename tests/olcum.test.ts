import { describe, expect, it } from 'vitest';
import { izFarki, kareOzet, olcumMetni } from '../src/ui/olcum';
import main from '../src/main.ts?raw';
import hud from '../src/ui/hud.ts?raw';
import menu from '../src/ui/menu.ts?raw';

describe('cihaz ölçümü (SORULAR 324)', () => {
  it('ortalamanın gizlediği takılma özette görünür', () => {
    const duz = kareOzet(Array<number>(300).fill(1000 / 60));
    expect(duz.fps).toBeCloseTo(60);
    expect(duz.takilma).toBe(0);
    const takilan = kareOzet([...Array<number>(299).fill(1000 / 60), 500]);
    expect(takilan.fps).toBeGreaterThan(50);
    expect([takilan.enUzun, takilan.takilma]).toEqual([500, 1]);
    expect(kareOzet([]).fps).toBe(0);
  });
  it('metinde düzey, sahne ve cihaz yazar', () => {
    const m = olcumMetni(2, 'Deneme cihazı', [{ ...kareOzet([20, 20]), duzey: 1, sahne: 'Yakın', js: 5, cizim: 200, ucgen: 510000, gecis: 90, nedenler: ['282 ms (hesap 4)'] }]);
    expect(m).toContain('ölçümü 2');
    expect(m).toContain('Deneme cihazı');
    expect(m).toContain('Orta · Yakın: 50 kare/sn');
    expect(m).toContain('Orta · Yakın: 282 ms (hesap 4)');
  });
  it('takılan karede ne değiştiğini söyler', () => {
    expect(izFarki({ cizim: 1, program: 5, buildings: 9 }, { cizim: 80, program: 7, buildings: 9 })).toBe('program +2');
    expect(izFarki({ cizim: 1, doku: 3 }, { cizim: 2, doku: 3 })).toBe('değişiklik yok');
  });
  it('yalnızca adresle açılır, oyun açılışında yüklenmez', () => {
    expect(main).toContain("if (params.has('olcum')) void import('./ui/olcum')");
    expect(hud + menu).not.toContain('olcum');
  });
});
