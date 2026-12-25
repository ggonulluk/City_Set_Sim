import type { HavaTur } from './hava';

/**
 * Teknoloji merkezi ve uydu (SORULAR 207, docs/plan-uzay.md). 1. adım: uydu üç aşamada yapılır.
 * Aşamayı çocuk başlatır; başlayan aşama yarıda kesilmez, eksik varsa bekler. İlerleme geri gitmez.
 */
export type AsamaId = 'tasarim' | 'montaj' | 'deneme';
export const ASAMALAR: readonly AsamaId[] = ['tasarim', 'montaj', 'deneme'];

export const UZAY = {
  /** Bir aşamanın bedeli (yalnızca bütçeli oyunda) ve süresi (oyun saati; 24 = bir ay). Küçük yaşta yarısı. */
  bedel: 2000,
  saat: 24,
  saatKucuk: 12,
};

/** Kalkış (gerçek saniye): geri sayım, motorun çalıştığı an, kamera ve bitiş; kaybol: roketin göründüğü en büyük yükseklik. */
export const FIRLATMA = { sayim: 5, atesle: 3, sure: 13, kaybol: 34, yakin: 9.5, uzak: 19, saatBas: 7, saatSon: 19 };

/** Gece şehrin üstünden geçiş (oyun saati; 1,5 saat yaklaşık 22 saniye). uzak: ortadan iki yana kaç kare. */
export const UYDU_GECIS = { bas: 21, sure: 1.5, uzak: 38, yukseklik: 9 };

/** Uydunun rengi (kayda sırası yazılır). */
export const UYDU_RENK: readonly { ad: string; renk: string }[] = [
  { ad: 'Turuncu', renk: '#ff9f3a' },
  { ad: 'Mavi', renk: '#3f8fe0' },
  { ad: 'Yeşil', renk: '#46a95c' },
];

export type UzayEngel = 'yol' | 'universite' | 'elektrik';
export type RampaEngel = 'uydu' | 'yol' | 'gece' | 'yagis';

/** Okunur: sayı yok, kodda birleştirilmez. */
export const UZAY_METIN = {
  haber: '🔬 Teknoloji merkezi açıldı! Burada şehrimizin ilk uydusunu yapacağız.',
  sirada: {
    tasarim: 'Önce uyduyu kâğıda çizelim. Mühendisler hazır!',
    montaj: 'Çizim bitti. Şimdi parçaları birleştirelim!',
    deneme: 'Parçalar takıldı. Göndermeden önce deneyelim!',
  } as Record<AsamaId, string>,
  suruyor: {
    tasarim: 'Mühendisler uyduyu çiziyor.',
    montaj: 'Parçalar tek tek takılıyor.',
    deneme: 'Uydu sallanıyor, ısınıyor, soğuyor. Bakalım dayanacak mı?',
  } as Record<AsamaId, string>,
  bitti: {
    tasarim: 'Uydunun çizimi bitti! Montaj için teknoloji merkezine dokun.',
    montaj: 'Uydunun parçaları takıldı! Denemek için teknoloji merkezine dokun.',
    deneme: 'Denemede gevşek bir vida bulduk ve sıktık. Önce denemek iyi fikirmiş!',
  } as Record<AsamaId, string>,
  hazir: 'Uydumuz hazır! Şimdi ona bir fırlatma rampası kur.',
  rampada: 'Uydumuz hazır! Roket rampada bekliyor. Rampaya dokun!',
  rampa: {
    uydu: 'Roket uyduyu bekliyor. Önce teknoloji merkezinde uyduyu bitirelim.',
    yol: 'Rampaya yol gelmiyor. Yola bağlayınca roketi gönderebiliriz.',
    gece: 'Şimdi karanlık. Sabah olunca fırlatabiliriz.',
    yagis: 'Hava uygun değil. Yağış dinince fırlatabiliriz.',
  } as Record<RampaEngel, string>,
  hazirMisin: 'Roket hazır, gökyüzü uygun. Geri sayımı sen başlat!',
  sayim: 'Geri sayım başlıyor!',
  yolda: 'Uydumuz gökyüzünde! Artık dünyanın çevresinde dönüyor. Bunu sen başardın!',
  gokte: 'Uydumuz gökyüzünde, dünyanın çevresinde dönüyor.',
  gorevde: 'Uydumuz iş başında! Hava tahmini ve şehrin fotoğrafı teknoloji merkezinde.',
  tahmin: {
    acik: 'Uydu bakıyor. Sırada açık hava var.',
    bulutlu: 'Uydu bakıyor. Sırada bulutlar var.',
    yagmur: 'Uydu bakıyor. Sırada yağmur var!',
    kar: 'Uydu bakıyor. Sırada kar var!',
  } as Record<HavaTur, string>,
  havaKapali: 'Hava olayları kapalı, tahmin edecek bir şey yok. Onları Ayarlar’dan açabilirsin.',
  kurak: 'Uydumuz gördü: gelecek ay kurak geçecek. Şimdiden su biriktirelim! Yağmur suyu deposu işe yarar.',
  kurakYok: 'Gelecek ay kuraklık görünmüyor.',
  gecis: 'Bak, bu bizim uydumuz! Şehrimizin üstünden geçiyor.',
  foto: 'Uydu şehrimizin fotoğrafını çekti. Albümünde duruyor.',
  engel: {
    yol: 'Merkeze yol gelmiyor. Yola bağlanınca çalışma başlar.',
    universite: 'Mühendisler üniversitede yetişir. Üniversite olunca çalışma sürer.',
    elektrik: 'Merkeze elektrik yetmiyor. Elektrik gelince çalışma sürer.',
  } as Record<UzayEngel, string>,
  para: 'Bu aşama için kasada yeterli para yok. Biraz biriktir, uydu seni bekler.',
  renkSec: 'Uydunun rengini seç.',
};

/** Yalnızca ekranda. */
export const UZAY_KART = {
  baslik: '🛰️ İlk uydumuz',
  asama: { tasarim: '📐 Tasarım', montaj: '🔧 Montaj', deneme: '🔍 Deneme' } as Record<AsamaId, string>,
  basla: (a: AsamaId, bedel: number) => `▶ ${UZAY_KART.asama[a]}${bedel ? ` · 🪙${bedel.toLocaleString('tr-TR')}` : ''}`,
  tahmin: '🌦️ Hava tahmini',
  simdi: 'Şimdi',
  /** Günün dört dilimi: 0-6, 6-12, 12-18, 18-24. */
  dilim: ['Gece', 'Sabah', 'Öğlen', 'Akşam'],
  havaIkon: { acik: '☀️', bulutlu: '⛅', yagmur: '🌧️', kar: '🌨️' } as Record<HavaTur, string>,
  havaAd: { acik: 'açık', bulutlu: 'bulutlu', yagmur: 'yağmur', kar: 'kar' } as Record<HavaTur, string>,
  geceIkon: '🌙',
  foto: '📷 Uydudan fotoğraf çek',
  merkez: '🔬 Merkeze git',
  sayimDugme: '🚀 Geri sayımı başlat',
  kalkis: '🚀 Kalkış!',
  sart: { uydu: 'Uydu', yol: 'Yol', gok: 'Gökyüzü' },
  gokteGunluk: 'İlk uydumuzu uzaya gönderdik',
  gunluk: { tasarim: 'İlk uydumuzun çizimi bitti', montaj: 'İlk uydumuzun parçaları takıldı', deneme: 'İlk uydumuz denemeyi geçti, uçmaya hazır' } as Record<AsamaId, string>,
};
