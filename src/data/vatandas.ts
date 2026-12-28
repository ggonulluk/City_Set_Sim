import type { HizmetId } from './hizmetler';

/**
 * Vatandaşlık (Not 56): 🗳️ mahalle oylaması ve 🧾 "Vergim nereye gidiyor?".
 * Siyaset yok: oylanan şey mahallenin ihtiyacı (park, kütüphane...). Evler, yakınlarında
 * olmayan şeye oy verir; çocuğun da bir oyu var. Kazanan kurulunca mahalle teşekkür eder.
 */
export const OYLAMA = {
  /** Bu nüfustan sonra oylama olur. */
  nufus: 80,
  /** Oylama bu saatte başlar. */
  basSaat: 10,
  /** Kaç oyun saati sürer (oylar yavaş yavaş gelir). */
  sureSaat: 8,
  /** Sonuçtan sonra kazananı kurmak için gün. */
  kurGun: 3,
  /** İki oylama arası (gün, sonuçlanınca sayılır). */
  araGun: 3,
  /** Seçenek sayısı. */
  secenek: 3,
  /** Oylanabilecek mahalle yapıları ve evlerin "eksikliğini" ölçen kapsam (yoksa en yakın aynı yapı). */
  havuz: ['park', 'kutuphane', 'dondurma', 'sinema', 'barinak', 'geridonusum', 'lokanta', 'market', 'basketbol', 'havuz'] as HizmetId[],
  /** Bu kadar kare içinde aynı yapı varsa ev ona daha az ister. */
  yakin: 8,
  /** Oy kararındaki tohumlu kişisel zevk payı (0..1). */
  zevk: 0.45,
  /** SORULAR 277: oylama tek mahallede olur. `acik: false`: bütün şehir oy verir, kazanan her yere kurulabilir (eski kural). */
  mahalle: { acik: true, /** Kazanan mahallenin en çok bu kadar kare dışına kurulabilir. */ pay: 3, /** 📍 sonrası çerçeve bu kadar saniye görünür. */ sure: 14 },
};

/** Oylamanın yeri (SORULAR 277): yalnızca ekranda. */
export const OYLAMA_KART = {
  soru: (ad: string) => `${ad}: buraya ne yapalım?`,
  kim: (n: number) => `Bu mahalledeki ${n} ev oy veriyor`,
  basladi: (ad: string) => `🗳️ ${ad} için oylama başladı! Komşular oy veriyor. Sen de oyunu ver: 🗳️ düğmesine dokun`,
  goster: '📍 Mahalleyi göster',
  kur: '📍 Nereye?',
};

export const OYLAMA_METIN = {
  dugme: '🗳️',
  baslik: '🗳️ Mahalle oylaması',
  soru: 'Mahallemize ne yapalım?',
  basladi: '🗳️ Mahalle oylaması başladı! Komşular oy veriyor. Sen de oyunu ver: 🗳️ düğmesine dokun',
  sure: (saat: number) => `Oylamanın bitmesine ${saat} saat`,
  oyVer: 'Oy ver',
  oyVerdin: 'Oyunu verdin ✔',
  cocukOy: 'Senin oyun da sayıldı. Her oy önemli!',
  oySayi: (n: number) => `${n} oy`,
  // Okunan cümleler sabit (Not 83): ad kendi kaydından, kalan sabit cümleler kayıtlı; sayı okunmaz
  sonuc: (ikon: string, ad: string) => `🗳️ ${OYLAMA_METIN.parca.oyladi} ${OYLAMA_METIN.parca.kazanan}: ${ikon} ${ad}. ${OYLAMA_METIN.parca.sevinir}`,
  bekliyor: (ikon: string, ad: string, gun: number) => `Kazanan: ${ikon} ${ad}. Kurmak için ${gun} gün var`,
  yapildi: (ikon: string, ad: string) => `🎉 ${ikon} ${ad}: ${OYLAMA_METIN.parca.yapildi} ${OYLAMA_METIN.parca.tesekkur} 💛`,
  /** Haberlerin sabit cümleleri: her biri ayrı kayıt; aradaki ad kendi kaydından okunur (Not 83). */
  parca: {
    oyladi: 'Mahalle oyladı!',
    kazanan: 'Kazanan',
    sevinir: 'Kurarsan komşular çok sevinir',
    yapildi: 'Oylamanın kazananı yapıldı!',
    tesekkur: 'Mahalle, sözünü tuttuğun için teşekkür ediyor',
  },
  /** Kartı açınca okunan süre (sayısız). */
  sureSoz: { uzun: 'Oylama daha sürüyor', az: 'Oylama birazdan bitiyor' },
  kurSoz: { var: 'Kurmak için birkaç gün var', az: 'Acele et, kurmak için az zaman kaldı' },
  /** SORULAR 277: oylama tek mahallede; çerçeve haritada parlar. */
  yerSoz: 'Bu oylama tek bir mahalle için. Mahallenin yeri haritada parlıyor',
  cerceve: 'Onu parlayan çerçevenin içine kur',
  uzak: 'Güzel oldu! Ama oy veren mahalle hâlâ bekliyor. Onu parlayan çerçevenin içine kur 📍',
  gecti: 'Oylamanın kazananı kurulmadı. Olsun, yakında yeni bir oylama olacak 🗳️',
  ders: 'Oylamada en çok oyu alan kazanır. Herkes aynı şeyi istemez; çoğunluğun seçtiğini yapmak adildir.',
};

