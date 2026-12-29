import type { HizmetId, Kaynak } from './hizmetler';
import type { Eylem } from './eylem';
import { HAZIRLIK, TOPLANMA } from './suslar';

/** Görevlerin baktığı şehir bilgisi (World bunu karşılar; veri dosyası World'ü bilmez). */
export interface GorevDunyasi {
  population: number;
  jobs: number;
  supply: Record<Kaynak, { uretim: number; tuketim: number }>;
  traffic: { score: number; connected: boolean; roadCount: number; cars: { length: number } };
  serviceCount(id: HizmetId): number;
  decorCount: number;
  isUnlocked(kind: 'hizmet', id: HizmetId): boolean;
}

export interface Gorev {
  id: string;
  ikon: string;
  /** Görev metni; {n} hedefle değiştirilir (sim yardımında hedef büyüyebilir). */
  metin: string;
  /** Okunan hali (metinde sayı varsa): sabit cümle, seslendirme kaydına uygun. Kartta yine `metin` görünür. */
  soz?: string;
  /** Neden bu görev (Not 32): kısa, şehrin derdini anlatan cümle. */
  neden?: string;
  /** Şimdiki ilerleme (hedefle karşılaştırılır). */
  olc: (w: GorevDunyasi) => number;
  hedef: number;
  /** Sim yardımında (daha zor) hedef. */
  hedefSim?: number;
  /** Görev şehir bu duruma gelince açılır (Not 32: şehirden doğan görev). Yoksa hemen. */
  kosul?: (w: GorevDunyasi) => boolean;
  /** Koşul bu kadar saniye kesintisiz sağlanmalı (ör. trafik). */
  tut?: number;
  tutSim?: number;
  /** İlerleme yüzde olarak gösterilsin. */
  yuzde?: boolean;
  /** Bütçeli modda ödül. */
  odul: number;
  /** Arcade yardımda "Götür" (Not 30). */
  eylem?: Eylem;
}

const oran = (s: { uretim: number; tuketim: number }) => (s.tuketim > 0 ? Math.min(1, s.uretim / s.tuketim) : 0);
const nufus = (n: number) => (w: GorevDunyasi) => w.population >= n;

/**
 * Hikâye sırasıyla görevler (Not 32). Aynı anda tek görev: küçük çocuk için ne yapacağı hep belli.
 * Bir görev koşulu (kosul) gelince açılır; açıldığında zaten yapılmışsa sessizce geçilir.
 * Öğretici görevlerden sonra her görevin ardından mola gelir (MOLA).
 */
