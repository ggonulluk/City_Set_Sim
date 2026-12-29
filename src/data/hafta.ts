import { HIZMETLER, type HizmetId } from './hizmetler';

/** Ebeveyn özeti (SORULAR 212): ⚙️ Ayarlar > 👪 Ebeveyn. Büyükler için; okunmaz, yalnızca ekranda. */
export const HAFTA = {
  /** Bu hafta ve önceki üç hafta saklanır. */
  hafta: 4,
  /** Son dokunuştan sonra bu kadar saniye oynanmış sayılır (açık unutulan tablet sayılmasın). */
  bosta: 180,
  /** Birikenler bu kadar saniyede bir cihaza yazılır. */
  yaz: 30,
  /** Bir konuda en çok kaç şey adıyla yazılır. */
  enCok: 4,
};

export type KonuId = 'ulasim' | 'mahalle' | 'hizmet' | 'gezme' | 'doga' | 'uretim' | 'enerji' | 'para';
export const KONULAR: Record<KonuId, { ikon: string; ad: string }> = {
  ulasim: { ikon: '🛣️', ad: 'Yol ve ulaşım' },
  mahalle: { ikon: '🏠', ad: 'Evler ve iş yerleri' },
  hizmet: { ikon: '🏫', ad: 'Okul, sağlık ve hizmetler' },
  gezme: { ikon: '🎡', ad: 'Gezme, spor ve kültür' },
  doga: { ikon: '🌳', ad: 'Doğa' },
  uretim: { ikon: '🌾', ad: 'Tarım ve üretim' },
  enerji: { ikon: '💧', ad: 'Su ve elektrik' },
  para: { ikon: '🪙', ad: 'Para yönetimi' },
};

/** Bina olmayan işler. `kez`: kare değil, kaç kez yapıldığı sayılır. */
export const ISLER = {
  yol: { konu: 'ulasim', ad: 'yol çizdi', kez: true },
  kavsak: { konu: 'ulasim', ad: 'kavşak kurdu', kez: true },
  ray: { konu: 'ulasim', ad: 'ray döşedi', kez: true },
  patika: { konu: 'ulasim', ad: 'patika çizdi', kez: true },
  durak: { konu: 'ulasim', ad: 'otobüs durağı' },
  gecit: { konu: 'ulasim', ad: 'yaya geçidi' },
  yayaUst: { konu: 'ulasim', ad: 'yaya üst geçidi' },
  asansor: { konu: 'ulasim', ad: 'üst geçide asansör' },
  konut: { konu: 'mahalle', ad: 'konut bölgesi boyadı', kez: true },
  ticaret: { konu: 'mahalle', ad: 'dükkân bölgesi boyadı', kez: true },
  sanayi: { konu: 'mahalle', ad: 'fabrika bölgesi boyadı', kez: true },
  agac: { konu: 'doga', ad: 'ağaç' },
  sus: { konu: 'doga', ad: 'çiçek ve süs' },
  arazi: { konu: 'doga', ad: 'araziyi şekillendirdi', kez: true },
  vergi: { konu: 'para', ad: 'vergiyi değiştirdi', kez: true },
  gise: { konu: 'para', ad: 'gişe ücretini değiştirdi', kez: true },
  kredi: { konu: 'para', ad: 'kredi aldı', kez: true },
} as const satisfies Record<string, { konu: KonuId; ad: string; kez?: boolean }>;
export type IsId = keyof typeof ISLER;

