/**
 * Refah (Not 26): şehrin genel iyilik puanı (0-100). Parçaların toplamı; her parçanın en çok puanı burada.
 * Çocuğa "neden" kartında parça parça gösterilir, düşük olan parçanın öğüdü yazılır.
 */
export type RefahParcaId = 'mutluluk' | 'hizmet' | 'eglence' | 'trafik' | 'altyapi' | 'turizm' | 'sofra';

export const REFAH_PARCA: Record<RefahParcaId, { ad: string; ikon: string; enCok: number; ogut: string }> = {
  mutluluk: { ad: 'Mutluluk', ikon: '🌳', enCok: 20, ogut: 'Evlerin yakınına park, süs, eğlence yeri koy' },
  hizmet: { ad: 'Hizmetler', ikon: '🏥', enCok: 20, ogut: 'Büyümek isteyen evler bir hizmet bekliyor: simgelere bak' },
  eglence: { ad: 'Eğlence çeşidi', ikon: '🎭', enCok: 10, ogut: 'Farklı eğlence yerleri kur: dondurmacı, sinema, konser salonu…' },
  trafik: { ad: 'Trafik', ikon: '🚗', enCok: 15, ogut: 'Sıkışan yollar için 🚗 trafik danışmanına dokun' },
  altyapi: { ad: 'Su ve elektrik', ikon: '💧', enCok: 15, ogut: 'Su kulesi ve elektrik santrali ekle' },
  turizm: { ad: 'Turizm', ikon: '📷', enCok: 10, ogut: 'Müze, anıt, saat kulesi kur; şehir dışına giden yol olsun' },
  // Not 8: süt, meyve, balık; her tür nüfusa yetince sofraya girer
  sofra: { ad: 'Sofra', ikon: '🍽️', enCok: 10, ogut: 'Sofralar zenginleşsin: çiftlik 🐄, meyve bahçesi 🍎 ve kıyıya balıkçı 🎣 kur' },
};
export const REFAH_SIRASI: RefahParcaId[] = ['mutluluk', 'hizmet', 'eglence', 'sofra', 'trafik', 'altyapi', 'turizm'];

export const REFAH = {
  /** Bu mutluluk düzeyi tam puan. */
  mutlulukTam: 0.6,
  /** Eğlence çeşidi: nüfusa göre gereken farklı tür (1 + nüfus / bu), en çok enCokTur. */
  turBasinaNufus: 300,
  enCokTur: 6,
  /** Turizm tam puanı: nüfusun bu payı kadar günlük turist (en az turistEnAz). */
  turistPay: 0.05,
  turistEnAz: 20,
  /** Gürültü: gürültülü yerin bu kadar karesi içindeki evler; en çok ceza. */
  gurultuYaricap: 2,
  gurultuCeza: 10,
  /** Maç günü: otopark payı iyiyse artı, arabalar dolaştıysa eksi (en çok). */
  mac: 5,
  /** Yüz: bu puanların üstü 😄, 🙂, 😐, altı 😟. */
  yuz: [75, 55, 35] as const,
};

export const REFAH_METIN = {
  baslik: 'Şehrin refahı',
  gurultu: { ad: 'Gürültü', ikon: '🔊', ogut: 'Konser salonu, stadyum, lunapark evlere çok yakın' },
  mac: { ad: 'Maç günü', ikon: '⚽', iyi: 'Taraftarlar otoparka rahat park etti', kotu: 'Arabalar park yeri aradı: stadyumun yanına otopark kur' },
  turist: (n: number) => `Günde ${n} turist geliyor`,
  turistYok: 'Turist gelmiyor',
  disYok: 'Turist gelmesi için harita kenarına giden yol gerekir',
  enDusuk: 'En çok buna bak:',
};
