import type { Kapsam } from './hizmetler';

/**
 * Süs öğeleri (Peyzaj 5b): tek kareye konan küçük güzellikler.
 * Çevresine az ama toplanan bir katkı verir; parkın yerini tutmaz, onu tamamlar (sınır: SUS_SINIR).
 */
export type SusId = 'lamba' | 'bank' | 'cicek' | 'cali' | 'susAgaci' | 'cesme' | 'oyun';
export const SUS_SIRASI: SusId[] = ['cicek', 'susAgaci', 'cali', 'bank', 'lamba', 'cesme', 'oyun'];

export interface Sus {
  ad: string;
  ikon: string;
  fiyat: number;
  /** Kapsam türü → [yarıçap (kare), güç]. Aynı yerdeki süslerin katkısı toplanır. */
  kapsam: Partial<Record<Kapsam, [number, number]>>;
  /** Patika üstüne de konabilir (kenarına yerleşir). */
  yolda?: boolean;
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
  oyun: { ad: 'Oyun alanı', ikon: '🛝', fiyat: 50, kapsam: { mutluluk: [4, 0.1] }, ipucu: 'Kaydırak ve salıncak: çocuklar oynar' },
};

/** Süslerin bir kareye verebileceği en yüksek katkı (bir hizmet binası "yeterli" düzeyine tek başına ulaşmasın diye güvenlikte düşük). */
export const SUS_SINIR: Partial<Record<Kapsam, number>> = { mutluluk: 0.3, guvenlik: 0.15 };
