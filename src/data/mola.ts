/**
 * Ekran molası (Not 97). Dayanak: Amerikan Pediatri Akademisi 6 yaş üstü için kesin dakika vermez, ailenin
 * tutarlı bir sınır koymasını önerir; göz için yaygın kural 20-20-20 (her yirmi dakikada yirmi saniye uzağa bak).
 * Süreler gerçek dakika; yalnızca oyun görünürken sayılır.
 */
export const EKRAN_MOLA = {
  /** Göz dinlendirme işareti bu kadar dakikada bir. */
  gozDakika: 20,
  /** İşaret bu kadar saniye görünür, sonra kendiliğinden söner (oyunu kesmez). */
  gozSaniye: 12,
  /** Ebeveynin seçebileceği mola süreleri (dakika; 0 kapalı). */
  secim: [0, 30, 45, 60] as const,
  varsayilan: 45,
  /** Kareler arası bu kadar saniyeden uzunsa oyun görünmüyordu (sekme gizli, cihaz uyudu): sayılmaz. */
  bosluk: 5,
  /** Bu kadar dakika ara verilirse sayaç baştan başlar (mola verilmiş sayılır). */
  araSifirla: 10,
};
export type MolaSure = (typeof EKRAN_MOLA.secim)[number];

export const MOLA_METIN = {
  goz: '👀 Gözlerini dinlendir: uzağa bak',
  gozSoz: 'Gözlerini dinlendirme zamanı. Biraz uzağa, pencereden dışarı bak.',
  baslik: '🌤️ Mola zamanı',
  mola: 'Uzun süredir oynuyorsun. Kalk, biraz dolaş, su iç. Şehrin kaydedildi, seni bekliyor.',
  devam: '▶ Devam et',
  ayarBaslik: '👀 Ekran molası',
  ad: { 0: 'Kapalı', 30: '30 dk', 45: '45 dk', 60: '60 dk' } as Record<MolaSure, string>,
  aciklama: 'Her yirmi dakikada köşede küçük bir “gözlerini dinlendir” işareti çıkar. Seçilen süre dolunca oyun durur ve mola önerilir.',
  kilitli: '🔒 Değiştirmek için ebeveyn sorusu',
};
