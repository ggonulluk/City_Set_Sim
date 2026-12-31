/**
 * Şehir karnesi (SORULAR 302, docs/plan-doyan-sehir.md "Genel karne taslağı"): yalnızca Usta Başkan'da.
 * Her yıl kendi ortalamasıyla yazılır ve değişmez; genel puan yılların ortalamasıdır, son günün değil.
 * `acik: false`: ölçüm, düğme, haber ve kayıt yok.
 */
export type KarneOlcu = 'refah' | 'mahalle' | 'trafik' | 'nufus' | 'kasa';

export const KARNE = {
  acik: true,
  /** Puandaki paylar (toplam 100). */
  pay: { refah: 40, mahalle: 20, trafik: 15, nufus: 15, kasa: 10 } as Record<KarneOlcu, number>,
  /** Bu nüfusta nüfus ölçüsü tam puan alır. */
  nufusTam: 3000,
  /** Kaç oyun saatinde bir ölçülür. */
  olcSaat: 3,
  /** Bir karne yılı kaç aydır. */
  yilAy: 12,
  /** Kayıtta tutulan en çok yıl. */
  enCokYil: 100,
};

export const KARNE_SIRASI: KarneOlcu[] = ['refah', 'mahalle', 'trafik', 'nufus', 'kasa'];

/** Yalnızca ekranda duran yazılar (okunmaz). */
export const KARNE_KART = {
  dugme: '🎓 Karnem',
  baslik: '🎓 Şehir karnem',
  olcu: {
    refah: { ikon: '🌟', ad: 'Refah' },
    mahalle: { ikon: '🏘️', ad: 'Geride kalan mahalle' },
    trafik: { ikon: '🚗', ad: 'Trafik' },
    nufus: { ikon: '👥', ad: 'Nüfus' },
    kasa: { ikon: '🛡️', ad: 'Sağlam kasa' },
  } as Record<KarneOlcu, { ikon: string; ad: string }>,
  ortalama: (n: number) => (n === 1 ? 'İlk yılın puanı' : `${n} yılın ortalaması`),
  suruyor: (ay: number) => `Bu yıl şimdiye kadar · ${ay}. ay`,
  yil: (n: number) => `${n}. yıl`,
  buYil: 'Bu yıl',
  tablo: 'Yıl yıl',
  tabloAlt: 'Biten yılın puanı değişmez. Sütunlar 100 üzerinden, 👥 yıl sonu nüfusu.',
  puan: 'Puan',
  /** Arsa satışı (SORULAR 315): yalnızca satış olan şehirde görünür, puana katılmaz. */
  satis: { ikon: '🏷️', ad: 'Satılan arsa' }, satisAlt: '🏷️ o yıl satılan arsa; puanı etkilemez.',
  goster: '📍 Mahalleyi göster',
  eksik: (ad: string, l: string[]) => `${ad}: ${l.join(', ')}`,
};

/** Okunan cümleler. */
export const KARNE_METIN = {
  bos: 'Karnen birkaç saat içinde dolmaya başlayacak.',
  haber: 'Bir yıl bitti. Şehir karnene yeni yılın puanı yazıldı.',
  /** En çok puan bekleyen ölçünün cümlesi. */
  ogut: {
    refah: 'En çok puanı refah bekliyor. Refah kartında en düşük satıra bak.',
    mahalle: 'En çok puanı geride kalan mahalle bekliyor. Oradaki eksikleri tamamla.',
    trafik: 'En çok puanı trafik bekliyor. Sıkışan yolun yanına ikinci bir yol ya da toplu taşıma düşün.',
    nufus: 'En çok puanı nüfus bekliyor. Şehir iş, ev ve hizmet birlikte artınca büyür.',
    kasa: 'En çok puanı kasa bekliyor. Yeni bir şey kurmadan önce kenara yedek para ayır.',
  } as Record<KarneOlcu, string>,
};

/**
 * Karne yarışı (SORULAR 305): aynı haritada, aynı sürede iki şehir; karneler dosyayla paylaşılır (hesap ve sunucu yok).
 * `acik: false`: düğmeler, dosya ve bölüm yok; karne tek başına çalışır.
 */
export const YARIS = { acik: true, sureler: [2, 4, 10] as readonly number[], sure: 4 };

/** Yalnızca ekranda duran yazılar. */
export const YARIS_KART = {
  baslik: '🏁 Karne yarışı',
  kur: '🤝 Yarış kur',
  ac: '📂 Arkadaşının dosyasını aç',
  gonder: '📤 Karnemi arkadaşıma gönder',
  gonderBas: '📤 Yarışı arkadaşıma gönder',
  gonderAlt: 'Dosya iner. Mesajla gönder; arkadaşın oyunda açınca aynı haritada başlar. İçinde yalnızca şehir adın ve puanların var.',
  sure: (n: number) => `${n} yıl`,
  sureAlt: { 2: 'Yaklaşık 2,5 saat · ⏩ ile 50 dakika', 4: 'Yaklaşık 5 saat · ⏩ ile 1 saat 40 dakika', 10: 'Yaklaşık 12 saat · ⏩ ile 4 saat' } as Record<number, string>,
  harita: '🗺️ Harita',
  basla: '🏁 Yeni şehirle başla',
  katil: '🏁 Bu yarışa katıl',
  sakla: '💾 Önce şehrimi dosyaya kaydet',
  uyari: 'Şimdiki şehrin kapanır ve yerine yarış şehri açılır.',
  geri: '‹ Karneye dön',
  durum: (yil: number, sure: number) => (yil >= sure ? `${sure} yıl tamamlandı` : `${yil + 1}. yıl / ${sure}`),
  sen: 'Sen',
  arkadas: 'Arkadaşın',
  kisa: 'Ark.',
  ilk: (n: number, sure: number) => (n < sure ? `İkinizin de bitirdiği ilk ${n} yıl` : `${sure} yılın tamamı`),
  bekle: 'Karşılaştırma, ikinizin de ilk yılı bitince başlar.',
  neden: (ad: string) => `Farkın en büyük parçası: ${ad}`,
  toplam: 'Toplam',
  farkli: (kim: string) => `⚠️ ${kim}: bir süre başka oyun türünde ya da basit ekonomiyle oynandı.`,
  yarisAd: (ad: string, sure: number) => `${ad} · ${sure} yıl`,
  hata: { bozuk: 'Bu dosya bir yarış dosyası değil ya da bozulmuş.', yeni: 'Bu dosya oyunun daha yeni bir sürümünden. Sayfayı yenileyip yeniden dene.' } as Record<string, string>,
};

/** Okunan cümleler. */
export const YARIS_METIN = {
  kur: 'Süreyi ve haritayı seç. Arkadaşın da aynı haritada oynar.',
  davet: 'Arkadaşın seni yarışa çağırıyor. Katılırsan aynı haritada yeni bir şehir kurarsın.',
  basladi: 'Yarış başladı! Karnedeki düğmeyle yarışı arkadaşına gönder.',
  katildin: 'Yarışa katıldın! Arkadaşınla aynı haritadasın.',
  bitti: 'Yarış bitti! Karneni arkadaşına gönder.',
  onde: 'Karnen şimdilik önde.',
  geride: 'Arkadaşının karnesi şimdilik önde.',
  berabere: 'İki karne başa baş.',
  kazandi: 'Yarışı senin şehrin kazandı!',
  kaybetti: 'Yarışı arkadaşının şehri kazandı. Hangi ölçüde öne geçtiğine bak.',
  esit: 'Yarış berabere bitti!',
};
