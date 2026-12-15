/**
 * İlk oturum öğreticisi (Not 60 5. adım). Her adım çocuk o şeyi gerçekten yapınca biter.
 * Metinler okunur (seslendirme listesine girer); fare ve dokunmatik için ayrı cümle.
 */
export type OgreticiId = 'gez' | 'yakin' | 'gorev' | 'yol' | 'ev' | 'talep';

export interface OgreticiAdim {
  id: OgreticiId;
  fare: string;
  dokun: string;
  /** Parlatılacak düğme (HUD içinde CSS seçici). Yoksa ve `el` doğruysa haritada el işareti. */
  hedef?: string;
  el?: boolean;
  /** Kendiliğinden bitmez: Tamam düğmesi. */
  tamam?: boolean;
}

export const OGRETICI: OgreticiAdim[] = [
  { id: 'gez', el: true,
    fare: 'Merhaba! Ben rehberin. Haritayı farenle tutup sürükle, şehrini gez.',
    dokun: 'Merhaba! Ben rehberin. Haritayı parmağınla sürükle, şehrini gez.' },
  { id: 'yakin', hedef: '[data-a="zoomIn"]',
    fare: 'Fare tekerleğiyle yakınlaş ve uzaklaş. Sağdaki artı ve eksi düğmeleri de olur.',
    dokun: 'İki parmağını açıp kapatarak yakınlaş ve uzaklaş. Sağdaki artı ve eksi düğmeleri de olur.' },
  { id: 'gorev', hedef: '.mission',
    fare: 'Soldaki kart senin görevin. Parmak düğmesine bas ya da soldan Ulaşım, sonra Yol seç.',
    dokun: 'Soldaki kart senin görevin. Parmak düğmesine bas ya da soldan Ulaşım, sonra Yol seç.' },
  { id: 'yol', el: true,
    fare: 'Haritaya tıkla ve sürükle: yol çizilir. Bırakınca yol yapılır.',
    dokun: 'Parmağını haritada sürükle: yol çizilir. Bırakınca yol yapılır.' },
  { id: 'ev', hedef: '[data-grup="bolge"]',
    fare: 'Şimdi soldan Bölgeler, sonra Ev seç. Yolun yanını boya, oraya evler gelecek.',
    dokun: 'Şimdi soldan Bölgeler, sonra Ev seç. Yolun yanını boya, oraya evler gelecek.' },
  { id: 'talep', hedef: '.demand', tamam: true,
    fare: 'Evler kendiliğinden çıkar. Üstteki çubuklar şehrin ne istediğini gösterir. Gerisi sende, iyi eğlenceler!',
    dokun: 'Evler kendiliğinden çıkar. Üstteki çubuklar şehrin ne istediğini gösterir. Gerisi sende, iyi eğlenceler!' },
];

/** Adım bitti mi: ölçümler adımın başındaki değerlerle karşılaştırılır. */
export const OGRETICI_ESIK = {
  /** Kamera en az kaç kare kaydı. */
  gez: 3,
  /** Görüş yüksekliği en az ne kadar değişti (oran). */
  yakin: 0.2,
  /** En az kaç yeni yol karesi. */
  yol: 4,
  /** En az kaç yeni ev karesi. */
  ev: 4,
};

export const OGRETICI_METIN = {
  baslik: 'Rehber',
  gec: 'Geç',
  tamam: 'Tamam',
  dinle: 'Dinle',
  yeniden: '🎓 Öğreticiyi yeniden oyna',
  yenidenAciklama: 'İlk adımları yeniden gösterir: gezmek, yol, ev.',
};
