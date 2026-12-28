/** Ses kanalları: oyuncu her birinin düzeyini ayrı ayarlar ya da kapatır. */
export type Kanal = 'konusma' | 'arayuz' | 'olay' | 'sehir' | 'muzik' | 'bando';
export const KANALLAR: Kanal[] = ['konusma', 'muzik', 'bando', 'sehir', 'olay', 'arayuz'];

export const KANAL_BILGI: Record<Kanal, { ikon: string; ad: string; aciklama: string }> = {
  konusma: { ikon: '🗣️', ad: 'Seslendirme', aciklama: 'Mesajları, görevleri ve öğütleri okur' },
  muzik: { ikon: '🎵', ad: 'Müzik', aciklama: 'Gündüz neşeli, gece sakin' },
  bando: { ikon: '🎺', ad: 'Bando', aciklama: 'Bayramlarda kent meydanında çalan marş' },
  sehir: { ikon: '🐦', ad: 'Şehir sesleri', aciklama: 'Baktığın yere göre: trafik, deniz, rüzgâr, kuşlar, tren, vapur' },
  olay: { ikon: '🚒', ad: 'Olaylar ve görevler', aciklama: 'Siren, uyarı, görev ve kutlama' },
  arayuz: { ikon: '🖱️', ad: 'Düğmeler ve kurma', aciklama: 'Tıklama, yol, bina, yıkım' },
};

export interface SesAyar {
  /** Ana ses 0..1. */
  ana: number;
  /** Tümü açık mı (hızlı sessize alma). */
  acik: boolean;
  kanal: Record<Kanal, { ses: number; acik: boolean }>;
  /** Konuşma hızı (0.6 yavaş .. 1.3 hızlı). */
  hiz: number;
  /** Neler kendiliğinden okunsun (Not 45). Oyuncunun dokunup istediği okuma (🔈, balona dokunma) her zaman okunur. */
  oku: Record<OkuTur, boolean>;
  /** İpucu kaç kez okundu (Not 83): `IPUCU_SINIR`a varınca ipuçları kendiliğinden kapanır; yeniden açınca sıfırlanır. */
  ipucuSay: number;
}

/** Kendiliğinden okunan konuşma türleri (Not 45). */
export type OkuTur = 'yapim' | 'ipucu' | 'komsu' | 'gorev' | 'haber' | 'olay';
export const OKU_TURLERI: OkuTur[] = ['yapim', 'ipucu', 'komsu', 'gorev', 'haber', 'olay'];
/** İpuçları ilk bu kadar okunuştan sonra kendiliğinden susar (Not 83). */
export const IPUCU_SINIR = 3;
export const OKU_BILGI: Record<OkuTur, { ikon: string; ad: string; aciklama: string }> = {
  yapim: { ikon: '🏗️', ad: 'Yapım', aciklama: 'Seçtiğin araç ne işe yarar, para yetmedi, kilitli' },
  ipucu: { ikon: '💡', ad: 'İpuçları', aciklama: 'Binaya dokununca ne yapabileceğini anlatır. İlk birkaç kez okur, sonra kendiliğinden susar; açarsan yeniden okur' },
  komsu: { ikon: '🏘️', ad: 'Komşular', aciklama: 'Komşuların tanışma, rica ve teşekkür sözleri' },
  gorev: { ikon: '🎯', ad: 'Görevler', aciklama: 'Yeni görev gelince okur' },
  haber: { ikon: '📰', ad: 'Haberler', aciklama: 'Şehirden haberler, trafik uyarısı' },
  olay: { ikon: '🚒', ad: 'Olaylar', aciklama: 'Yangın, arıza gibi olaylar başlayınca ve bitince' },
};

export const VARSAYILAN_SES: SesAyar = {
  ana: 0.8,
  acik: true,
  hiz: 0.95,
  // Varsayılan: yalnızca yapım bilgisi okunur (Not 45); geri kalanı ayarlardan açılır
  oku: { yapim: true, ipucu: true, komsu: true, gorev: false, haber: false, olay: false },
  ipucuSay: 0,
  kanal: {
    konusma: { ses: 0.9, acik: true },
    muzik: { ses: 0.35, acik: true },
    bando: { ses: 0.6, acik: true },
    sehir: { ses: 0.5, acik: true },
    olay: { ses: 0.7, acik: true },
    arayuz: { ses: 0.6, acik: true },
  },
};

export const SES_METIN = {
  baslik: '🔊 Sesler',
  ana: 'Ana ses',
  kapat: '🔇 Tümünü kapat',
  ac: '🔊 Sesleri aç',
  dugme: 'Sesler',
  hiz: 'Konuşma hızı',
  yavas: '🐢',
  hizli: '🐇',
  turkceYok: 'Bu cihazda Türkçe ses bulunamadı. Tabletin ayarlarından Türkçe konuşma sesi eklenebilir.',
  desteklenmiyor: 'Bu tarayıcı seslendirmeyi desteklemiyor.',
  dinle: 'Dinle',
  okuBaslik: 'Kendiliğinden ne okusun?',
  okuNot: 'Dokunarak istediğin her şey yine okunur (🔈, haber balonu).',
};
