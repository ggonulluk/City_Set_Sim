import type { HizmetId, Kaynak } from './hizmetler';
import type { Eylem } from './eylem';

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
  /** Arcade yardımda "Götür" (Not 30). */
  eylem?: Eylem;
}

const oran = (s: { uretim: number; tuketim: number }) => (s.tuketim > 0 ? Math.min(1, s.uretim / s.tuketim) : 0);

/**
 * Sırayla açılan görevler. Aynı anda tek görev: küçük çocuk için ne yapacağı hep belli.
 * Önceden yapılmış görev hemen tamamlanır, sıradakine geçilir.
 */
export const GOREVLER: Gorev[] = [
  { id: 'yol', ikon: '🛣️', metin: '10 kare yol yap', olc: (w) => w.traffic.roadCount, hedef: 10, odul: 300, eylem: { arac: 'yol', yol: 1 } },
  { id: 'ilk', ikon: '🏠', metin: 'Yolun yanına ev boya, ilk 20 kişi gelsin', olc: (w) => w.population, hedef: 20, odul: 300, eylem: { arac: 'konut' } },
  { id: 'su', ikon: '💧', metin: 'Bir su kulesi kur', olc: (w) => w.serviceCount('sukulesi') + w.serviceCount('aritma'), hedef: 1, odul: 300, eylem: { arac: 'hizmet', hizmet: 'sukulesi' } },
  { id: 'elektrik', ikon: '⚡', metin: 'Bir rüzgâr gülü kur', olc: (w) => w.serviceCount('ruzgar') + w.serviceCount('gunes'), hedef: 1, odul: 300, eylem: { arac: 'hizmet', hizmet: 'ruzgar' } },
  { id: 'is', ikon: '🏪', metin: 'Dükkân ve fabrika boya, 30 kişi çalışsın', olc: (w) => w.jobs, hedef: 30, odul: 400, eylem: { arac: 'ticaret' } },
  { id: 'nufus100', ikon: '👥', metin: 'Şehrine 100 kişi getir', olc: (w) => w.population, hedef: 100, odul: 500, eylem: { arac: 'konut' } },
  { id: 'okul', ikon: '🎒', metin: 'Çocuklar için ilkokul kur', olc: (w) => w.serviceCount('okul'), hedef: 1, odul: 400, eylem: { arac: 'hizmet', hizmet: 'okul' } },
  { id: 'suHerkese', ikon: '💧', metin: 'Tüm evlere su ulaştır', olc: (w) => Math.floor(oran(w.supply.su) * 100), hedef: 100, yuzde: true, odul: 500, eylem: { arac: 'hizmet', hizmet: 'sukulesi' } },
  { id: 'park', ikon: '🌳', metin: '3 park kur', olc: (w) => w.serviceCount('park'), hedef: 3, odul: 400, eylem: { arac: 'hizmet', hizmet: 'park' } },
  { id: 'sus', ikon: '🌷', metin: 'Parkının çevresini süsle: 8 çiçek, bank ya da lamba koy', olc: (w) => w.decorCount, hedef: 8, odul: 200, eylem: { arac: 'sus', sus: 'cicek' } },
  {
    id: 'trafik', ikon: '🚦', metin: 'Trafiği yeşile çevir (30 saniye 🙂)',
    olc: (w) => (w.traffic.cars.length >= 10 && w.traffic.score > 0.75 ? 1 : 0), hedef: 1, tut: 30, odul: 600, eylem: { arac: 'kavsak', kavsak: 1 },
  },
  { id: 'nufus250', ikon: '👥', metin: 'Şehrine 250 kişi getir', olc: (w) => w.population, hedef: 250, odul: 800, eylem: { arac: 'konut' } },
  { id: 'elektrikHerkese', ikon: '⚡', metin: 'Tüm evlere elektrik ulaştır', olc: (w) => Math.floor(oran(w.supply.elektrik) * 100), hedef: 100, yuzde: true, odul: 600, eylem: { arac: 'hizmet', hizmet: 'ruzgar' } },
  { id: 'dis', ikon: '🔗', metin: 'Bir yolu haritanın kenarına uzat, şehri dışarıya bağla', olc: (w) => (w.traffic.connected ? 1 : 0), hedef: 1, odul: 500, eylem: { arac: 'yol', yol: 2 } },
  { id: 'nufus500', ikon: '👥', metin: 'Şehrine 500 kişi getir', olc: (w) => w.population, hedef: 500, odul: 1000, eylem: { arac: 'konut' } },
  { id: 'lunapark', ikon: '🎡', metin: 'Bir lunapark kur', olc: (w) => w.serviceCount('lunapark'), hedef: 1, odul: 1000, eylem: { arac: 'hizmet', hizmet: 'lunapark' } },
  { id: 'nufus1000', ikon: '🏙️', metin: 'Şehrine 1.000 kişi getir', olc: (w) => w.population, hedef: 1000, odul: 2000, eylem: { arac: 'konut' } },
];