export const GOREVLER: Gorev[] = [
  { id: 'yol', ikon: '🛣️', metin: '{n} kare yol yap', soz: 'Yol yap. Alttaki çubuk dolunca görev biter', neden: 'Şehre gelecek insanların önce yola ihtiyacı var', olc: (w) => w.traffic.roadCount, hedef: 10, hedefSim: 15, odul: 300, eylem: { arac: 'yol', yol: 1 } },
  { id: 'ilk', ikon: '🏠', metin: 'Yolun yanına ev boya, ilk {n} kişi gelsin', soz: 'Yolun yanına ev boya, ilk komşular gelsin', neden: 'Yol hazır, şimdi oturacak ev lazım', olc: (w) => w.population, hedef: 20, odul: 300, eylem: { arac: 'konut' } },
  { id: 'su', ikon: '💧', metin: 'Bir su kulesi kur', neden: 'Yeni gelenler susadı, evlere su gitmeli', olc: (w) => w.serviceCount('sukulesi') + w.serviceCount('aritma'), hedef: 1, odul: 300, eylem: { arac: 'hizmet', hizmet: 'sukulesi' } },
  { id: 'elektrik', ikon: '⚡', metin: 'Bir rüzgâr gülü kur', neden: 'Akşam oldu, evlerin ışığı yanmıyor', olc: (w) => w.serviceCount('ruzgar') + w.serviceCount('gunes') + w.serviceCount('santral'), hedef: 1, odul: 300, eylem: { arac: 'hizmet', hizmet: 'ruzgar' } },
  { id: 'is', ikon: '🏪', metin: 'Dükkân ve fabrika boya, {n} kişi çalışsın', soz: 'Dükkân ve fabrika boya, insanlar çalışsın', neden: 'Evlerdekiler iş arıyor', kosul: nufus(20), olc: (w) => w.jobs, hedef: 30, hedefSim: 50, odul: 400, eylem: { arac: 'ticaret' } },
  { id: 'nufus100', ikon: '👥', metin: 'Şehrine {n} kişi getir', soz: 'Şehrine daha çok insan getir', neden: 'İş var, ev var: şehrin büyüyebilir', olc: (w) => w.population, hedef: 100, odul: 500, eylem: { arac: 'konut' } },
  { id: 'okul', ikon: '🎒', metin: 'Çocuklar için ilkokul kur', neden: 'Şehirde çocuklar çoğaldı, okula gitmek istiyorlar', kosul: nufus(60), olc: (w) => w.serviceCount('okul'), hedef: 1, odul: 400, eylem: { arac: 'hizmet', hizmet: 'okul' } },
  { id: 'suHerkese', ikon: '💧', metin: 'Tüm evlere su ulaştır', neden: 'Şehir büyüdü, su kulesi yetmiyor', olc: (w) => Math.floor(oran(w.supply.su) * 100), hedef: 100, yuzde: true, odul: 500, eylem: { arac: 'hizmet', hizmet: 'sukulesi' } },
  { id: 'park', ikon: '🌳', metin: '{n} park kur', soz: 'Birkaç park kur', neden: 'Çocuklar oynayacak yer istiyor', kosul: nufus(80), olc: (w) => w.serviceCount('park'), hedef: 3, hedefSim: 4, odul: 400, eylem: { arac: 'hizmet', hizmet: 'park' } },
  { id: 'sus', ikon: '🌷', metin: 'Parkının çevresini süsle: {n} çiçek, bank ya da lamba koy', soz: 'Parkının çevresini çiçek, bank ya da lambayla süsle', neden: 'Park güzel ama biraz çıplak', kosul: (w) => w.serviceCount('park') > 0, olc: (w) => w.decorCount, hedef: 8, hedefSim: 12, odul: 200, eylem: { arac: 'sus', sus: 'cicek' } },
  {
    id: 'trafik', ikon: '🚦', metin: 'Trafiği yeşile çevir ({n} saniye 🙂)', soz: 'Trafiği yeşile çevir ve bir süre öyle tut', neden: 'Arabalar çoğaldı, yollarda kuyruk başladı',
    kosul: (w) => w.traffic.cars.length >= 10,
    olc: (w) => (w.traffic.cars.length >= 10 && w.traffic.score > 0.75 ? 1 : 0), hedef: 1, tut: 30, tutSim: 60, odul: 600, eylem: { arac: 'kavsak', kavsak: 1 },
  },
  { id: 'nufus250', ikon: '👥', metin: 'Şehrine {n} kişi getir', soz: 'Şehrine daha çok insan getir', neden: 'Şehrin adı duyuldu, taşınmak isteyenler var', olc: (w) => w.population, hedef: 250, odul: 800, eylem: { arac: 'konut' } },
  { id: 'elektrikHerkese', ikon: '⚡', metin: 'Tüm evlere elektrik ulaştır', neden: 'Bazı evler akşamları karanlıkta kalıyor', olc: (w) => Math.floor(oran(w.supply.elektrik) * 100), hedef: 100, yuzde: true, odul: 600, eylem: { arac: 'hizmet', hizmet: 'ruzgar' } },
  { id: 'dis', ikon: '🔗', metin: 'Bir yolu haritanın kenarına uzat, şehri dışarıya bağla', neden: 'Başka şehirlerden misafir gelmek istiyor', kosul: nufus(200), olc: (w) => (w.traffic.connected ? 1 : 0), hedef: 1, odul: 500, eylem: { arac: 'yol', yol: 2 } },
  { id: 'nufus500', ikon: '👥', metin: 'Şehrine {n} kişi getir', soz: 'Şehrine daha çok insan getir', neden: 'Şehrin dışarıya bağlandı, yeni aileler geliyor', olc: (w) => w.population, hedef: 500, odul: 1000, eylem: { arac: 'konut' } },
  { id: 'lunapark', ikon: '🎡', metin: 'Bir lunapark kur', neden: 'Büyük şehrin büyük eğlencesi olmalı', kosul: (w) => w.isUnlocked('hizmet', 'lunapark'), olc: (w) => w.serviceCount('lunapark'), hedef: 1, odul: 1000, eylem: { arac: 'hizmet', hizmet: 'lunapark' } },
  { id: 'nufus1000', ikon: '🏙️', metin: 'Şehrine {n} kişi getir', soz: 'Şehrine daha çok insan getir', neden: 'Şehrin kocaman olmaya hazır', olc: (w) => w.population, hedef: 1000, odul: 2000, eylem: { arac: 'konut' } },
];

