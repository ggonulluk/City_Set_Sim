// Takip modu (Yaşayan şehir D): Gez'de bir araca ya da yayaya dokununca kamera onu izler,
// altta ne yaptığı adım adım anlatılır. Yalnızca kamera ve arayüz; simülasyon değişmez.
// Okunan cümlelerde sayı yok (kayda uygun).

import { HIZMETLER, type HizmetId } from './hizmetler';

export type TakipAmac =
  | 'ise' | 'eve' | 'alisveris' | 'ziyaret' | 'disaridan' | 'turist' | 'mac'
  | 'isciGelir' | 'isciDoner' | 'servisSabah' | 'servisAksam' | 'belediye' | 'cop' | 'posta' | 'kargo' | 'kargoDepo'
  | 'bugday' | 'ekmek' | 'tas' | 'urun' | 'ihracat' | 'ithal' | 'mikser' | 'sehirlerarasi' | 'gorev'
  | 'dugun' | 'gezi' | 'biryer' | 'yayaGezi' | 'yayaBiryer' | 'yayaOkul' | 'yayaOkulEv'
  | 'yayaIs' | 'yayaEv' | 'yayaDukkan' | 'yayaZiyaret' | 'yayaDurak'
  | 'yayaOtobus' | 'yayaBekler' | 'yayaBindi' | 'yayaIndi'
  | 'yayaToplan' | 'yayaToplandi' | 'yayaToplanEv'
  | 'yayaMac' | 'yayaSeyir' | 'yayaMacSevinc' | 'yayaMacEv'
  | 'rayYuru' | 'rayBekler' | 'rayBindi' | 'rayIndi' | 'rayDisari' | 'rayKonuk'
  | 'vapurYuru' | 'vapurBekler' | 'vapurBindi' | 'vapurIndi' | 'aktarma';

/** Gidilen hizmet binası dükkân değilse ne denir: gezi yeri ya da başka bir yer; listede olmayan (market, lokanta, AVM) alışveriştir. */
const BASKA: HizmetId[] = ['cami', 'kilise', 'otogar'];
const ALISVERIS: HizmetId[] = ['market', 'avm', 'lokanta', 'dondurma', 'restoran', 'pazar'];
export const geziYeri = (id: HizmetId | undefined): boolean => !!id && !!HIZMETLER[id].ziyaret && !BASKA.includes(id) && !ALISVERIS.includes(id);
export function varisAmaci(id: HizmetId | undefined, yaya: boolean): TakipAmac {
  if (geziYeri(id)) return yaya ? 'yayaGezi' : 'gezi';
  if (id && BASKA.includes(id)) return yaya ? 'yayaBiryer' : 'biryer';
  return yaya ? 'yayaDukkan' : 'alisveris';
}

export interface TakipAnlatim {
  ikon: string;
  /** Yolda: ne yapıyor */
  yolda: string;
  /** Varınca: ne olacak (zincirde sonraki adım) */
  vardi: string;
  /** Zincir adımları (varsa): kartta sırayla gösterilir, şu anki adım vurgulanır */
  zincir?: { adimlar: string[]; simdi: number };
}

/** Otobüs yolcusunun adımları (SORULAR 169). */
const YOLCU_ZINCIR = ['🚶 Yürü', '🚏 Bekle', '🚌 Bin', '👋 İn'];
const RAY_ZINCIR = ['🚶 Yürü', '🚉 Bekle', '🚆 Bin', '👋 İn'];

const VAPUR_ZINCIR = ['🚶 Yürü', '⚓ Bekle', '⛴️ Bin', '👋 İn'];
const TOPLAN_ZINCIR = ['🏠 Ev', '🚶 Yürü', '👪 Buluş', '🏠 Ev'];
const MAC_ZINCIR = ['🏠 Ev', '🚶 Yürü', '📣 Maç', '🏠 Ev'];

