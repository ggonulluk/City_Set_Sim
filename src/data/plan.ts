/**
 * Bölge planı (Not 112): çocuğun kendi planı. Haritada alan boyar, ad ve renk verir.
 * Ad, renk ve görünüm; Köy bölgesine ayrıca tarım yapısı kurulur (Not 175), Sanayi organize sanayi (SORULAR 176), Merkez çarşı, Okul mahallesi yürünen okul, Eğlence eğlence semti, Doğa koruluk olur (plan: docs/plan-bolge.md).
 */

export type PlanHazirId = 'merkez' | 'okul' | 'sanayi' | 'eglence' | 'koy' | 'doga';

export const PLAN = {
  /** En çok kaç bölge (8 renk). */
  enCok: 8,
  /** Serbest adın en çok uzunluğu. */
  adUzunluk: 18,
  renkler: ['#4a90e2', '#f5a623', '#8c78c8', '#e65a8c', '#3fb27f', '#e0533d', '#56c2e6', '#b5894f'],
  /** Alanın saydamlığı ve kenar çizgisinin kalınlığı (kare payı). */
  saydam: 0.32,
  kenar: 0.12,
  /** Bölge bilgisi (Not 112, 2. adım): evlerin en az bu payına yetmeyen hizmet eksik sayılır. */
  eksikKapsam: ['egitim', 'saglik', 'guvenlik', 'yangin', 'mutluluk'] as const,
  eksikPay: 0.5,
  /** 📍 ile gidince bölgenin parlama süresi (sn) ve kamera yüksekliği. */
  parlama: 3,
  kamera: 22,
};

/** Hazır adlar: oyun ne için planlandığını bilir (3. adımda uyum ipucu). Adlar okunur. */
export const PLAN_HAZIR: { id: PlanHazirId; ikon: string; ad: string; renk: number }[] = [
  { id: 'merkez', ikon: '🏙️', ad: 'Merkez', renk: 1 },
  { id: 'okul', ikon: '🏫', ad: 'Okul mahallesi', renk: 0 },
  { id: 'sanayi', ikon: '🏭', ad: 'Sanayi', renk: 2 },
  { id: 'eglence', ikon: '🎡', ad: 'Eğlence', renk: 3 },
  { id: 'koy', ikon: '🌾', ad: 'Köy', renk: 4 },
  { id: 'doga', ikon: '🌳', ad: 'Doğa', renk: 6 },
];

/**
 * Uyum ipucu (Not 112, 3. adım): hazır adlı bölgeye uymayan bölge boyanınca bölge başına bir kez yumuşak cümle.
 * Hiçbir şeyi engellemez. 1 ev, 2 dükkân, 3 fabrika.
 */
export const PLAN_UYUM: Record<PlanHazirId, { istemez: (1 | 2 | 3)[]; metin: string }> = {
  merkez: { istemez: [3], metin: 'Burayı merkez diye planlamıştın. Fabrika merkezde gürültü yapar, dükkânlar ve evler daha çok yakışır.' },
  okul: { istemez: [3], metin: 'Burayı okul mahallesi diye planlamıştın. Fabrika evlere ve okula yakın olunca gürültü olur.' },
  sanayi: { istemez: [1], metin: 'Burayı sanayi diye planlamıştın. Evler fabrikaya yakın olunca gürültü olur.' },
  eglence: { istemez: [3], metin: 'Burayı eğlence yeri diye planlamıştın. Fabrika yerine park ve eğlence yerleri yakışır.' },
  koy: { istemez: [3], metin: 'Burayı köy diye planlamıştın. Köyde fabrika yerine tarla ve çiftlik yakışır.' },
  doga: { istemez: [1, 2, 3], metin: 'Burayı doğa diye planlamıştın. Buraya bina yerine ağaç ve park yakışır.' },
};

export const PLAN_METIN = {
  yeniBaslik: '✏️ Yeni bölge: adını seç',
  yeni: 'Yeni bölge',
  silgi: 'Silgi',
  kendi: 'Kendi adım',
  kendiYer: 'Bölgenin adı',
  tamam: 'Tamam',
  vazgec: 'Vazgeç',
  renk: 'Renk',
  silgiIpucu: 'Plandan silmek istediğin yeri sürükle. Binalara dokunmaz',
  dolu: 'Bölge yerin doldu. Yeni bölge için önce birini sil.',
  /** Okunan hâller (sabit; çocuğun yazdığı ad okunmaz, kaydı olamaz). */
  oldu: 'Bölgen hazır! Büyütmek için yanına boya.',
  olduKoy: 'Köy yerin hazır! Buraya tarla, çiftlik, meyve bahçesi ve ambar kurabilirsin.',
  olduSanayi: 'Sanayi yerin hazır! İçine fabrika boya ve yola bağla. Fabrikalar çoğalınca organize sanayi olur.',
  olduMerkez: 'Merkez yerin hazır! İçine dükkân boya, bir de buluşma yeri kur. Dükkânlar çoğalınca çarşı olur.',
  olduOkul: 'Okul mahallen hazır! İçine okul kur, yakınına ev boya. Çocuklar okula yürüsün.',
  olduEglence: 'Eğlence yerin hazır! İçine farklı eğlence yerleri kur ve yola bağla. Çeşit artınca eğlence semti olur.',
  olduDoga: 'Doğa yerin hazır! İçine ağaç dik, bina kurma. Ağaçlar çoğalınca koruluk olur.',
  senin: 'Senin bölgen.',
  silindi: 'Bölge plandan silindi. Binalar yerinde duruyor.',
  /** Bölgelerim kartı (Not 112, 2. adım). */
  kartBaslik: '🧩 Bölgelerim',
  hepsi: '👁️ Haritada göster',
  gizle: '🙈 Haritada gizle',
  bos: 'Henüz bölgen yok. Düzenle grubundaki Planla ile çizebilirsin.',
  nufus: 'Nüfus',
  is: 'İş',
  eksik: 'Eksik',
  tamam2: 'Hizmetler yetiyor',
  evYok: 'Burada ev yok',
  git: 'Göster',
  adDegis: 'Adını değiştir',
  sil: 'Plandan sil',
  /** Okunan hâller: bilgi satırı sayısız. */
  eksikSoz: 'Bu bölgede bazı hizmetler eksik.',
  tamamSoz: 'Bu bölgede hizmetler yetiyor.',
};
