import { describe, expect, it } from 'vitest';
import { World } from '../src/sim/world';
import { GEMI, GEMI_METIN } from '../src/data/gemi';

/** Bütçeli (simülasyon) modda ada haritası. */
function yeni(): World { const w = new World(42, 64, { map: 'ada' }); w.mode = 'simulasyon'; return w; }

/** Gemi trafiğini hızlı ilerlet: her adım bir oyun saati. */
function saatler(w: World, n: number): void {
  for (let h = 0; h < n; h++) { w.gemi.saat(w); w.gemi.adim(w, 1); }
}

/** Liman kurulabilen ilk kıyı yeri (gemi yoluna bağlı). */
function limanKur(w: World): boolean {
  w.rekor = 1000; // liman nüfus 150'de açılır
  for (let j = 1; j < w.size - 2; j++) for (let i = 1; i < w.size - 2; i++)
    if (!w.serviceWhy(i, j, 'liman') && w.placeService(i, j, 'liman')) return true;
  return false;
}

describe('ticaret gemileri (Not 74)', () => {
  it('ada ve İstanbul haritasında kenardan kenara gemi yolu var, vadide yok', () => {
    for (const map of ['ada', 'istanbul'] as const) {
      const w = new World(42, 64, { map });
      w.gemi.guncelle(w);
      expect(w.gemi.yol?.length ?? 0, map).toBeGreaterThanOrEqual(GEMI.enKisa);
    }
    const v = new World(42, 64, { map: 'vadi' });
    v.gemi.guncelle(v);
    expect(v.gemi.yol).toBeNull();
    expect(v.serviceWhy(10, 10, 'liman')).not.toBeNull();
  });

  it('geçen gemi bütçeye para katar ve ilk geçişte haber verir', () => {
    const w = yeni();
    const once = w.money;
    saatler(w, GEMI.aralikSaat + 40);
    expect(w.money).toBeGreaterThanOrEqual(once + GEMI.gecis);
    expect(w.gemiHaber.ilk).toBe(true);
    expect(w.events.news.some((n) => n.text === GEMI_METIN.haberIlk)).toBe(true);
    expect(w.budgetPerDay().gemi).toBeGreaterThan(0);
  });

  it('liman yalnızca gemi yoluna bağlı kıyıya kurulur; gemi limana uğrar, mal ve daha çok para getirir', () => {
    const w = yeni();
    expect(limanKur(w)).toBe(true);
    const malOnce = w.ham.mal;
    let ugradi = false;
    for (let h = 0; h < GEMI.aralikSaat + 60 && !ugradi; h++) { w.gemi.saat(w); w.gemi.adim(w, 1); ugradi = w.gemi.malSaat > 0; }
    expect(ugradi).toBe(true);
    (w as unknown as { updateStats(): void }).updateStats();
    expect(w.ham.mal).toBeGreaterThanOrEqual(malOnce + GEMI.limanMal);
    saatler(w, 60);
    expect(w.gemiHaber.liman).toBe(true);
    expect(w.budgetPerDay().gemi).toBe((24 / GEMI.aralikSaat) * GEMI.liman);
  });

  it('kayıt ilk gemi haberini saklar', () => {
    const w = yeni();
    saatler(w, GEMI.aralikSaat + 40);
    const y = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    expect(y.gemiHaber.ilk).toBe(true);
  });
});
