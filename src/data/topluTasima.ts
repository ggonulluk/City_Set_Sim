/** Durak ağı (SORULAR 148, 2. adım): evlerin ne kadarı işe yarayan bir durağa yürüme uzaklığında. */
export const TOPLU = {
  /** Evlerin bu kadarı durağa yakınsa ağ yeterli (Arabasız gün de bu eşikle açılır). */
  yeter: 0.3,
  /** Danışmandaki ölçü bu nüfustan sonra görünür (küçük kasabada durak beklenmez). */
  nufus: 150,
  /** Yeni durak önerisi: bu yarıçapta (kare) durağa uzak kalan evler sayılır, en kalabalık yer seçilir. */
  yaricap: 3,
  /** Arabasız gün (3. adım): su kampanyası gibi 12 oyun saati sürer, sonra 12 saat beklenir. Bedava. */
  gun: {
    saat: 12,
    ara: 12,
    /** Durağa yakın evlerde raylı ve vapur payı bu katına çıkar (uzak evlerde değişmez). */
    payCarpan: 1.5,
    /** O gün yayaların bu kadarı durağa yürümeyi dener (her gün: YURUME.durakPay). */
    yayaPay: 0.6,
  },
};

export const TOPLU_METIN = {
  baslik: 'Durağa yakın evler',
  yeter: '▲ yeter',
  goster: '📍 Göster',
  yok: '🚏 Şehirde işe yarayan durak yok. Bir hatta en az iki durak olsun. Biri evlerin, biri iş yerlerinin yanında.',
  az: '🚏 Birçok ev durağa uzak. Göster düğmesine dokun, durak bekleyen mahalleyi gör.',
  yeterli: '🚏 Durak ağın güzel! Birçok kişi durağa yürüyerek ulaşıyor.',
  gunDugme: '🚋 Arabasız gün başlat',
  gunOnce: '🚋 Arabasız gün: önce durak kur',
  gunSuruyor: '🚋 Arabasız gün sürüyor',
  gunBekle: '🚋 Yeni arabasız gün için bekle',
  gunOnceSoz: '🚋 Arabasız gün için önce durak kur. Daha çok ev bir durağa yakın olsun.',
  gunSuruyorSoz: '🚋 Bugün arabasız gün! Durağa yakın oturanlar arabasını evde bırakıyor.',
  haberGun: '🚋 Arabasız gün başladı! Durağa yakın oturanlar bugün arabasını evde bırakıyor.',
  haberGunBitti: '🚋 Arabasız gün bitti. Bugün daha çok kişi toplu taşımaya bindi 👏',
  rayYok: '🚋 Burada ray yok. Önce yola tramvay çiz, sonra üstüne ray durağı koy.',
  /** Durağa yürüyecek yol yok (durak konunca ve dokununca). */
  yolsuz: '🚶 İnsanlar bu durağa yürüyemiyor. Durağı patika ya da yolla sokağa bağla.',
  gosterildi: '🚏 Buradaki evler durağa uzak. Yakınlarına bir durak kur.',
};
