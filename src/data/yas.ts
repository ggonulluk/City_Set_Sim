import type { Mod } from './ekonomi';
import type { Yardim } from './eylem';

/**
 * Yaş aralığı (SORULAR 164): olayların konusunu belirler. Zorluk ayrı ayardır (Yardım);
 * yaş ona yalnızca başlangıç değeri verir, oyuncunun kendi seçimi hep üstündür.
 * Yalnızca küme olarak cihazda saklanır; ad ya da doğum tarihi sorulmaz.
 */
export type Yas = 'kucuk' | 'orta' | 'buyuk';
export const YASLAR: readonly Yas[] = ['kucuk', 'orta', 'buyuk'];

/** Oyuncu kendisi seçmediyse gelen oyun türü: `yasTuru` (data/oyunTuru.ts). */
export const YAS_BASLANGIC: Record<Yas, { yardim: Yardim; mod: Mod }> = {
  kucuk: { yardim: 'arcade', mod: 'serbest' },
  orta: { yardim: 'arcade', mod: 'simulasyon' },
  buyuk: { yardim: 'sim', mod: 'simulasyon' },
};

/** Bu kümeye geçerken ebeveyn sorusu çıkar. */
export const YAS_KAPILI: readonly Yas[] = ['buyuk'];

/** Yalnızca ekranda okunur (seslendirilmez). */
export const YAS_METIN = {
  baslik: 'Yaş',
  soru: 'Kim oynuyor?',
  haritaSoru: '👋 Kim oynuyor?',
  soruAlt: 'Olaylar yaşına göre gelsin',
  sonra: 'Bunu sonra ⚙️ Ayarlar’dan değiştirebilirsin.',
  sec: '👋 Kim oynuyor? Yaşını seç',
  secilmedi: 'Henüz seçilmedi: olaylar en küçük yaşa göre geliyor.',
  geri: '‹ Geri',
  ikon: { kucuk: '🧸', orta: '🚲', buyuk: '🏙️' } as Record<Yas, string>,
  ad: { kucuk: '5-8 yaş', orta: '9-11 yaş', buyuk: '12 yaş ve üstü' } as Record<Yas, string>,
  kisa: { kucuk: '🧸 5-8', orta: '🚲 9-11', buyuk: '🏙️ 12+' } as Record<Yas, string>,
  kart: {
    kucuk: 'Balonlar, ördekler, komşular',
    orta: 'Bütçe ve biraz daha büyük işler',
    buyuk: 'Daha ciddi olaylar, daha az yardım',
  } as Record<Yas, string>,
  aciklama: {
    kucuk: 'Bütün sevimli olaylar gelir. Önerilen oyun: Serbest Kur.',
    orta: 'Sevimli olaylara kayıp cüzdan ve elektrik kesintisi eklenir. Önerilen oyun: Şehir Başkanı.',
    buyuk: 'Hırsızlık, trafik kazası, fabrikada duman, sahte mesaj gelir; kimse zarar görmez. Balon, uçurtma gibi küçük olaylar gelmez. Yönetici görevleri eklenir. Önerilen oyun: Usta Başkan.',
  } as Record<Yas, string>,
};