const KONU_HIZMET: Partial<Record<KonuId, HizmetId[]>> = {
  ulasim: ['otogar', 'trenGari', 'havalimani', 'liman', 'benzinci', 'tamirci'],
  doga: ['park', 'geridonusum', 'barinak'],
  uretim: ['tarla', 'ambar', 'firin', 'market', 'ciftlik', 'bahce', 'balikci', 'tasocagi', 'maden', 'pazar', 'kargo'],
  enerji: ['sukulesi', 'aritma', 'ruzgar', 'gunes', 'santral', 'baraj', 'yagmurdeposu'],
  hizmet: ['okul', 'lise', 'universite', 'hastane', 'saglikOcagi', 'itfaiye', 'polis', 'belediye', 'banka', 'postane', 'cami', 'kilise', 'kutuphane', 'teknoloji', 'firlatma'],
};
const konuOf = new Map(Object.entries(KONU_HIZMET).flatMap(([k, l]) => l!.map((id) => [id, k as KonuId] as const)));
export const hizmetKonusu = (id: HizmetId): KonuId => konuOf.get(id) ?? 'gezme';

/** Özel adlar cümle içinde de büyük harfle yazılır. */
const OZEL_AD = new Set<HizmetId>(['ayasofya', 'sultanahmet', 'suleymaniye', 'galata', 'kizkulesi', 'topkapi', 'dolmabahce', 'beylerbeyi', 'haydarpasa', 'izmirSaat', 'asansor', 'kadifekale', 'anitkabir', 'ankaraKalesi', 'birinciMeclis']);
export const hizmetAdi = (id: HizmetId): string => (OZEL_AD.has(id) ? HIZMETLER[id].ad : HIZMETLER[id].ad.toLocaleLowerCase('tr-TR'));

export const HAFTA_METIN = {
  baslik: '👪 Bu hafta neler yaptı?',
  dugmeAciklama: 'Büyükler bu hafta neler kurduğunu görebilir.',
  geri: '‹ Ayarlar',
  onceki: '‹ Önceki',
  sonraki: 'Sonraki ›',
  gunler: ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'],
  sure: (dk: number) => {
    if (dk < 1) return '1 dakikadan az';
    const s = Math.floor(dk / 60), d = dk % 60;
    return [s ? `${s} saat` : '', d ? `${d} dakika` : ''].filter(Boolean).join(' ');
  },
  ozet: (gun: number, sure: string, buHafta: boolean) => `${buHafta ? 'Bu hafta' : 'O hafta'} ${gun} gün, toplam ${sure} oynadı.`,
  bos: (buHafta: boolean) => (buHafta ? 'Bu hafta henüz oynanmadı.' : 'O hafta oynanmadı.'),
  dakika: 'Çubukların üstündeki sayılar dakikadır.',
  denedi: '🧱 Neleri denedi',
  denemedi: 'Yeni bir şey kurmadı, şehrini gezdi.',
  kez: (n: number, ad: string) => `${n} kez ${ad}`,
  adet: (n: number, ad: string) => `${n} ${ad}`,
  daha: (n: number) => `${n} çeşit daha`,
  gizlilik: 'Bu özet yalnızca bu cihazda durur, hiçbir yere gönderilmez. Son dört hafta saklanır. Cihazda birden çok çocuk oynuyorsa hepsi birlikte sayılır.',
  sil: '🗑️ Özeti sil',
  silSor: 'Dört haftanın özeti silinsin mi? Şehirler silinmez.',
  silindi: 'Özet silindi',
};

export type KavramId = 'su' | 'yemek' | 'orman' | 'ulasim' | 'enerji' | 'geri' | 'karar' | 'yardim' | 'herkes' | 'hayvan' | 'para' | 'mahalle' | 'spor' | 'uzay';
export const KAVRAMLAR: Record<KavramId, { ikon: string; ad: string }> = {
  su: { ikon: '💧', ad: 'Suyun yolu ve tasarruf' },
  yemek: { ikon: '🌾', ad: 'Yiyecek nereden gelir' },
  orman: { ikon: '🌲', ad: 'Ağaç ve orman' },
  ulasim: { ikon: '🚦', ad: 'Trafik ve toplu taşıma' },
  enerji: { ikon: '🌬️', ad: 'Temiz enerji' },
  geri: { ikon: '♻️', ad: 'Geri dönüşüm' },
  karar: { ikon: '🗳️', ad: 'Birlikte karar verme' },
  yardim: { ikon: '🤝', ad: 'Yardımlaşma' },
  herkes: { ikon: '♿', ad: 'Herkes için şehir' },
  hayvan: { ikon: '🐾', ad: 'Hayvan sevgisi' },
  para: { ikon: '🪙', ad: 'Vergi ve borç' },
  mahalle: { ikon: '🏘️', ad: 'İyi bir mahalle' },
  spor: { ikon: '🏅', ad: 'Spor ve takım' },
  uzay: { ikon: '🛰️', ad: 'Uzay ve teknoloji' },
};