/**
 * Görevler arası mola (Not 32): öğretici görevlerden sonra bir görev bitince yeni görev hemen gelmez,
 * çocuk biraz kendi kurar. Süre gerçek saniye (bir oyun günü 360 sn). Sim yardımında daha uzun.
 */
export const MOLA = {
  arcade: 90,
  sim: 240,
  /** SORULAR 155: kayıtlı şehir açılınca ilk sorun görevi bu kadar saniye sonra gelir. */
  acilis: 10,
  /** SORULAR 157: son bu kadar görev hemen tekrar gelmez... */
  hafiza: 3,
  /** ...ama bu kadar saniye sonra unutulur (gerçek sorun uzun süre gizli kalmasın). */
  unut: 300,
  /** İlk bu kadar görev öğretici: aralarında mola yok. */
  ogretici: 4,
  ikon: '🙂',
  metin: 'Şehrinin tadını çıkar',
  neden: 'Yeni görev biraz sonra gelecek. Bu arada istediğini kur!',
  /** Koşulu bekleyen görev için (şehir henüz hazır değil). */
  bekle: 'Şehrin büyüdükçe yeni görev gelecek. Bu arada istediğini kur!',
};

// ---------- Sorun görevleri (Not 21) ----------

export type SorunTuru = 'su' | 'elektrik' | 'hizmet' | 'trafik' | 'butce' | 'tanitim' | 'buyume' | 'talep' | 'istek';

/** Bina hangi ihtiyaç için ne kursun (sorun görevi metni). */
const COZUM: Record<string, string> = {
  egitim: 'yakına okul kur', saglik: 'yakına sağlık ocağı kur', hastane: 'hastane kur', guvenlik: 'karakol kur', yangin: 'itfaiye kur',
  mutluluk: 'park kur ya da süsle', ekonomi: 'yakına banka, postane ya da kargo deposu kur',
  gida: 'tarla, fırın ve market kur (yetmiyorsa bir tane daha)',
  hammadde: 'taş ocağı ya da maden kur',
  mal: 'fabrikaların ham maddesi olsun ya da daha çok fabrika boya',
  paket: 'kargo deposuna dokun, kamyonet ekle ya da yakına yeni depo kur',
};
const BEKLEYEN_AD: Record<string, string> = {
  egitim: 'okul', saglik: 'sağlık ocağı', hastane: 'hastane', guvenlik: 'karakol', yangin: 'itfaiye', mutluluk: 'park', ekonomi: 'banka', gida: 'ekmek', hammadde: 'ham madde', mal: 'mal', paket: 'paket',
};

