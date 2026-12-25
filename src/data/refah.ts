/**
 * Refah (Not 26): şehrin genel iyilik puanı (0-100). Parçaların toplamı; her parçanın en çok puanı burada.
 * Çocuğa "neden" kartında parça parça gösterilir, düşük olan parçanın öğüdü yazılır.
 */
export type RefahParcaId = 'mutluluk' | 'hizmet' | 'eglence' | 'trafik' | 'altyapi' | 'turizm' | 'sofra' | 'doga' | 'erisim';

export const REFAH_PARCA: Record<RefahParcaId, { ad: string; ikon: string; enCok: number; ogut: string }> = {
  mutluluk: { ad: 'Mutluluk', ikon: '😊', enCok: 14, ogut: 'Evlerin yakınına park, süs, eğlence yeri koy' },
  hizmet: { ad: 'Hizmetler', ikon: '🏥', enCok: 16, ogut: 'Büyümek isteyen evler bir hizmet bekliyor: simgelere bak' },
  eglence: { ad: 'Eğlence çeşidi', ikon: '🎭', enCok: 10, ogut: 'Farklı eğlence yerleri kur: dondurmacı, sinema, konser salonu…' },
  trafik: { ad: 'Trafik', ikon: '🚗', enCok: 12, ogut: 'Sıkışan yollar için 🚗 trafik danışmanına dokun' },
  altyapi: { ad: 'Su ve elektrik', ikon: '💧', enCok: 12, ogut: 'Su kulesi ve elektrik santrali ekle' },
  turizm: { ad: 'Turizm', ikon: '📷', enCok: 9, ogut: 'Müze, anıt, saat kulesi kur; şehir dışına giden yol olsun' },
  // Not 8: süt, meyve, balık; her tür nüfusa yetince sofraya girer
  // Not 56: yeşil gelecek. Evlerin çevresinde ağaç ve park, yürüme/bisiklet/raylı payı, temiz enerji
  doga: { ad: 'Doğa', ikon: '🌳', enCok: 10, ogut: 'Evlerin yanına ağaç, park ve çiçek koy; bisiklet yolu, tramvay ve geri dönüşüm merkezi kur' },
  sofra: { ad: 'Sofra', ikon: '🍽️', enCok: 9, ogut: 'Sofralar zenginleşsin: çiftlik 🐄, meyve bahçesi 🍎 ve kıyıya balıkçı 🎣 kur' },
  // Not 95: herkes için şehir. Her ev bank, gölge ve yaya geçidinin her biri için üçte bir puan alır
  erisim: { ad: 'Herkes için', ikon: '♿', enCok: 8, ogut: 'Yaşlılar ve tekerlekli sandalye için evlerin yanına bank, ağaç ve yaya geçidi koy' },
};
export const REFAH_SIRASI: RefahParcaId[] = ['mutluluk', 'hizmet', 'doga', 'erisim', 'eglence', 'sofra', 'trafik', 'altyapi', 'turizm'];

/** Doğa puanı (Not 56): ağırlıklar ve hedefler. */
export const DOGA = {
  /** Evden bu kadar kare içinde ağaç, park ya da yeşil süs varsa ev "yeşil". */
  yaricap: 2,
  agirlik: { yesil: 0.4, ulasim: 0.2, temiz: 0.2, geri: 0.2 },
  /** Geri dönüşüm merkezi bu kadar kare içindeki evlerin atığını toplar. */
  geriYaricap: 14,
  /** Yürüme + bisiklet + raylı yolculuk payı bu kadarsa tam puan. */
  ulasimTam: 0.3,
  /** Kirli elektrik kaynakları (1900, 1950 buhar santrali). */
  kirli: ['santral'] as string[],
  /** Yeşil sayılan süsler. */
  yesilSus: ['susAgaci', 'cicek', 'cali'] as string[],
};

/** Herkes için şehir (Not 56): evin bu kadar kare yakınında bank, gölge (yeşil) ve yaya geçidi. */
export const ERISIM = { bank: 3, golge: 2, gecit: 4 };
export type ErisimOge = 'bank' | 'golge' | 'gecit';
export const ERISIM_OGE: ErisimOge[] = ['bank', 'golge', 'gecit'];
/** Not 95: eksik öğenin simgesi (evin üstünde) ve okunan cümlesi (sayısız, kayda uygun). */
export const ERISIM_METIN = {
  ikon: { bank: '🪑', golge: '🌳', gecit: '🚸' } as Record<ErisimOge, string>,
  eksik: {
    bank: 'Bu evin yanında dinlenecek bank yok',
    golge: 'Bu evin yanında gölge yapan ağaç yok',
    gecit: 'Bu evin yakınında rampalı yaya geçidi yok',
  } as Record<ErisimOge, string>,
  goster: '📍 Eksik evi göster',
  /** Durak ve benzeri halkaların rengi (park yeşiliyle karışmasın). */
  halkaRenk: 0x2f7dff,
  /** Not 113: eksik öğenin konacağı karelerin ve etiketinin rengi (çimenle ve birbiriyle karışmasın). */
  renk: { bank: '#2f7dff', golge: '#ff5fb4', gecit: '#ff9a1f' } as Record<ErisimOge, string>,
  /** Alan boyaması bu kadar saniye kalır (menüden seçip koymaya yetsin); öğe konunca yenilenir. */
  sure: 25,
  /** Eve yaklaşan kameranın yüksekliği. */
  kamera: 11,
  /** Yeri olan ev aranırken en çok bu kadar aday denenir. */
  aday: 400,
  /** Eksik evi bulurken komşu evleri sayan pencere (kare). */
  pencere: 3,
};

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
  /** Not 149: vergi kademesinin refaha etkisi (bütçeli oyunda): düşük, normal, yüksek. */
  vergi: [3, 0, -6] as const,
  /** Yüz: bu puanların üstü 😄, 🙂, 😐, altı 😟. */
  yuz: [75, 55, 35] as const,
};

export const REFAH_METIN = {
  baslik: 'Şehrin refahı',
  gurultu: { ad: 'Gürültü', ikon: '🔊', ogut: 'Konser salonu, stadyum, lunapark evlere çok yakın' },
  mac: { ad: 'Maç günü', ikon: '⚽', iyi: 'Taraftarlar otoparka rahat park etti', kotu: 'Arabalar park yeri aradı: stadyumun yanına otopark kur' },
  vergi: { ad: 'Vergi', ikon: '🧾', iyi: 'Vergi düşük: aileler mutlu, ama kumbaraya az para giriyor', kotu: 'Vergi yüksek: aileler zorlanıyor. Bütçeden vergiyi normale indir' },
  turist: (n: number) => `Günde ${n} turist geliyor`,
  erisim: (yuzde: number) => `Her şeyi yakın evler: %${yuzde}`,
  turistYok: 'Turist gelmiyor',
  disYok: 'Turist gelmesi için harita kenarına giden yol gerekir',
  enDusuk: 'En çok buna bak:',
  /** Okunan refah düzeyi (sayı yerine; yüz simgesiyle aynı eşikler). */
  duzey: ['Şehrin refahı çok iyi', 'Şehrin refahı iyi', 'Şehrin refahı orta', 'Şehrin refahı düşük'],
};

/** Gürültü yalnızca havalimanı ya da fırlatma rampasından geliyorsa. */
export const REFAH_GURULTU_BUYUK = 'Havalimanı ya da fırlatma rampası evlere çok yakın';