/**
 * Oyunun gerçekten bildiği olay → konu, büyüğe yazılan cümle, sohbet sorusu.
 * “Öğrendi” denmez: oyun yalnızca karşılaştığını bilir. Sorular açık uçlu, tek doğru cevabı yok.
 */
export const KANITLAR: Record<string, { konu: KavramId; metin: string; soru: string }> = {
  'ders:su': { konu: 'su', metin: '“Damladan Musluğa” dersini bitirdi', soru: 'Musluğu açınca gelen su sence nereden yola çıkıyor?' },
  suKampanya: { konu: 'su', metin: 'Su tasarrufu kampanyası başlattı', soru: 'Şehrinde su azalınca ne yaptın? Biz evde ne yapabiliriz?' },
  'rozet:suDostu': { konu: 'su', metin: 'Kurak yazda su biriktirdi', soru: 'Yazın hiç yağmur yağmazsa şehirde neler olur?' },
  'ders:tarim': { konu: 'yemek', metin: '“Tarladan Sofraya” dersini bitirdi', soru: 'Bu ekmek soframıza gelene kadar kimlerin elinden geçmiştir?' },
  'ders:orman': { konu: 'orman', metin: '“Orman Ne İşe Yarar?” dersini bitirdi', soru: 'Ormanlar olmasa sence neler değişirdi?' },
  'rozet:ormanDostu': { konu: 'orman', metin: 'Şehrinin çevresini ormanla kapladı', soru: 'Şehrinin çevresine neden bu kadar ağaç diktin?' },
  'rozet:filiz': { konu: 'orman', metin: 'Evlerin yanına ağaç ve çiçek dikti', soru: 'Bizim sokağa bir ağaç dikebilsen nereye dikerdin?' },
  'rozet:yesilSehir': { konu: 'orman', metin: 'Büyük ve yeşil bir şehir kurdu', soru: 'Büyük bir şehir nasıl yeşil kalabilir?' },
  'ders:trafik': { konu: 'ulasim', metin: '“Ulaşım Akademisi” dersini bitirdi', soru: 'Yollar neden tıkanıyor? Sen olsan nasıl çözerdin?' },
  'ders:sinyal': { konu: 'ulasim', metin: '“Akıllı Işık” dersini bitirdi', soru: 'Trafik ışığı akıllı olsa sence neye bakardı?' },
  arabasizGun: { konu: 'ulasim', metin: 'Arabasız gün düzenledi', soru: 'Bir gün hiç araba olmasa sokakta ne yapmak isterdin?' },
  'rozet:yolcuDostu': { konu: 'ulasim', metin: 'Daha çok kişiyi toplu taşımaya bindirdi', soru: 'İnsanlar arabayı bırakıp otobüse binsin diye ne yaptın?' },
  merkezPlan: { konu: 'ulasim', metin: 'Görev Modu’nda istasyonu ve yolu işe yarayan yere kurdu', soru: 'İtfaiye bir yere geç kalıyorsa sen olsan ne yapardın?' },
  'rozet:pedal': { konu: 'ulasim', metin: 'Halkı yürüyen ve pedal çeviren bir şehir kurdu', soru: 'Bizim mahallede nereye yürüyerek gidebiliriz?' },
  'rozet:trafikKurali': { konu: 'ulasim', metin: 'Yaya geçidi ve ışıklarla yolları güvenli yaptı', soru: 'Karşıya geçerken nelere bakıyoruz, neden?' },
  'rozet:temizEnerji': { konu: 'enerji', metin: 'Elektriğin hepsini rüzgâr ve güneşten üretti', soru: 'Rüzgâr esmediği gün elektriği nereden bulurdun?' },
  geridonusum: { konu: 'geri', metin: 'Geri dönüşüm merkezi kurdu', soru: 'Çöpe attığımız şeylerden hangisi yeniden işe yarar?' },
  'rozet:geriDonusum': { konu: 'geri', metin: 'Evlerin çoğunun atığını geri dönüştürdü', soru: 'Bizim evde geri dönüşüm için ne yapabiliriz?' },
  oylama: { konu: 'karar', metin: 'Mahallenin oyladığı şeyi kurdu', soru: 'Herkes başka şey isteyince karar nasıl verilmeli?' },
  'rozet:mahalleSesi': { konu: 'karar', metin: 'Mahallenin sesini iki kez dinledi', soru: 'Ailece bir oylama yapsak neyi oylayalım?' },
  komsu: { konu: 'yardim', metin: 'Bir komşuya yardım etti', soru: 'Şehrinde kime yardım ettin? Neye ihtiyacı vardı?' },
  'rozet:iyiKomsu': { konu: 'yardim', metin: 'Beş komşusuna yardım etti', soru: 'Bizim komşulardan birine nasıl yardım edebiliriz?' },
  gonullu: { konu: 'yardim', metin: 'Gönüllüleri topladı', soru: 'Gönüllü olmak ne demek? Sen neye gönüllü olurdun?' },
  'rozet:gonullu': { konu: 'yardim', metin: 'Üç kez gönüllüleri topladı', soru: 'Mahallemiz için birlikte ne yapabiliriz?' },
  'rozet:herkesIcin': { konu: 'herkes', metin: 'Yaşlılar ve tekerlekli sandalyedekiler için kolay bir şehir kurdu', soru: 'Tekerlekli sandalyedeki biri bizim sokakta rahat gezebilir mi?' },
  yavru: { konu: 'hayvan', metin: 'Yavru bir köpeğe yuva buldu', soru: 'Üşüyen bir yavru görsek ne yapardık?' },
  'rozet:hayvanDostu': { konu: 'hayvan', metin: 'Üç yavru köpeğe yuva buldu', soru: 'Sokaktaki hayvanlar için evden ne yapabiliriz?' },
  vergi: { konu: 'para', metin: 'Vergi düzeyini değiştirdi', soru: 'Vergiyi değiştirince şehirde ne oldu? Vergi neye yarıyor?' },
  kredi: { konu: 'para', metin: 'Belediye kredisi aldı', soru: 'Borç alınca ne kazandın, sonra ne ödedin?' },
  'rozet:ornekMahalle': { konu: 'mahalle', metin: 'Dükkânı, okulu ve yeşili bir arada bir mahalle kurdu', soru: 'Bizim mahallede en çok neyi seviyorsun, ne eksik?' },
  'rozet:sporcu': { konu: 'spor', metin: 'Üç ayrı spor için tesis kurdu', soru: 'Hangi sporu denemek isterdin?' },
  'rozet:sampiyon': { konu: 'spor', metin: 'Takımı yılın kupasını kazandı', soru: 'Takımın kaybettiğinde ne yaptın?' },
  'rozet:uzay': { konu: 'uzay', metin: 'Şehrinin ilk uydusunu uzaya gönderdi', soru: 'Uydu şehrine ne işe yaradı?' },
};

export const SOFRA = {
  baslik: '💬 Sofrada sorabilirsiniz',
  konuBaslik: '💡 Hangi konularla karşılaştı',
  enCok: 2,
  /** Özel bir konu çıkmayan haftada. */
  genel: ['Şehrinde en sevdiğin yer neresi? Neden orası?', 'Bir gün belediye başkanı olsan ilk ne yapardın?'],
};
