/** Durak ağı (SORULAR 148, 2. adım): evlerin ne kadarı işe yarayan bir durağa yürüme uzaklığında. */
export const TOPLU = {
  /** Evlerin bu kadarı durağa yakınsa ağ yeterli (Arabasız gün de bu eşikle açılır). */
  yeter: 0.3,
  /** Danışmandaki ölçü bu nüfustan sonra görünür (küçük kasabada durak beklenmez). */
  nufus: 150,
  /** Yeni durak önerisi: bu yarıçapta (kare) durağa uzak kalan evler sayılır, en kalabalık yer seçilir. */
  yaricap: 3,
};

export const TOPLU_METIN = {
  baslik: 'Durağa yakın evler',
  yeter: '▲ yeter',
  goster: '📍 Göster',
  yok: '🚏 Şehirde işe yarayan durak yok. Bir hatta en az iki durak olsun. Biri evlerin, biri iş yerlerinin yanında.',
  az: '🚏 Birçok ev durağa uzak. Göster düğmesine dokun, durak bekleyen mahalleyi gör.',
  yeterli: '🚏 Durak ağın güzel! Birçok kişi durağa yürüyerek ulaşıyor.',
  gosterildi: '🚏 Buradaki evler durağa uzak. Yakınlarına bir durak kur.',
};
