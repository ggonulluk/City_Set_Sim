import { describe, expect, it } from 'vitest';
import { HARITALAR } from '../src/data/haritalar';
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

describe('Körfezde gemi (SORULAR 317)', () => {
  it.each([96, 128])('İzmir (%i): gemi batıdan girer, içeride döner, batıdan çıkar; liman kurulur', (N) => {
    const w = new World(1, N, { map: 'izmir' });
    w.gemi.guncelle(w);
    const yol = w.gemi.yol!;
    expect(yol).not.toBeNull();
    expect([yol[0] % N, yol[yol.length - 1] % N]).toEqual([0, 0]);
    expect(Math.max(...yol.map((k) => k % N))).toBeGreaterThan(N * 0.45); // körfezin içine kadar
    expect(yol.length - new Set(yol).size).toBeLessThan(yol.length * 0.1); // dönüş gelişin üstünden değil
    expect(yol.every((k, x) => !x || Math.abs((k % N) - (yol[x - 1] % N)) + Math.abs(Math.floor(k / N) - Math.floor(yol[x - 1] / N)) === 1)).toBe(true);
    const yer: [number, number][] = [];
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (!w.serviceWhy(i, j, 'liman')) yer.push([i, j]);
    expect(yer.length).toBeGreaterThan(10);
    w.rekor = 5000; w.money = 1e6;
    const [i, j] = yer.reduce((a, b) => (b[0] > a[0] ? b : a));
    expect(w.placeService(i, j, 'liman')).toBe(true);
    expect(w.gemi.limanlar(w).length).toBe(1);
  });
  it('körfez bayrağı olmayan haritalarda gemi yolu değişmez', () => {
    expect(Object.entries(HARITALAR).filter(([, h]) => h.korfez).map(([id]) => id)).toEqual(['izmir']);
  });
});
