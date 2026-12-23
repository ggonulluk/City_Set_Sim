import { describe, expect, it } from 'vitest';
import { buildDemoCity } from '../src/sim/demo';
import { World } from '../src/sim/world';
import { GOREVLER, MOLA } from '../src/data/gorevler';
import { gorevAnahtari, type SorunGorev } from '../src/sim/problems';
import { Missions } from '../src/sim/missions';
import { gunlugeYaz, type Gunluk } from '../src/sim/gunluk';

const p = (id: string, tur: SorunGorev['tur']) => ({ id, tur }) as SorunGorev;

describe('görev ve olay tekrarı (SORULAR 157)', () => {
  it('olaylar torbadan çekilir: ilk on olayda hiçbir tür iki kez gelmez', () => {
    const w = buildDemoCity();
    // Deneme şehrinin hazır olayları torbadan çekilmez: sayılmaz, yer açmak için kalkar
    const gorulen = new Set<number>(w.events.list.map((e) => e.id)); const dizi: string[] = [];
    for (let k = 0; k < 9000 && dizi.length < 10; k++) {
      w.step();
      // hasar depremden gelir, torbadan değil
      for (const e of w.events.list) if (!gorulen.has(e.id)) { gorulen.add(e.id); if (e.tur !== 'hasar') dizi.push(e.tur); }
      w.events.list.length = 0;
    }
    expect(dizi.length).toBe(10);
    expect(new Set(dizi).size).toBe(10);
  }, 30000);

  it('sorun görevi geçilebilir; geçilen görev hafızaya girer, kayıtta kalır', () => {
    const w = buildDemoCity();
    w.missions.index = GOREVLER.length;
    for (let k = 0; k < 600 && !w.missions.gecilebilir(); k++) w.step();
    const once = w.missions.view(w)!;
    expect(once.gec).toBe(true);
    expect(w.missions.gec()).toBe(true);
    expect(w.missions.son.length).toBe(1);
    expect(w.missions.view(w)!.mola).toBeTruthy();
    expect(World.fromSave(JSON.parse(JSON.stringify(w.toSave()))).missions.son).toEqual(w.missions.son);
  }, 30000);

  it('son görevler en çok MOLA.hafiza kadar tutulur', () => {
    const m = new Missions();
    const hatirla = (x: SorunGorev) => (m as unknown as { hatirla(x: SorunGorev): void }).hatirla(x);
    for (const t of ['su', 'elektrik', 'trafik', 'butce', 'trafik'] as const) hatirla(p(t, t));
    expect(m.son).toEqual(['elektrik', 'butce', 'trafik'].slice(-MOLA.hafiza));
  });

  it('okul ile hastane ayrı görev sayılır, iki su görevi aynı', () => {
    expect(gorevAnahtari(p('sorun-okul', 'hizmet'))).not.toBe(gorevAnahtari(p('sorun-hastane', 'hizmet')));
    expect(gorevAnahtari(p('a', 'su'))).toBe(gorevAnahtari(p('b', 'su')));
  });

  it('günlükte aynı satır ay içinde bir kez yazılır', () => {
    const g = { satirlar: [] } as unknown as Gunluk;
    gunlugeYaz(g, ['🏡', 'a']); gunlugeYaz(g, ['🔥', 'b']); gunlugeYaz(g, ['🏡', 'a']);
    expect(g.satirlar).toEqual([['🔥', 'b'], ['🏡', 'a']]);
  });
});
