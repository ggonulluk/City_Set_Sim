// İsimli komşular (Yaşayan şehir B): beş sabit karakter, sırayla gelen ricalar, teşekkür ve hatıra.
// Ricalar rastgele değil, sıralı. Her komşunun sesi sabit: kadın komşuyu rehber, erkek komşuyu haber sesi okur.
import type { HizmetId } from './hizmetler';
import type { SusId } from './suslar';

export type KomsuId = 'firinci' | 'ogretmen' | 'ciftci' | 'itfaiyeci' | 'nine';

/** Ricanın koşulu: o türden en az `adet` hizmet binası, süs ya da nüfus. */
export type KomsuKosul = { hizmet: HizmetId; adet: number } | { sus: SusId; adet: number; /** Bu süs de olur. */ yaDa?: SusId } | { nufus: number };

export interface KomsuIstek {
  kosul: KomsuKosul;
  rica: string;
  /** Not 92: ricanın yeri; 📍 bu yapıların en az süslenmişine götürür (yoksa komşunun kendi yeri). */
  yer?: HizmetId;
  tesekkur: string;
  /** Albümde duran küçük hatıra */
  hatira: { ikon: string; kisa: string };
}

export interface Komsu {
  id: KomsuId;
  /** Ekranda görünen ad (okunmaz; konuşma cümlelerin içinde) */
  kisa: string;
  ikon: string;
  /** Kim okur: kadın komşu 'rehber', erkek komşu 'haber' sesi */
  sesi: 'rehber' | 'haber';
  /** Ne zaman tanışılır: ilk hizmet binası ya da nüfus */
  gelis: KomsuKosul;
  tanisma: string;
  istekler: KomsuIstek[];
}