/** Not 135: görev bitince okunan cümlenin başı (ardından görevin sayısız okunan hâli). */
export const GOREV_TAMAM = 'Görev tamam!';

export const SORUN = {
  /** Kaynak bu oranın altındaysa sorun. */
  kaynakEsik: 0.98,
  /** Bu kadar bina aynı hizmeti bekliyorsa sorun. */
  enAzBekleyen: 6,
  /** Bekleyenlerin bu kadarı kalsa da görev biter (hepsi değil: kenar mahalleler). */
  kalabilir: 0.2,
  /** 📍 bu yarıçapta (kare) en çok bekleyeni olan yeri gösterir; tek okul hepsine yetişsin. */
  mahalle: 6,
  trafikEsik: 0.6,
  odul: 500,
  metin: {
    su: 'Su yetmiyor! Bazı evler susuz: su kulesi ya da arıtma kur',
    elektrik: 'Elektrik yetmiyor! Rüzgâr gülü ya da güneş paneli kur',
    trafik: 'Trafik sıkıştı! 🚗 yüzüne dokun, danışman nereyi düzelteceğini söylesin',
    butce: 'Kasa eriyor! Vergiyi biraz artır ya da bakımı pahalı binaları azalt',
  },
  bekleyen: (n: number, need: string) => `${n} bina büyümek için ${BEKLEYEN_AD[need] ?? need} bekliyor: ${COZUM[need] ?? 'hizmet kur'}`,
  buyu: (n: number) => `Şehrin harika! Büyümeye devam: ${n.toLocaleString('tr-TR')} kişiye ulaş`,
  /** Not 135: okunan hâller (sayısız; her ihtiyaç için ayrı sabit cümle ki kaydı olsun). */
  bekleyenSoz: Object.fromEntries(Object.keys(BEKLEYEN_AD).map((k) => [k, `Bazı binalar büyümek için ${BEKLEYEN_AD[k]} bekliyor: ${COZUM[k] ?? 'hizmet kur'}`])) as Record<string, string>,
  buyuSoz: 'Şehrin harika! Büyümeye devam, daha çok insan getir',
};

/** Yeni özellik tanıtımı: kilidi açılınca (ya da serbest oyunda o nüfusa gelince), kullanılmadıysa bir kez. */
export interface TanitimDunyasi {
  readonly cag: string;
  /** SORULAR 270: ilk sarsıntı yaşandı mı, toplanma alanına yürüyebilen ev payı. */
  readonly sarsintiGordu: boolean;
  readonly hazirlikPayi: number;
  readonly uzay: { asama: number; pay: number | null; gokte: boolean };
  serviceCount(id: HizmetId): number;
  railNet: { activeLines: { kind: number }[] };
  cables: unknown[];
  katliCount(): number;
  tunnels: Uint8Array;
  /** Not 130: haritada karlı kare var mı (kayak merkezi kurulabilir mi). */
  karVar(): boolean;
  /** SORULAR 169: birbirine bağlı otobüs duraklarının turları. */
  otobusTurlari(): number[][];
}
export interface Tanitim extends Omit<Gorev, 'olc'> {
  kilit: ['ray' | 'hizmet' | 'kavsak' | 'yol', HizmetId | number];
  olc: (w: TanitimDunyasi) => number;
  /** Not 130: haritada uygun yer yoksa görev hiç çıkmaz (çıkmaza girmesin). */
  uygun?: (w: TanitimDunyasi) => boolean;
}
const hat = (kind: number) => (w: TanitimDunyasi) => (w.railNet.activeLines.some((l) => l.kind === kind) ? 1 : 0);
/** Not 130: tanıtım görevini geçme (ödülsüz, sonra yine gelmez). */
export const GOREV_GEC = { ad: 'Şimdilik geç', ikon: '⏭️', haber: 'Tamam, bu görevi şimdilik geçtik. İstersen sonra kendin kurarsın.' };

