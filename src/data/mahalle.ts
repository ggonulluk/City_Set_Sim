/**
 * Mahalle puanı (Not 104): şehir MAHALLE.kenar × kenar karelik mahallelere bölünür; evi yeterli olan
 * her mahalle dört anlaşılır ölçüte göre 0-3 yıldız alır. Ölçütler sonuç odaklı: tek doğru biçim yok.
 */
export type MahalleOlcut = 'karisim' | 'hizmet' | 'yesil' | 'sessiz';

export const MAHALLE = {
  kenar: 8,
  /** Puanlanmak için en az bu kadar ev. */
  enAzEv: 6,
  /** Evlerin bu payı ölçütü tutarsa ölçüt geçer. */
  pay: 0.6,
  /** Sessizlik daha sıkı: evlerin bu payının yanında fabrika olmamalı. */
  sessizPay: 0.8,
  /** Dükkân ya da iş yeri yürüme mesafesi (kare). */
  isYaricap: 5,
  /** Fabrikanın eve gürültü mesafesi (kare). */
  fabrikaYaricap: 2,
  /** Geçen ölçüt sayısına göre yıldız: [0, 1, 2, 3, 4] ölçüt → yıldız. */
  yildiz: [0, 0, 1, 2, 3],
};

export const MAHALLE_SIRASI: MahalleOlcut[] = ['karisim', 'hizmet', 'yesil', 'sessiz'];

export const MAHALLE_OLCUT: Record<MahalleOlcut, { ikon: string; ad: string; eksik: string }> = {
  karisim: { ikon: '🛍️', ad: 'Dükkân yakın', eksik: 'Evlerin yürüme mesafesine dükkân ya da iş yeri koy' },
  hizmet: { ikon: '🏫', ad: 'Okul ve sağlık', eksik: 'Okul ve sağlık hizmeti evlerin çoğuna yetişsin' },
  yesil: { ikon: '🌳', ad: 'Yeşil', eksik: 'Evlerin yanına park, ağaç ya da çiçek koy' },
  sessiz: { ikon: '🤫', ad: 'Sessiz', eksik: 'Fabrikaları evlerden biraz uzağa al' },
};

export const MAHALLE_METIN = {
  baslik: '🏘️ Mahallelerim',
  bos: 'Evleri çoğalan mahalleler burada yıldız alacak ⭐',
  yildiz: (n: number) => '⭐'.repeat(n) + '☆'.repeat(3 - n),
  kisa: (n: number) => (n ? '⭐'.repeat(n) : '☆'),
  /** Albümdeki düğme: yıldız etiketleri haritada açılır, kapanır. */
  goster: '🗺️ Yıldızları haritada göster',
  gizle: '🗺️ Haritadaki yıldızları gizle',
  ad: (n: number) => `${n}. mahalle`,
  tam: 'Örnek mahalle! Her şey yerli yerinde 🌟',
  sayi: (ornek: number, toplam: number) => `${ornek} / ${toplam} örnek mahalle`,
};
