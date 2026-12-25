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

/** Uydunun rengi (kayda sırası yazılır). */
export const UYDU_RENK: readonly { ad: string; renk: string }[] = [
  { ad: 'Turuncu', renk: '#ff9f3a' },
  { ad: 'Mavi', renk: '#3f8fe0' },
  { ad: 'Yeşil', renk: '#46a95c' },
];

export type UzayEngel = 'yol' | 'universite' | 'elektrik';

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
  hazir: 'Uydumuz hazır! Merkezde uçacağı günü bekliyor.',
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
  gunluk: { tasarim: 'İlk uydumuzun çizimi bitti', montaj: 'İlk uydumuzun parçaları takıldı', deneme: 'İlk uydumuz denemeyi geçti, uçmaya hazır' } as Record<AsamaId, string>,
};
