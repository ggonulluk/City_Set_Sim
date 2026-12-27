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

/** Vapur hattına neden yolcu gelmediği hat kurulunca söylenir (SORULAR 247). `acik: false` kapatır. */
export const ISKELE_NEDEN = { acik: true };
export const ISKELE_METIN = {
  yol: '⛴️ Bu iskeleye yol yok. Yanına yol ya da patika getir ki yolcular gelebilsin.',
  karsiYol: '⛴️ Karşı iskeleye yol yok. Oraya da yol ya da patika getir ki yolcular gelebilsin.',
  ev: '⛴️ Vapur yolcu bekliyor. İskelenin yakınına ev kur.',
  karsi: '⛴️ Yolcuların gideceği yer yok. Karşı iskelenin yakınına dükkân ya da fabrika kur.',
};

/**
 * Aktarma (SORULAR 236): yolcu inince yakındaki başka hattın durağına yürür ve yeniden biner.
 * `acik: false` kapatır: herkes tek araçla gider (eski davranış).
 */
export const AKTARMA = {
  acik: true,
  /** Bir yolculukta en çok biniş. */
  enCok: 3,
  /** İki durak arası en çok (kare) ve yürüyüşün en çok köşesi. */
  yuru: 6,
  yol: 40,
  /** Kendi hattıyla da gidebilen yolcuların bu kadarı aktarmalı bir yere gider; hedef en az bu kadar uzakta (kare). */
  pay: 0.35,
  enAz: 10,
  /** İşe yalnızca aktarmayla ulaşan durak, doğrudan gidenin bu kadarı yolcu toplar. */
  durakPay: 0.5,
  /** Aktarmada bekleme sabrı (saniye): evinden uzakta, sıradan yolcudan uzun bekler. */
  sabir: 240,
};
