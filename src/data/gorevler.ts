import type { HizmetId, Kaynak } from './hizmetler';

/** Görevlerin baktığı şehir bilgisi (World bunu karşılar; veri dosyası World'ü bilmez). */
export interface GorevDunyasi {
  population: number;
  jobs: number;
  supply: Record<Kaynak, { uretim: number; tuketim: number }>;
  traffic: { score: number; connected: boolean; roadCount: number; cars: { length: number } };
  serviceCount(id: HizmetId): number;
  decorCount: number;
}

export interface Gorev {
  id: string;
  ikon: string;
  metin: string;
  /** Şimdiki ilerleme (hedefle karşılaştırılır). */
  olc: (w: GorevDunyasi) => number;
  hedef: number;
  /** Koşul bu kadar saniye kesintisiz sağlanmalı (ör. trafik). */
  tut?: number;
  /** İlerleme yüzde olarak gösterilsin. */
  yuzde?: boolean;
  /** Bütçeli modda ödül. */
  odul: number;
}

const oran = (s: { uretim: number; tuketim: number }) => (s.tuketim > 0 ? Math.min(1, s.uretim / s.tuketim) : 0);

/**
 * Sırayla açılan görevler. Aynı anda tek görev: küçük çocuk için ne yapacağı hep belli.
 * Önceden yapılmış görev hemen tamamlanır, sıradakine geçilir.
 */
export const GOREVLER: Gorev[] = [
  { id: 'yol', ikon: '🛣️', metin: '10 kare yol yap', olc: (w) => w.traffic.roadCount, hedef: 10, odul: 300 },
  { id: 'ilk', ikon: '🏠', metin: 'Yolun yanına ev boya, ilk 20 kişi gelsin', olc: (w) => w.population, hedef: 20, odul: 300 },
  { id: 'su', ikon: '💧', metin: 'Bir su kulesi kur', olc: (w) => w.serviceCount('sukulesi') + w.serviceCount('aritma'), hedef: 1, odul: 300 },
  { id: 'elektrik', ikon: '⚡', metin: 'Bir rüzgâr gülü kur', olc: (w) => w.serviceCount('ruzgar') + w.serviceCount('gunes'), hedef: 1, odul: 300 },
  { id: 'is', ikon: '🏪', metin: 'Dükkân ve fabrika boya, 30 kişi çalışsın', olc: (w) => w.jobs, hedef: 30, odul: 400 },
  { id: 'nufus100', ikon: '👥', metin: 'Şehrine 100 kişi getir', olc: (w) => w.population, hedef: 100, odul: 500 },
  { id: 'okul', ikon: '🎒', metin: 'Çocuklar için ilkokul kur', olc: (w) => w.serviceCount('okul'), hedef: 1, odul: 400 },
  { id: 'suHerkese', ikon: '💧', metin: 'Tüm evlere su ulaştır', olc: (w) => Math.floor(oran(w.supply.su) * 100), hedef: 100, yuzde: true, odul: 500 },
  { id: 'park', ikon: '🌳', metin: '3 park kur', olc: (w) => w.serviceCount('park'), hedef: 3, odul: 400 },
  { id: 'sus', ikon: '🌷', metin: 'Parkının çevresini süsle: 8 çiçek, bank ya da lamba koy', olc: (w) => w.decorCount, hedef: 8, odul: 200 },
  {
    id: 'trafik', ikon: '🚦', metin: 'Trafiği yeşile çevir (30 saniye 🙂)',
    olc: (w) => (w.traffic.cars.length >= 10 && w.traffic.score > 0.75 ? 1 : 0), hedef: 1, tut: 30, odul: 600,
  },
  { id: 'nufus250', ikon: '👥', metin: 'Şehrine 250 kişi getir', olc: (w) => w.population, hedef: 250, odul: 800 },
  { id: 'elektrikHerkese', ikon: '⚡', metin: 'Tüm evlere elektrik ulaştır', olc: (w) => Math.floor(oran(w.supply.elektrik) * 100), hedef: 100, yuzde: true, odul: 600 },
  { id: 'dis', ikon: '🔗', metin: 'Bir yolu haritanın kenarına uzat, şehri dışarıya bağla', olc: (w) => (w.traffic.connected ? 1 : 0), hedef: 1, odul: 500 },
  { id: 'nufus500', ikon: '👥', metin: 'Şehrine 500 kişi getir', olc: (w) => w.population, hedef: 500, odul: 1000 },
  { id: 'lunapark', ikon: '🎡', metin: 'Bir lunapark kur', olc: (w) => w.serviceCount('lunapark'), hedef: 1, odul: 1000 },
  { id: 'nufus1000', ikon: '🏙️', metin: 'Şehrine 1.000 kişi getir', olc: (w) => w.population, hedef: 1000, odul: 2000 },
];
