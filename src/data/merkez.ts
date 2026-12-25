import type { OlayTuru } from './olaylar';
import type { Yas } from './yas';

/**
 * Görev Merkezi (SORULAR 160): hazır şehirde çocuk ekipleri yönetir. Çağrıyı dinler, doğru ekibi seçer,
 * kaç ekip gerektiğine ve hangi yoldan gidileceğine karar verir. Geç kalmanın cezası yok, yalnızca yıldızı var.
 */
export type Siddet = 1 | 2 | 3;

/** Çağrılar: her şiddetin ihbarı ayrı cümle. Çocuk büyüklüğü ihbardan anlar (sayı ele verilmez). */
export const CAGRILAR: { tur: OlayTuru; ihbar: [string, string, string] }[] = [
  { tur: 'yangin', ihbar: [
    'Bir evin mutfağından biraz duman çıkıyor. Küçük bir yangın.',
    'Bir evin bütün katı yanıyor. Orta büyüklükte bir yangın.',
    'Alevler çatıya ulaştı, duman uzaktan görünüyor. Büyük bir yangın! Herkes dışarı çıktı.'] },
  { tur: 'hastalik', ihbar: [
    'Bir komşumuzun ateşi çıktı. Ambulans bekliyor.',
    'İki komşumuz birden hastalandı. Her hastaya bir ambulans gerekir.',
    'Üç komşumuz birden hastalandı. Her hastaya bir ambulans gerekir.'] },
  { tur: 'sizinti', ihbar: [
    'Bir boru damla damla sızdırıyor. Küçük bir iş.',
    'Bir boru çatladı, su kaldırımı kapladı. Orta büyüklükte bir iş.',
    'Büyük bir boru patladı, su bütün sokağa yayıldı. Büyük bir iş!'] },
  { tur: 'kedi', ihbar: [
    'Bir kedi kayboldu. Tek bir sokakta aranacak.',
    'Bir kedi kayboldu. İki ayrı sokakta görülmüş, her sokağa bir ekip gerekir.',
    'Bir kedi kayboldu. Üç ayrı sokakta görülmüş, her sokağa bir ekip gerekir.'] },
  { tur: 'yavru', ihbar: [
    'Bir yavru köpek sokakta üşüyor.',
    'İki yavru köpek sokakta üşüyor. Her ekip bir yavru taşır.',
    'Üç yavru köpek sokakta üşüyor. Her ekip bir yavru taşır.'] },
];

export const MERKEZ = {
  enCokEkip: 3,
  /** Bir birim iş, bir ekiple (sn). İş = şiddet × birim; ekipler birlikte çalışır. */
  isBirim: 14,
  /** Hedef sürenin düşünme payı (sn). */
  dusunme: { kucuk: 40, orta: 32, buyuk: 25 } as Record<Yas, number>,
  /** Yolun yıldızı: en hızlı yoldan en çok bu kadar geç. */
  yolPay: 1.1,
  /** Çağrı yeri: iki yolun farkı en az bu oran, ikinci yol en az bu kadar başka. */
  enAzFark: 1.12, enAzBaska: 0.3,
  /** Çağrı yeri: en hızlı yol bu sınırlar içinde (sn). */
  yolSn: { kucuk: [7, 20], orta: [7, 28], buyuk: [7, 32] } as Record<Yas, [number, number]>,
  /** Aynı merkezden peş peşe çıkan araçların arası (sn). */
  aralik: 0.9,
  /** Çocuğun koyabileceği en çok geçiş noktası (9 yaş ve üstü). */
  enCokNokta: 4,
};

/** Okunan cümleler. */
export const MERKEZ_METIN = {
  ekipSor: 'Hangi ekip gitsin?',
  yanlisEkip: 'Bu iş başka bir ekibin. İhbarı bir daha dinle.',
  kacEkip: 'Kaç ekip gitsin?',
  yolSec: 'Hangi yoldan gidelim?',
  yolCiz: 'Yola dokun, ekibin geçeceği yeri seç. Geniş yolda daha hızlı gidilir.',
  gidilmez: 'Oradan geçilemiyor. Başka bir yola dokun.',
  noktaDolu: 'Yeter bu kadar durak. Gönder ya da baştan çiz.',
  yolda: 'Ekipler yola çıktı.',
  isBasi: 'Ekip vardı, çalışıyor.',
  azEkip: 'Bu iş bu kadar ekibe büyük geldi. Destek gönderebilirsin.',
  destek: 'Destek ekibi yola çıktı.',
  bitti: 'Görev tamam!',
  yolIyi: 'Yolu çok iyi seçtin.',
  yolUzun: 'Mavi yol daha hızlıydı.',
  ekipIyi: 'Ekip sayısı tam yerinde.',
  ekipAz: 'Bu işe daha çok ekip gerekirdi.',
  ekipCok: 'Daha az ekip yeterdi. Boşta kalan ekip başka çağrıya gidebilir.',
  sureIyi: 'Zamanında yetiştin.',
  sureGec: 'Biraz uzun sürdü. Bir dahakine daha çabuk karar verebilirsin.',
};

/** Yalnızca ekranda. */
export const MERKEZ_KART = {
  baslik: '🚨 Görev Merkezi',
  cagri: (n: number) => `${n}. çağrı`,
  yol: (n: number) => `${n}. yol`,
  gonder: 'Gönder', bastan: '↩️ Baştan', destek: '➕ Destek gönder', siradaki: 'Sıradaki çağrı ▶', cik: 'Çık',
  hedef: 'Hedef süre', dinle: 'Dinle',
  satir: { yol: '🗺️ Yol', ekip: '👥 Ekip', sure: '⏱️ Süre' },
  sn: (n: number) => `${Math.round(n)} sn`,
  yolda: (n: number) => (n > 1 ? `${n} ekip yolda` : 'Ekip yolda'),
  is: (n: number) => (n > 1 ? `${n} ekip çalışıyor` : 'Ekip çalışıyor'),
  yildiz: (n: number) => `${n} yıldız`,
};