export const TANITIMLAR: Tanitim[] = [
  { id: 'tanit-tramvay', kilit: ['ray', 2], ikon: '🚋', metin: 'Yeni: tramvay! Bir yolun üstüne tramvay çiz, iki durak koy', olc: hat(2), hedef: 1, odul: 400 },
  { id: 'tanit-otobus', kilit: ['yol', 11], ikon: '🚏', metin: 'Yeni: otobüs durağı! Yola iki durak koy, biri evlerin, biri dükkânların yanında olsun', uygun: (w) => w.serviceCount('belediye') > 0, olc: (w) => (w.otobusTurlari().length ? 1 : 0), hedef: 1, odul: 300 },
  { id: 'tanit-tren', kilit: ['ray', 1], ikon: '🚆', metin: 'Yeni: tren! Mahalleler arasına tren yolu çiz, iki durak koy', olc: hat(1), hedef: 1, odul: 600 },
  { id: 'tanit-metro', kilit: ['ray', 3], ikon: '🚇', metin: 'Yeni: metro! Evlerin altından metro çiz, iki durak koy', olc: hat(3), hedef: 1, odul: 800 },
  { id: 'tanit-katli', kilit: ['kavsak', 3], ikon: '🌉', metin: 'Yeni: katlı kavşak! En kalabalık kavşağa köprü kur', olc: (w) => w.katliCount(), hedef: 1, odul: 600 },
  { id: 'tanit-teleferik', kilit: ['ray', 5], ikon: '🚡', metin: 'Yeni: teleferik! Yolun yanından tepeye teleferik çek', olc: (w) => w.cables.length, hedef: 1, odul: 800 },
  { id: 'tanit-gida', kilit: ['hizmet', 'market'], ikon: '🍞', metin: 'Yeni: ekmek! Tarla köyde buğday yetiştirir, fırın ekmek yapar, market evlere satar. Köy için kırsal bölge çiz, sonra üçünü de kur', olc: (w) => (['tarla', 'firin', 'market'] as const).filter((h) => w.serviceCount(h) > 0).length, hedef: 3, odul: 500 },
  { id: 'tanit-kayak', kilit: ['hizmet', 'kayak'], ikon: '⛷️', metin: 'Yeni: kayak merkezi! Karlı dağa kur, teleferikle bağla', uygun: (w) => w.karVar(), olc: (w) => w.serviceCount('kayak'), hedef: 1, odul: 800 },
  { id: 'tanit-teknoloji', kilit: ['hizmet', 'teknoloji'], ikon: '🔬', metin: 'Yeni: teknoloji merkezi! Kur ve şehrin ilk uydusunu yapmaya başla', uygun: (w) => w.cag === 'gunumuz' && w.serviceCount('universite') > 0, olc: (w) => (w.uzay.asama || w.uzay.pay !== null ? 1 : 0), hedef: 1, odul: 1000 },
  { id: 'tanit-toplanma', kilit: ['yol', 1], ikon: '👪', metin: 'Evlerin yakınında açık bir yere toplanma tabelası koy', neden: 'Sarsıntıdan sonra insanlar nerede buluşacağını bilmek istiyor', uygun: (w) => HAZIRLIK.acik && w.sarsintiGordu && TOPLANMA.acik && TOPLANMA.caglar.includes(w.cag as never), olc: (w) => (w.hazirlikPayi > 0 ? 1 : 0), hedef: 1, odul: 400, eylem: { arac: 'sus', sus: 'toplanma' } },
  { id: 'tanit-firlatma', kilit: ['hizmet', 'firlatma'], ikon: '🚀', metin: 'Uydun hazır! Fırlatma rampası kur ve uyduyu uzaya gönder', uygun: (w) => w.uzay.asama >= 3, olc: (w) => (w.uzay.gokte ? 1 : 0), hedef: 1, odul: 800 },
];