export const KOMSULAR: Komsu[] = [
  {
    id: 'firinci', kisa: 'Hasan Usta', ikon: '👨‍🍳', sesi: 'haber', gelis: { hizmet: 'firin', adet: 1 },
    tanisma: 'Merhaba! Ben fırıncı Hasan Usta. Fırınımı kurduğun için çok teşekkürler!',
    istekler: [
      { kosul: { hizmet: 'tarla', adet: 1 }, rica: 'Ekmek için buğday lazım. Yakına bir buğday tarlası kurar mısın?', tesekkur: 'Buğday geldi, fırın mis gibi kokuyor! Sana sıcak bir simit ayırdım.', hatira: { ikon: '🥯', kisa: 'Sıcak simit' } },
      { kosul: { hizmet: 'market', adet: 1 }, rica: 'Ekmeklerimi satacak bir market olsa ne güzel olur!', tesekkur: 'Market açıldı, ekmekler sıcacık satılıyor. Bu köy ekmeği senin!', hatira: { ikon: '🥖', kisa: 'Köy ekmeği' } },
      { kosul: { sus: 'bank', adet: 3 }, rica: 'Komşular oturup sohbet etsin diye birkaç bank koyar mısın?', tesekkur: 'Banklar dolu, herkes sohbet ediyor. Al, sana kurabiye!', hatira: { ikon: '🍪', kisa: 'Kurabiye' } },
    ],
  },
  {
    id: 'ogretmen', kisa: 'Elif Öğretmen', ikon: '👩‍🏫', sesi: 'rehber', gelis: { hizmet: 'okul', adet: 1 },
    tanisma: 'Merhaba! Ben Elif Öğretmen. Okulumuz açıldı, çocuklar çok mutlu!',
    istekler: [
      { kosul: { hizmet: 'park', adet: 1 }, rica: 'Çocuklar okuldan sonra oynayacak bir park istiyor.', tesekkur: 'Park harika olmuş! Çocuklar sana bir resim çizdi.', hatira: { ikon: '🎨', kisa: 'Çocukların resmi' } },
      { kosul: { hizmet: 'kutuphane', adet: 1 }, rica: 'Kitap okumayı çok seviyoruz. Bir kütüphane kurar mısın?', tesekkur: 'Kütüphanede masal saati başladı. Bu kitabı sana imzaladım!', hatira: { ikon: '📖', kisa: 'İmzalı kitap' } },
      { kosul: { sus: 'cicek', adet: 6 }, yer: 'okul', rica: 'Okul yolları çiçeklerle süslensin, çocuklar sevinsin.', tesekkur: 'Yollar rengârenk! Çocuklar sana çiçekten bir taç ördü.', hatira: { ikon: '🌼', kisa: 'Çiçek tacı' } },
    ],
  },
  {
    id: 'ciftci', kisa: 'Ali Amca', ikon: '👨‍🌾', sesi: 'haber', gelis: { hizmet: 'tarla', adet: 1 },
    tanisma: 'Merhaba evlat! Ben çiftçi Ali Amca. Tarlamda buğday yetiştiriyorum.',
    istekler: [
      { kosul: { hizmet: 'ciftlik', adet: 1 }, rica: 'İnekler için bir çiftlik kurmak istiyorum. Yardım eder misin?', tesekkur: 'İnekler yeni evlerine yerleşti. İşte sana taze süt!', hatira: { ikon: '🥛', kisa: 'Taze süt' } },
      { kosul: { hizmet: 'sukulesi', adet: 2 }, rica: 'Tarlalar susadı. Bir su kulesi daha kurar mısın?', tesekkur: 'Tarlalar suya kandı, ekinler boy verdi. Sağ ol!', hatira: { ikon: '🌻', kisa: 'Ayçiçeği' } },
      { kosul: { sus: 'susAgaci', adet: 5 }, rica: 'Ağaç dikelim, kuşlar yuva yapsın.', tesekkur: 'Kuşlar şarkı söylüyor! Bahçemden sana bir sepet elma.', hatira: { ikon: '🍎', kisa: 'Bir sepet elma' } },
    ],
  },
  {
    id: 'itfaiyeci', kisa: 'Zeynep', ikon: '👩‍🚒', sesi: 'rehber', gelis: { hizmet: 'itfaiye', adet: 1 },
    tanisma: 'Merhaba! Ben itfaiyeci Zeynep. Şehri birlikte güvende tutacağız.',
    istekler: [
      { kosul: { hizmet: 'hastane', adet: 1 }, rica: 'Biri hastalanırsa hemen yardım alsın. Bir hastane kurar mısın?', tesekkur: 'Hastane hazır, içim rahatladı. Bu kask artık senin!', hatira: { ikon: '⛑️', kisa: 'Kask' } },
      { kosul: { sus: 'lamba', adet: 4 }, rica: 'Akşamları sokaklar aydınlık olsun. Birkaç lamba koyar mısın?', tesekkur: 'Sokaklar pırıl pırıl! Sana bir el feneri getirdim.', hatira: { ikon: '🔦', kisa: 'El feneri' } },
      { kosul: { hizmet: 'itfaiye', adet: 2 }, rica: 'Şehir büyüdü. Uzak mahallelere de bir itfaiye istasyonu gerekiyor.', tesekkur: 'Artık her mahalleye çabucak yetişiyoruz. Bu oyuncak itfaiye aracı senin!', hatira: { ikon: '🚒', kisa: 'Oyuncak itfaiye' } },
    ],
  },
  {
    id: 'nine', kisa: 'Fatma Nine', ikon: '👵', sesi: 'rehber', gelis: { nufus: 60 },
    tanisma: 'Merhaba yavrum! Ben Fatma Nine. Bu mahallede oturuyorum.',
    istekler: [
      { kosul: { sus: 'bank', adet: 2 }, rica: 'Yürürken dinlenmek için evlerin yanına bank koyar mısın?', tesekkur: 'Bankta oturup kuşları seyrediyorum. Sana bir atkı ördüm!', hatira: { ikon: '🧶', kisa: 'Örgü atkı' } },
      { kosul: { sus: 'cesme', adet: 1 }, yer: 'park', rica: 'Parkta su içmek için bir çeşme olsa ne iyi olur.', tesekkur: 'Çeşmenin suyu buz gibi! Sana nane şekeri getirdim.', hatira: { ikon: '🍬', kisa: 'Nane şekeri' } },
      { kosul: { sus: 'kafe', adet: 1, yaDa: 'cayBahcesi' }, rica: 'Arkadaşlarımla oturup çay içeceğimiz bir kafe istiyorum.', tesekkur: 'Çayımızı içip çok güzel sohbet ettik. Bu pasta senin için!', hatira: { ikon: '🍰', kisa: 'Ev yapımı pasta' } },
    ],
  },
];

export const KOMSU_AYAR = {
  /** Teşekkürden ya da tanışmadan sonra yeni rica kaç oyun saati sonra gelir */
  bekle: 10,
};

export const KOMSULAR_METIN = {
  dugme: '🏘️ Komşularım',
  bos: 'Henüz kimseyle tanışmadın. Fırın, okul, tarla ya da itfaiye kurunca komşuların gelir.',
  tamam: 'Bütün ricaları yerine getirdin. Çok teşekkürler!',
  sonra: 'Birazdan bir ricası olacak.',
};