// ---------- Sorun görevleri (Not 21) ----------

export type SorunTuru = 'su' | 'elektrik' | 'hizmet' | 'trafik' | 'butce' | 'tanitim' | 'buyume';

/** Bina hangi ihtiyaç için ne kursun (sorun görevi metni). */
const COZUM: Record<string, string> = {
  egitim: 'yakına okul kur', saglik: 'hastane kur', guvenlik: 'karakol kur', yangin: 'itfaiye kur',
  mutluluk: 'park kur ya da süsle', ekonomi: 'banka kur',
  gida: 'tarla, fırın ve market kur (yetmiyorsa bir tane daha)',
};
const BEKLEYEN_AD: Record<string, string> = {
  egitim: 'okul', saglik: 'hastane', guvenlik: 'karakol', yangin: 'itfaiye', mutluluk: 'park', ekonomi: 'banka', gida: 'ekmek',
};

export const SORUN = {
  /** Kaynak bu oranın altındaysa sorun. */
  kaynakEsik: 0.98,
  /** Bu kadar bina aynı hizmeti bekliyorsa sorun. */
  enAzBekleyen: 6,
  /** Bekleyenlerin bu kadarı kalsa da görev biter (hepsi değil: kenar mahalleler). */
  kalabilir: 0.2,
  trafikEsik: 0.6,
  /** Zincir sonrası görevler arasında bekleme (saniye). */
  ara: 15,
  odul: 500,
  metin: {
    su: 'Su yetmiyor! Bazı evler susuz: su kulesi ya da arıtma kur',
    elektrik: 'Elektrik yetmiyor! Rüzgâr gülü ya da güneş paneli kur',
    trafik: 'Trafik sıkıştı! 🚗 yüzüne dokun, danışman nereyi düzelteceğini söylesin',
    butce: 'Kasa eriyor! Vergiyi biraz artır ya da bakımı pahalı binaları azalt',
  },
  bekleyen: (n: number, need: string) => `${n} bina büyümek için ${BEKLEYEN_AD[need] ?? need} bekliyor: ${COZUM[need] ?? 'hizmet kur'}`,
  buyu: (n: number) => `Şehrin harika! Büyümeye devam: ${n.toLocaleString('tr-TR')} kişiye ulaş`,
};

/** Yeni özellik tanıtımı: kilidi açılınca (ya da serbest oyunda o nüfusa gelince), kullanılmadıysa bir kez. */
export interface TanitimDunyasi {
  serviceCount(id: HizmetId): number;
  railNet: { activeLines: { kind: number }[] };
  cables: unknown[];
  katliCount(): number;
  tunnels: Uint8Array;
}
export interface Tanitim extends Omit<Gorev, 'olc'> {
  kilit: ['ray' | 'hizmet' | 'kavsak' | 'yol', HizmetId | number];
  olc: (w: TanitimDunyasi) => number;
}
const hat = (kind: number) => (w: TanitimDunyasi) => (w.railNet.activeLines.some((l) => l.kind === kind) ? 1 : 0);
export const TANITIMLAR: Tanitim[] = [
  { id: 'tanit-tramvay', kilit: ['ray', 2], ikon: '🚋', metin: 'Yeni: tramvay! Bir yolun üstüne tramvay çiz, iki durak koy', olc: hat(2), hedef: 1, odul: 400 },
  { id: 'tanit-tren', kilit: ['ray', 1], ikon: '🚆', metin: 'Yeni: tren! Mahalleler arasına tren yolu çiz, iki istasyon koy', olc: hat(1), hedef: 1, odul: 600 },
  { id: 'tanit-metro', kilit: ['ray', 3], ikon: '🚇', metin: 'Yeni: metro! Evlerin altından metro çiz, iki istasyon koy', olc: hat(3), hedef: 1, odul: 800 },
  { id: 'tanit-katli', kilit: ['kavsak', 3], ikon: '🌉', metin: 'Yeni: katlı kavşak! En kalabalık kavşağa köprü kur', olc: (w) => w.katliCount(), hedef: 1, odul: 600 },
  { id: 'tanit-teleferik', kilit: ['ray', 5], ikon: '🚡', metin: 'Yeni: teleferik! Yolun yanından tepeye teleferik çek', olc: (w) => w.cables.length, hedef: 1, odul: 800 },
  { id: 'tanit-gida', kilit: ['hizmet', 'market'], ikon: '🍞', metin: 'Yeni: ekmek! Tarla buğday yetiştirir, fırın ekmek yapar, market evlere satar. Üçünü de kur', olc: (w) => (['tarla', 'firin', 'market'] as const).filter((h) => w.serviceCount(h) > 0).length, hedef: 3, odul: 500 },
  { id: 'tanit-kayak', kilit: ['hizmet', 'kayak'], ikon: '⛷️', metin: 'Yeni: kayak merkezi! Karlı dağa kur, teleferikle bağla', olc: (w) => w.serviceCount('kayak'), hedef: 1, odul: 800 },
];
