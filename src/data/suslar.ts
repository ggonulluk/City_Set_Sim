import type { Kapsam } from './hizmetler';

/**
 * Süs öğeleri (Peyzaj 5b): tek kareye konan küçük güzellikler.
 * Çevresine az ama toplanan bir katkı verir; parkın yerini tutmaz, onu tamamlar (sınır: SUS_SINIR).
 */
export type SusId = 'lamba' | 'bank' | 'cicek' | 'cali' | 'susAgaci' | 'cesme' | 'oyun' | 'kafe' | 'meydan' | 'kiyi' | 'plaj' | 'gecit';
/** Sıra kayıtta saklanır: yeni öğe hep sona eklenir (düğme sırası SUS_DUGME). */
export const SUS_SIRASI: SusId[] = ['cicek', 'susAgaci', 'cali', 'bank', 'lamba', 'cesme', 'oyun', 'kafe', 'meydan', 'kiyi', 'plaj', 'gecit'];
/** Süs çubuğundaki sıra. */
export const SUS_DUGME: SusId[] = ['cicek', 'susAgaci', 'cali', 'bank', 'lamba', 'gecit', 'meydan', 'cesme', 'oyun', 'kiyi', 'plaj', 'kafe'];

export interface Sus {
  ad: string;
  ikon: string;
  fiyat: number;
  /** Kapsam türü → [yarıçap (kare), güç]. Aynı yerdeki süslerin katkısı toplanır. */
  kapsam: Partial<Record<Kapsam, [number, number]>>;
  /** Patika üstüne de konabilir (kenarına yerleşir). */
  yolda?: boolean;
  /** 'zemin': karenin yer kaplaması (üstüne süs konabilir); 'yol': yol karesine (yaya geçidi). Yoksa tek karelik süs. */
  katman?: 'zemin' | 'yol';
  /** Sürükleyince dikdörtgen alan (yoksa hat). */
  alan?: boolean;
  /** Suya bitişik kareye konur (kıyı, plaj). */
  kiyida?: boolean;
  /** Sürüklerken kaç karede bir konur (lambalar arası boşluk). */
  aralik?: number;
  ipucu: string;
}

export const SUSLAR: Record<SusId, Sus> = {
  cicek: { ad: 'Çiçek', ikon: '🌷', fiyat: 8, kapsam: { mutluluk: [3, 0.05] }, ipucu: 'Çiçek tarhı: rengârenk, çevresini neşelendirir' },
  susAgaci: { ad: 'Süs ağacı', ikon: '🌸', fiyat: 12, kapsam: { mutluluk: [3, 0.05] }, ipucu: 'Süs ağacı: çiçek açan ağaç' },
  cali: { ad: 'Çit', ikon: '🌿', fiyat: 6, kapsam: { mutluluk: [2, 0.03] }, ipucu: 'Bodur çit: bahçeleri ve parkları çevreler' },
  bank: { ad: 'Bank', ikon: '🪑', fiyat: 10, kapsam: { mutluluk: [2, 0.04] }, yolda: true, ipucu: 'Bank: yürüyenler oturup dinlenir. Patikaya da konur' },
  lamba: { ad: 'Lamba', ikon: '💡', fiyat: 15, kapsam: { guvenlik: [3, 0.05], mutluluk: [2, 0.02] }, yolda: true, aralik: 2, ipucu: 'Sokak lambası: gece yolu aydınlatır, güven verir. Yol boyunca sürükle' },
  cesme: { ad: 'Çeşme', ikon: '⛲', fiyat: 60, kapsam: { mutluluk: [5, 0.12] }, ipucu: 'Süs havuzu: meydanların ve parkların ortasına' },
  kafe: { ad: 'Kafe', ikon: '☕', fiyat: 80, kapsam: { mutluluk: [4, 0.08], ekonomi: [3, 0.05] }, ipucu: 'Kafe: masalar ve şemsiyeler. Plajın, meydanın yanına çok yakışır' },
  meydan: { ad: 'Meydan taşı', ikon: '🟫', fiyat: 4, kapsam: { mutluluk: [2, 0.015] }, katman: 'zemin', alan: true, ipucu: 'Taş döşeme: meydan ve kaldırım yap. Üstüne çeşme, bank, çiçek koyabilirsin' },
  kiyi: { ad: 'Kıyı taşı', ikon: '🧱', fiyat: 6, kapsam: { mutluluk: [2, 0.03] }, katman: 'zemin', alan: true, kiyida: true, ipucu: 'Kıyı taşı: suyun kenarına taş rıhtım. Yürüyüş yolu olur' },
  plaj: { ad: 'Plaj', ikon: '🏖️', fiyat: 10, kapsam: { mutluluk: [5, 0.06] }, katman: 'zemin', alan: true, kiyida: true, ipucu: 'Plaj: suyun kenarına kum ve şemsiye. Gündüz insanlar yüzer, güneşlenir' },
  gecit: { ad: 'Yaya geçidi', ikon: '🦓', fiyat: 12, kapsam: {}, katman: 'yol', ipucu: 'Yaya geçidi: düz yolun üstüne. Yayalar güvenle geçer, yakındaki evlerde daha çok kişi yürür' },
  oyun: { ad: 'Oyun alanı', ikon: '🛝', fiyat: 50, kapsam: { mutluluk: [4, 0.1] }, ipucu: 'Kaydırak ve salıncak: çocuklar oynar' },
};

/** Süslerin bir kareye verebileceği en yüksek katkı (bir hizmet binası "yeterli" düzeyine tek başına ulaşmasın diye güvenlikte düşük). */
export const SUS_SINIR: Partial<Record<Kapsam, number>> = { mutluluk: 0.3, guvenlik: 0.15, ekonomi: 0.1 };