export const TAKIP: Record<TakipAmac, TakipAnlatim> = {
  ise: { ikon: '💼', yolda: 'Evinden çıktı, işe gidiyor.', vardi: 'İşine vardı. Bugün çok çalışacak!' },
  eve: { ikon: '🏠', yolda: 'İş bitti, evine dönüyor.', vardi: 'Evine vardı. Akşam yemeği zamanı!' },
  alisveris: { ikon: '🛍️', yolda: 'Alışverişe gidiyor.', vardi: 'Dükkâna vardı. Alışveriş başlasın!' },
  ziyaret: { ikon: '👋', yolda: 'Bir arkadaşını ziyarete gidiyor.', vardi: 'Arkadaşının evine vardı. Hoş geldin!' },
  disaridan: { ikon: '🛣️', yolda: 'Şehrin dışına doğru gidiyor.', vardi: 'Şehirden çıktı. Yine gel!' },
  turist: { ikon: '📸', yolda: 'Turistler şehrini gezmeye geldi.', vardi: 'Turistler vardı. Fotoğraf çekiyorlar!' },
  dugun: { ikon: '💐', yolda: 'Düğün konvoyu! Gelin arabası önde, arkadaşları peşinde.', vardi: 'Konvoy turunu tamamladı. Mutluluklar!' },
  mac: { ikon: '⚽', yolda: 'Maçı izlemeye stadyuma gidiyor.', vardi: 'Stadyuma vardı. Haydi takım!' },
  servisSabah: {
    ikon: '🚌', yolda: 'Okul servisi çocukları okula götürüyor.', vardi: 'Okula vardı. Dersler başlıyor!',
    zincir: { adimlar: ['🏠 Ev', '🚌 Servis', '🏫 Okul'], simdi: 1 },
  },
  servisAksam: {
    ikon: '🚌', yolda: 'Okul bitti, servis çocukları evlerine götürüyor.', vardi: 'Çocuklar evine vardı.',
    zincir: { adimlar: ['🏫 Okul', '🚌 Servis', '🏠 Ev'], simdi: 1 },
  },
  isciGelir: {
    ikon: '🚐', yolda: 'Servis, işçileri organize sanayiye götürüyor.', vardi: 'İşçiler fabrikaya vardı. Kolay gelsin!',
    zincir: { adimlar: ['🏠 Ev', '🚐 Servis', '🏭 Fabrika'], simdi: 1 },
  },
  isciDoner: {
    ikon: '🚐', yolda: 'İş bitti, servis işçileri evlerine götürüyor.', vardi: 'İşçiler evine vardı. İyi akşamlar!',
    zincir: { adimlar: ['🏭 Fabrika', '🚐 Servis', '🏠 Ev'], simdi: 1 },
  },
  belediye: { ikon: '🚌', yolda: 'Belediye otobüsü yolcu taşıyor.', vardi: 'Durağa vardı. Yolcular iniyor.' },
  cop: {
    ikon: '🗑️', yolda: 'Çöp kamyonu evlerin çöpünü topluyor.', vardi: 'Çöpler toplandı. Sokaklar tertemiz!',
    zincir: { adimlar: ['🏛️ Belediye', '🗑️ Kamyon', '🏠 Evler'], simdi: 1 },
  },
  posta: {
    ikon: '✉️', yolda: 'Posta aracı mektup götürüyor.', vardi: 'Mektup teslim edildi!',
    zincir: { adimlar: ['📮 Postane', '🚐 Posta aracı', '🏠 Ev'], simdi: 1 },
  },
  kargo: {
    ikon: '📦', yolda: 'Kargo kamyoneti paket götürüyor.', vardi: 'Paket teslim edildi!',
    zincir: { adimlar: ['📦 Depo', '🚚 Kamyonet', '🏠 Ev'], simdi: 1 },
  },
  kargoDepo: {
    ikon: '📦', yolda: 'Şehir dışından kargo deposuna paket getiriyor.', vardi: 'Paketler depoya vardı.',
    zincir: { adimlar: ['🛣️ Şehir dışı', '🚚 Kamyonet', '📦 Depo'], simdi: 1 },
  },
  bugday: {
    ikon: '🌾', yolda: 'Tarladan buğday aldı, fırına götürüyor.', vardi: 'Buğday fırına vardı. Fırında ekmek olacak!',
    zincir: { adimlar: ['🌾 Tarla', '🥖 Fırın', '🛒 Market'], simdi: 0 },
  },
  ekmek: {
    ikon: '🥖', yolda: 'Fırından taze ekmek aldı, markete götürüyor.', vardi: 'Ekmek markete vardı. Afiyet olsun!',
    zincir: { adimlar: ['🌾 Tarla', '🥖 Fırın', '🛒 Market'], simdi: 1 },
  },
  tas: {
    ikon: '🪨', yolda: 'Ocaktan taş aldı, fabrikaya götürüyor.', vardi: 'Taş fabrikaya vardı. Fabrikada eşya yapılacak!',
    zincir: { adimlar: ['🪨 Ocak', '🏭 Fabrika', '🏪 Dükkân'], simdi: 0 },
  },
  urun: {
    ikon: '🏭', yolda: 'Fabrikada yapılan eşyaları dükkâna götürüyor.', vardi: 'Eşyalar dükkâna vardı. Satışa hazır!',
    zincir: { adimlar: ['🪨 Ocak', '🏭 Fabrika', '🏪 Dükkân'], simdi: 1 },
  },
  ithal: { ikon: '🚚', yolda: 'Başka şehirden mal getiriyor.', vardi: 'Mallar dükkâna indi.' },
  ihracat: { ikon: '🌍', yolda: 'Fabrikanın ürünlerini başka şehirlere götürüyor.', vardi: 'Ürünler yola çıktı. Şehrin para kazandı!' },
  mikser: { ikon: '🏗️', yolda: 'Beton mikseri inşaata beton götürüyor.', vardi: 'Beton geldi. Yeni bina yükseliyor!' },
  sehirlerarasi: { ikon: '🚌', yolda: 'Şehirlerarası otobüs yolcu taşıyor.', vardi: 'Otobüs vardı. Yolcular iniyor.' },
  gorev: { ikon: '🚨', yolda: 'Yardıma koşuyor!', vardi: 'Yardım geldi. Her şey yolunda!' },
  gezi: { ikon: '🎡', yolda: 'Bugün gezmeye gidiyor.', vardi: 'Gezeceği yere vardı. İyi eğlenceler!' },
  biryer: { ikon: '🚗', yolda: 'Şehirde bir yere gidiyor.', vardi: 'Gideceği yere vardı.' },
  yayaGezi: { ikon: '🎈', yolda: 'Yürüyerek gezmeye gidiyor.', vardi: 'Gezeceği yere vardı. İyi eğlenceler!' },
  yayaBiryer: { ikon: '🚶', yolda: 'Şehirde bir yere yürüyor.', vardi: 'Gideceği yere vardı.' },
  yayaOkul: { ikon: '🎒', yolda: 'Çantasını aldı, okula yürüyor.', vardi: 'Okula vardı. Arkadaşları onu bekliyor!' },
  yayaOkulEv: { ikon: '🎒', yolda: 'Okul bitti, evine yürüyor.', vardi: 'Evine vardı. Şimdi oyun zamanı!' },
  yayaToplan: { ikon: '👪', yolda: 'Ailesiyle toplanma alanına yürüyor.', vardi: 'Evine döndü.', zincir: { adimlar: TOPLAN_ZINCIR, simdi: 1 } },
  yayaToplandi: { ikon: '👪', yolda: 'Toplanma alanında ailesiyle bekliyor.', vardi: 'Evine döndü.', zincir: { adimlar: TOPLAN_ZINCIR, simdi: 2 } },
  yayaToplanEv: { ikon: '👪', yolda: 'Toplanma bitti, ailesiyle evine dönüyor.', vardi: 'Evine döndü.', zincir: { adimlar: TOPLAN_ZINCIR, simdi: 3 } },
  yayaMac: { ikon: '📣', yolda: 'Atkısını taktı, takımının maçına yürüyor.', vardi: 'Maç yerine vardı. Haydi takım!', zincir: { adimlar: MAC_ZINCIR, simdi: 1 } },
  yayaSeyir: { ikon: '📣', yolda: 'Maçı izliyor, takımına tezahürat yapıyor.', vardi: 'Maç bitti, evine gitti.', zincir: { adimlar: MAC_ZINCIR, simdi: 2 } },
  yayaMacSevinc: { ikon: '🎉', yolda: 'Takımı kazandı! Sevinçle evine dönüyor.', vardi: 'Evine vardı. Maçı ailesine anlatacak!', zincir: { adimlar: MAC_ZINCIR, simdi: 3 } },
  yayaMacEv: { ikon: '📣', yolda: 'Maç bitti, evine dönüyor. Yine de takımını seviyor.', vardi: 'Evine vardı. Bir dahaki maçı bekleyecek.', zincir: { adimlar: MAC_ZINCIR, simdi: 3 } },
  yayaIs: { ikon: '🚶', yolda: 'Yürüyerek işe gidiyor.', vardi: 'İşine vardı.' },
  yayaEv: { ikon: '🚶', yolda: 'Yürüyerek evine dönüyor.', vardi: 'Evine vardı.' },
  yayaDukkan: { ikon: '🚶', yolda: 'Yürüyerek dükkâna gidiyor.', vardi: 'Dükkâna vardı.' },
  yayaZiyaret: { ikon: '🚶', yolda: 'Yürüyerek komşusuna gidiyor.', vardi: 'Komşusuna vardı.' },
  yayaDurak: { ikon: '🚉', yolda: 'Durağa yürüyor, oradan binip gidecek.', vardi: 'Durağa vardı. Şimdi binecek!' },
  yayaOtobus: { ikon: '🚏', yolda: 'Otobüs durağına yürüyor.', vardi: 'Yolculuğu bitti.', zincir: { adimlar: YOLCU_ZINCIR, simdi: 0 } },
  yayaBekler: { ikon: '🚏', yolda: 'Durakta otobüsü bekliyor.', vardi: 'Yolculuğu bitti.', zincir: { adimlar: YOLCU_ZINCIR, simdi: 1 } },
  yayaBindi: { ikon: '🚌', yolda: 'Otobüse bindi, yolculuk başladı!', vardi: 'Yolculuğu bitti.', zincir: { adimlar: YOLCU_ZINCIR, simdi: 2 } },
  yayaIndi: { ikon: '🚶', yolda: 'Otobüsten indi, gideceği yere yürüyor.', vardi: 'Gideceği yere vardı. Otobüsle geldi, yollar rahatladı!', zincir: { adimlar: YOLCU_ZINCIR, simdi: 3 } },
  rayYuru: { ikon: '🚉', yolda: 'Durağa yürüyor, oradan binip gidecek.', vardi: 'Yolculuğu bitti.', zincir: { adimlar: RAY_ZINCIR, simdi: 0 } },
  rayBekler: { ikon: '🚉', yolda: 'Durakta bekliyor, birazdan binecek.', vardi: 'Yolculuğu bitti.', zincir: { adimlar: RAY_ZINCIR, simdi: 1 } },
  rayBindi: { ikon: '🚆', yolda: 'Bindi, yolculuk başladı!', vardi: 'Yolculuğu bitti.', zincir: { adimlar: RAY_ZINCIR, simdi: 2 } },
  rayIndi: { ikon: '🚶', yolda: 'Durakta indi, gideceği yere yürüyor.', vardi: 'Gideceği yere vardı. Arabasız geldi, yollar rahatladı!', zincir: { adimlar: RAY_ZINCIR, simdi: 3 } },
  rayDisari: { ikon: '🧳', yolda: 'Trene biniyor, başka bir şehre gidecek.', vardi: 'Trenle şehirden ayrıldı. İyi yolculuklar!' },
  rayKonuk: { ikon: '🧳', yolda: 'Başka bir şehirden trenle geldi, gideceği yere yürüyor.', vardi: 'Gideceği yere vardı. Şehrine hoş geldi!' },
  vapurYuru: { ikon: '⚓', yolda: 'İskeleye yürüyor, vapurla karşıya geçecek.', vardi: 'Yolculuğu bitti.', zincir: { adimlar: VAPUR_ZINCIR, simdi: 0 } },
  vapurBekler: { ikon: '⚓', yolda: 'İskelede vapuru bekliyor.', vardi: 'Yolculuğu bitti.', zincir: { adimlar: VAPUR_ZINCIR, simdi: 1 } },
  vapurBindi: { ikon: '⛴️', yolda: 'Vapura bindi, karşı kıyıya geçiyor!', vardi: 'Yolculuğu bitti.', zincir: { adimlar: VAPUR_ZINCIR, simdi: 2 } },
  vapurIndi: { ikon: '🚶', yolda: 'Vapurdan indi, gideceği yere yürüyor.', vardi: 'Gideceği yere vardı. Denizden geldi, köprü rahatladı!', zincir: { adimlar: VAPUR_ZINCIR, simdi: 3 } },
  aktarma: { ikon: '🔁', yolda: 'İndi, öbür durağa yürüyor. Yolculuk sürüyor!', vardi: 'Yolculuğu bitti.' },
};

export const TAKIP_AYAR = {
  /** Dokunuşta araca yakınlık sınırı (NDC, ekran oranıyla düzeltilmiş) */
  yakin: 0.07,
  /** Varınca kart bu kadar saniye kalır, sonra kapanır */
  vardiBekle: 5,
  /** Takip başlayınca kamera en az bu kadar yakınlaşır (görüş yüksekliği) */
  yakinlik: 11,
  /** Kamera yumuşatma hızı */
  yumusak: 4,
};

export const TAKIP_METIN = {
  yaya: 'Yaya',
  taraftar: 'Taraftar',
  cocuk: 'Öğrenci',
  birak: '✖ Bırak',
  izliyor: '🎥 İzliyorsun',
};
