// Bisikletle gezme (SORULAR 222, docs/plan-surus.md). Yalnızca görüntü ve arayüz: trafiği yavaşlatmaz, kayda yazılmaz.

export const SURUS = {
  /** false: özellik kaldırılmış gibi olur (düğme, haber, tuşlar ve dokunuş eskisi gibi). */
  acik: true,
  /** Kazanma şartı: bisiklet yolu karesi ve gidilebilen gezi yeri. */
  bisikletKare: 20,
  yer: 3,
  /** Kare / saniye (gerçek saniye; ⏩ hızlandırmaz). */
  hiz: 1,
  /** Yolun ortasından sağa: yolda kaldırım yanı, patikada ortaya yakın (render/bikeView ile aynı). */
  yanYol: 0.33,
  yanPatika: 0.06,
  /** Gezilecek yerler birbirinden en az bu kadar uzak olsun (kare); bulunamazsa daha yakını da olur. */
  enAzUzak: 5,
  /** Kamera yakınlığı ve binaların gizlendiği dairenin payı. */
  kamera: 9,
  gizle: 0.3,
  /** Klavyede yollar ekranda yukarı-sağa dursun diye bakış bu kadar kaydırılır (radyan). */
  bakis: 0.35,
  boy: 2,
  /** Yön okları bisikletliye bundan yakın durmaz (piksel). */
  okUzak: 72,
  kutlama: 4,
};

/** Okunan cümleler. */
export const SURUS_METIN = {
  acildi: 'Bisikletle gezme açıldı! Gez düğmesine dokun, bisikleti seç.',
  basla: 'Haydi bisiklete! Üç yeri gez. Sırasını sen seç.',
  yon: 'Hangi yöne gidelim? Bir ok seç.',
  isik: 'Işık kırmızı. Yeşil yanınca devam ederiz.',
  bekle: 'Önümüz kapalı. Açılınca devam ederiz.',
  vardinIki: 'Vardın! Gezecek iki yer daha var.',
  vardinBir: 'Vardın! Son bir yer kaldı.',
  bitti: 'Üç yeri de gezdin! Oralarda herkes neşelendi.',
  yolYok: 'Oraya bisikletle gidilemiyor. Başka bir yer seç.',
  yolBitti: 'Bisikletin yolu değişti. Gezi burada bitti.',
  kilitYol: 'Bisikletle gezmek için şehrine biraz daha bisiklet yolu yap.',
  kilitYer: 'Bisikletle gezmek için yola bağlı üç gezi yeri gerekiyor. Park, kafe ya da kütüphane kurabilirsin.',
};

/** Yalnızca ekranda duran yazılar. */
export const SURUS_KART = {
  dugme: 'Bisikletle gez',
  baslik: 'Üç yeri gez',
  birak: 'Bırak',
  don: 'Bisiklete dön',
  tekrar: 'Bir tur daha',
  tamam: 'Tamam',
  dokunma: 'Gideceğin yere de dokunabilirsin.',
  klavye: 'Yön tuşlarıyla seç ya da haritaya tıkla.',
  geri: 'Geri dön',
  ok: 'Bu yöne git',
  kilitYol: (n: number) => `🔒 Bisiklet yolu ${n}/${SURUS.bisikletKare}`,
  kilitYer: (n: number) => `🔒 Gezi yeri ${n}/${SURUS.yer}`,
};