/** Vergi kalemleri: hizmet binalarının bakımı nereye gidiyor (çocuğa yalın anlatım). */
export type VergiKalem = 'egitim' | 'saglik' | 'guvenlik' | 'altyapi' | 'park' | 'doga' | 'is' | 'yol';

export const VERGI_KALEM: Record<VergiKalem, { ikon: string; ad: string; renk: string }> = {
  egitim: { ikon: '🏫', ad: 'Okullar ve kütüphane', renk: '#f2b65a' },
  saglik: { ikon: '🏥', ad: 'Hastane ve sağlık ocağı', renk: '#e8645a' },
  guvenlik: { ikon: '🚒', ad: 'İtfaiye ve polis', renk: '#5a8fe8' },
  altyapi: { ikon: '💡', ad: 'Su ve elektrik', renk: '#4fb7c9' },
  park: { ikon: '🎡', ad: 'Park ve eğlence', renk: '#7cc35a' },
  doga: { ikon: '♻️', ad: 'Doğa ve hayvanlar', renk: '#3f9b4a' },
  is: { ikon: '🏦', ad: 'Yiyecek, iş ve ticaret', renk: '#b08ad6' },
  yol: { ikon: '🛣️', ad: 'Yolların bakımı', renk: '#8a8f96' },
};

export const VERGI_SIRASI: VergiKalem[] = ['egitim', 'saglik', 'guvenlik', 'altyapi', 'park', 'doga', 'is', 'yol'];

/** Kapsamı olmayan ya da özel yapılar. */
export const VERGI_OZEL: Partial<Record<HizmetId, VergiKalem>> = {
  kutuphane: 'egitim', muze: 'egitim', geridonusum: 'doga', barinak: 'doga', belediye: 'is', pazar: 'is',
};

/** Sayının iyelik eki (1'i, 2'si, 3'ü ...). */
const EK: Record<number, string> = { 1: "'i", 2: "'si", 3: "'ü", 4: "'ü", 5: "'i", 6: "'sı", 7: "'si", 8: "'i", 9: "'u", 10: "'u" };

export const VERGI_METIN = {
  dugme: '🧾 Vergim nereye gidiyor?',
  baslik: '🧾 Vergim nereye gidiyor?',
  ust: 'Herkes biraz vergi öder. Belediye bu parayla herkesin kullandığı şeyleri yapar ve bakar.',
  /** En büyük kalem: "Her 10 altının 3'ü 🏫 okullar ve kütüphane için". */
  pay: (n: number, ikon: string, ad: string) => `Her 10 altının ${n}${EK[n] ?? "'i"} ${ikon} ${ad.toLocaleLowerCase('tr-TR')} için`,
  /** Okunan hâl (sayısız); ardından kalemin adı ayrı cümle. */
  paySoz: 'Vergiden en büyük payı alan:',
  bos: 'Henüz harcama yok. Okul, park, yol yaptıkça burada görünür.',
};
