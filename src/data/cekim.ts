/**
 * Şehrin çekiciliği (SORULAR 289): yalnızca gerçek ekonomide. Etkiler `world.ekoGuc` ile yavaş yavaş gelir;
 * basit ekonomide ve öteki oyun türlerinde hiçbiri çalışmaz.
 */
/** 1. Ev isteğinin dayandığı iş sayısı yüzdeyle değişir; şehir küçülmez, yalnızca yeni gelen azalır ya da çoğalır. `acik: false`: eski istek. */
export const CEKIM = {
  acik: true,
  /** Refah `orta` puandan uzaklaştıkça puan başına `egim`; en az ve en çok. */
  refah: { orta: 50, egim: 0.004, enAz: -0.1, enCok: 0.06 },
  /** Su ve elektriğin en az olanı hiç yoksa bu kadar. */
  kaynak: -0.25,
  /** Evlerin hiçbiri okula ve sağlığa yakın değilse bu kadar; yakın olanların payı kadar azalır. */
  okulSaglik: -0.18,
  /** Vergi düzeyi: düşük, normal, yüksek. */
  vergi: [0.02, 0, -0.05],
  /** Dükkân ve fabrikaların hedef iş sayısı: dönem (canlı artı, durgun eksi), vergi düzeyi ve teşvik (seçilen türde). */
  is: { dalga: 0.02, vergi: [0.01, 0, -0.02], tesvik: 0.04 },
  /** Bu nüfusa kadar yok, `son` nüfusta tam: yeni kurulan şehir cezalandırılmaz. */
  bas: 200, son: 800,
  /** Kartta "az" ve "çok" sayılan sınır. */
  belli: 0.03,
};
/** 2. Şehir, nüfusunun bu katı kadar turist ağırlar; su ya da elektrik yetmezse daha az. `acik: false`: sınır yok. */
export const AGIRLAMA = { acik: true, kisi: 0.8, enAz: 40 };
export const AGIRLAMA_OGUT = 'Şehir bundan çok turisti ağırlayamıyor: nüfus büyüsün, su ve elektrik yetsin';
/**
 * 3. Aynı türden çok yapı işi paylaşır: ilk `tam` + nüfus / `nufus` tanesi bütün işini verir, sonrakiler 1/2, 1/3…
 * Boş otel ve müşterisiz pazar `bos` payı kadar kişi çalıştırır; pazarlar geliri gibi işi de paylaşır. `acik: false`: hepsi tam.
 */
export const IS_PAYI = { acik: true, tam: 1, nufus: 600, bos: 0.2 };

export type CekimNeden = 'refah' | 'kaynak' | 'hizmet' | 'vergi';
/** Yalnızca ekranda duran etiketler. */
export const CEKIM_KART = {
  baslik: 'İnsanlar taşınmak istiyor mu?',
  durum: { cok: '😀 Çok istiyor', olagan: '🙂 İstiyor', az: '😕 Az istiyor' },
  neden: { refah: 'Refah', kaynak: 'Su ve elektrik', hizmet: 'Okul ve sağlık', vergi: 'Vergi' } as Record<CekimNeden, string>,
  arti: 'Artırıyor', eksi: 'Azaltıyor', esit: 'Etkisi yok',
};
