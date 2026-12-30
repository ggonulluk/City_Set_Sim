import { MEVSIM_IZI } from './mevsim';
import { AracTuru } from './araclar';
import type { HizmetId, Kapsam } from './hizmetler';
import type { Yas } from './yas';
import type { Cag } from './binalar';

/**
 * Şehir olayları. Çocuk dostu: kimse zarar görmez, dil yapıcıdır.
 * Doğru hizmet binası varsa ekip aracı trafikte olay yerine gider; yoksa olay kendiliğinden ama yavaş geçer.
 * Kapsamı iyi olan mahallede olay daha seyrek çıkar.
 */
export type OlayTuru = 'yangin' | 'hastalik' | 'kedi' | 'ariza' | 'hasar' | 'ordek' | 'valiz' | 'balon' | 'yavru' | 'alisveris' | 'yeniKomsu' | 'cicekSula' | 'sizinti' | 'parkTemizlik' | 'kitapGunu'
  | 'ucurtma' | 'kayipKopek' | 'lastik' | 'kusYuvasi' | 'limonata' | 'kacanTop' | 'sokakKonseri' | 'resimSergisi'
  // SORULAR 164: 9+ ve 12+
  | 'cuzdan' | 'kesinti' | 'hirsizlik' | 'kaza' | 'duman' | 'mesaj';

export interface OlayTanimi {
  ad: string;
  ikon: string;
  /** Sıklığı azaltan kapsam (yoksa kapsamdan etkilenmez). */
  kapsam?: Kapsam;
  /** Olayın çıktığı bina: bölge binası ya da altyapı tesisi (su, elektrik). */
  hedef?: 'bolge' | 'altyapi' | 'yol';
  /** Ekibi gönderen bina ve araç. */
  hizmet: HizmetId;
  arac: AracTuru;
  /** Ekip vardıktan sonra iş süresi (sn). */
  sure: number;
  /** Ekip gelmezse kendiliğinden geçme süresi (sn). */
  kendiliginden: number;
  /** Göreli sıklık. */
  agirlik: number;
  /** Bölge türü sınırı (yoksa hepsi). */
  bolgeler?: (1 | 2 | 3)[];
  cozuldu: string;
  yardimYok: string;
  /** Olay çıkınca haber (Not 28): ne oldu, ekip yolda mı. */
  basladi: string;
  yolda: string;
  /**
   * Komşu olayı (Not 56, empati): ekip gitmez, çocuk dokunup kendisi yardım eder.
   * yardimYok dokunma çağrısıdır, yolda dokununca söylenen; dokunulmazsa olay sessizce geçer.
   */
  komsu?: boolean;
  /** Gönüllü günü (Not 56): komşu olayı gibi ama bu hizmet binalarında çıkar; çözülünce `world.gonullu` artar. */
  gonullu?: HizmetId[];
  /** SORULAR 164: yalnızca bu yaş kümelerinde çıkar (yoksa hepsinde). */
  yaslar?: readonly Yas[];
  /** SORULAR 260: bu yaş kümesinde turların `YAS_SEYREK.pay` kadarında çıkar. */
  seyrek?: readonly Yas[];
  /** Bu çağlarda çıkmaz (telefon mesajı 1900'de olmaz). */
  cagYok?: readonly Cag[];
  /**
   * Çözülene kadar şehre etkisi: `kapali` bina vergi vermez ve ışığı söner, `karanlik` çevredeki evlerin ışığı söner,
   * `yavas` önündeki yol karesi daralır (araçlar yavaşlar).
   */
  etki?: 'kapali' | 'karanlik' | 'yavas';
  /** Simgenin altındaki küçük işaret: ekip yoldaysa araç. */
  aracIkon: string;
}

/** 12+ için fazla küçük kalan olaylar. */
const COCUK: readonly Yas[] = ['kucuk', 'orta'];
/** 12 yaş ve üstünde hayvan olayları her turda değil, turların bu kadarında çıkar. `acik: false` kapatır. */
export const YAS_SEYREK = { acik: true, pay: 0.5 };
const DOKUZ: readonly Yas[] = ['orta', 'buyuk'];
const ONIKI: readonly Yas[] = ['buyuk'];

export const OLAYLAR: Record<OlayTuru, OlayTanimi> = {
  yangin: {
    ad: 'Yangın', ikon: '🔥', kapsam: 'yangin', hizmet: 'itfaiye', arac: AracTuru.Itfaiye, sure: 12, kendiliginden: 90, agirlik: 1,
    cozuldu: 'İtfaiye yangını söndürdü! Herkes güvende 👏', yardimYok: 'İtfaiye yok. Bir itfaiye kurarsan hemen gelirler 🚒',
    basladi: 'Bir evde yangın çıktı! 🔥', yolda: 'İtfaiye yolda 🚒', aracIkon: '🚒',
  },
  hastalik: {
    ad: 'Hasta komşu', ikon: '🤒', kapsam: 'saglik', hizmet: 'hastane', arac: AracTuru.Ambulans, sure: 8, kendiliginden: 70, agirlik: 1.2, bolgeler: [1],
    cozuldu: 'Ambulans geldi, komşumuz iyileşiyor 💚', yardimYok: 'Sağlık ocağı yok. Sağlık ocağı kurarsan ambulans gelir 🚑',
    basladi: 'Bir komşumuz hastalandı 🤒', yolda: 'Ambulans yolda 🚑', aracIkon: '🚑',
  },
  kedi: {
    ad: 'Kayıp kedi', seyrek: ['buyuk'], ikon: '🐱', kapsam: 'guvenlik', hizmet: 'polis', arac: AracTuru.Polis, sure: 8, kendiliginden: 60, agirlik: 0.8,
    cozuldu: 'Polis kayıp kediyi buldu, sahibine kavuştu 🐈', yardimYok: 'Karakol yok. Karakol kurarsan polis kediyi arar 👮',
    basladi: 'Bir kedi kayboldu! 🐱', yolda: 'Polis kediyi arıyor 🚓', aracIkon: '🚓',
  },
  ariza: {
    ad: 'Arıza', ikon: '🔧', hedef: 'altyapi', hizmet: 'belediye', arac: AracTuru.Tamir, sure: 10, kendiliginden: 80, agirlik: 0.5,
    cozuldu: 'Tamir ekibi arızayı giderdi, tesis yine çalışıyor 🛠️', yardimYok: 'Belediye yok. Belediye kurarsan tamir ekibi gelir 🛠️',
    basladi: 'Bir tesiste arıza var, çalışmıyor 🔧', yolda: 'Tamir ekibi yolda 🛠️', aracIkon: '🛠️',
  },
  hasar: {
    ad: 'Hasar kontrolü', ikon: '⚠️', hizmet: 'belediye', arac: AracTuru.Tamir, sure: 6, kendiliginden: 50, agirlik: 0,
    cozuldu: 'Ekip binayı kontrol etti: sapasağlam! 👷', yardimYok: 'Belediye yok. Belediye kurarsan ekip binaları kontrol eder 👷',
    basladi: 'Bir bina kontrol bekliyor ⚠️', yolda: 'Ekip yolda 👷', aracIkon: '🛠️',
  },
  // ---------- Güvenlik ve yardım senaryoları (Not 12) ----------
  ordek: {
    ad: 'Ördek ailesi', yaslar: COCUK, ikon: '🦆', kapsam: 'guvenlik', hizmet: 'polis', arac: AracTuru.Polis, sure: 6, kendiliginden: 50, agirlik: 0.5,
    cozuldu: 'Ördekler karşıya geçti, vak vak! 🦆', yardimYok: 'Karakol yok. Karakol kurarsan polis ördeklere yol açar 👮',
    basladi: 'Bir ördek ailesi yolu geçmek istiyor! 🦆', yolda: 'Polis trafiği durdurmaya geliyor 🚓', aracIkon: '🚓',
  },
  valiz: {
    ad: 'Kayıp valiz', ikon: '🧳', kapsam: 'guvenlik', hizmet: 'polis', arac: AracTuru.Polis, sure: 8, kendiliginden: 60, agirlik: 0.4, bolgeler: [2],
    cozuldu: 'Polis valizi buldu, turist çok mutlu 🧳', yardimYok: 'Karakol yok. Karakol kurarsan polis valizi arar 👮',
    basladi: 'Bir turistin valizi kayboldu 🧳', yolda: 'Polis valizi arıyor 🚓', aracIkon: '🚓',
  },
  balon: {
    ad: 'Ağaçtaki balon', yaslar: COCUK, ikon: '🎈', kapsam: 'yangin', hizmet: 'itfaiye', arac: AracTuru.Itfaiye, sure: 6, kendiliginden: 50, agirlik: 0.5, bolgeler: [1],
    cozuldu: 'İtfaiye merdivenle balonu indirdi, çocuk çok sevindi 🎈', yardimYok: 'İtfaiye yok. İtfaiye kurarsan merdivenle balonu indirir 🚒',
    basladi: 'Bir çocuğun balonu ağaca takıldı 🎈', yolda: 'İtfaiye merdiveniyle geliyor 🚒', aracIkon: '🚒',
  },
  // Not 56: hayvan sevgisi
  yavru: {
    ad: 'Üşüyen yavru köpek', seyrek: ['buyuk'], ikon: '🐶', hizmet: 'barinak', arac: AracTuru.Ambulans, sure: 8, kendiliginden: 60, agirlik: 0.4, bolgeler: [1],
    cozuldu: 'Veteriner yavruyu ısıttı, barınakta ona sıcak bir yuva bulundu 🐶', yardimYok: 'Hayvan barınağı yok. Barınak kurarsan veteriner yavruya bakar 🐾',
    basladi: 'Bir yavru köpek sokakta üşüyor 🐶', yolda: 'Hayvan ambulansı yolda 🐾', aracIkon: '🐾',
  },
  // Not 56: su bilinci. Sızıntı varken su boşa akar (tüketim artar)
  sizinti: {
    ad: 'Boru sızıntısı', ikon: '💦', hizmet: 'belediye', arac: AracTuru.Tamir, sure: 8, kendiliginden: 90, agirlik: 0.3,
    cozuldu: 'Tamir ekibi boruyu onardı, su artık boşa akmıyor 🔧', yardimYok: 'Belediye yok. Belediye kurarsan tamir ekibi boruyu onarır 🛠️',
    basladi: 'Bir boru sızdırıyor, su boşa akıyor 💦', yolda: 'Tamir ekibi yolda 🛠️', aracIkon: '🛠️',
  },
  // Not 56: komşuluk (empati). Ekip yok: çocuk dokunup yardım eder.
  alisveris: {
    ad: 'Ağır çantalar', ikon: '🛍️', komsu: true, hizmet: 'belediye', arac: AracTuru.Otomobil, sure: 2, kendiliginden: 45, agirlik: 0.3, bolgeler: [1],
    cozuldu: 'Çantaları birlikte taşıdık. Komşumuz çok teşekkür etti 💛', yardimYok: 'Dokun, komşuna yardım et! 👆',
    basladi: 'Yaşlı komşumuzun alışveriş çantaları çok ağır 🛍️', yolda: 'Hemen yardıma koştun! 💛', aracIkon: '👆',
  },
  yeniKomsu: {
    ad: 'Yeni komşu', ikon: '📦', komsu: true, hizmet: 'belediye', arac: AracTuru.Otomobil, sure: 2, kendiliginden: 45, agirlik: 0.3, bolgeler: [1],
    cozuldu: 'Komşular hoş geldin keki götürdü, yeni arkadaşlar edindik 🍰', yardimYok: 'Dokun, yeni komşuya hoş geldin de! 👆',
    basladi: 'Mahalleye yeni bir aile taşındı, kimseyi tanımıyorlar 📦', yolda: 'Hoş geldin keki yolda! 🍰', aracIkon: '👆',
  },
  cicekSula: {
    ad: 'Susamış çiçekler', yaslar: COCUK, ikon: '🥀', komsu: true, hizmet: 'belediye', arac: AracTuru.Otomobil, sure: 2, kendiliginden: 45, agirlik: 0.3, bolgeler: [1],
    cozuldu: 'Çiçekleri suladık. Komşumuz tatilden dönünce çok sevinecek 🌸', yardimYok: 'Dokun, komşunun çiçeklerini sula! 👆',
    basladi: 'Komşumuz tatilde, balkondaki çiçekler susadı 🥀', yolda: 'Sulama kabı geldi! 💧', aracIkon: '👆',
  },
  // Not 56: gönüllü günü. Mahalle birlikte çalışır; çocuk dokununca gönüllüler gelir.
  parkTemizlik: {
    ad: 'Gönüllü günü', ikon: '🧹', komsu: true, gonullu: ['park'], hizmet: 'belediye', arac: AracTuru.Otomobil, sure: 3, kendiliginden: 60, agirlik: 0.25,
    cozuldu: 'Gönüllüler parkı tertemiz yaptı! Çöpler geri dönüşüme gitti ♻️👏', yardimYok: 'Dokun, gönüllüleri çağır! 👆',
    basladi: 'Parkta çöp birikmiş. Gönüllü günü: birlikte temizleyelim mi? 🧹', yolda: 'Eldivenler, poşetler hazır! Gönüllüler geliyor 🧤', aracIkon: '👆',
  },
  kitapGunu: {
    ad: 'Kitap bağışı', ikon: '📦', komsu: true, gonullu: ['kutuphane'], hizmet: 'belediye', arac: AracTuru.Otomobil, sure: 3, kendiliginden: 60, agirlik: 0.2,
    cozuldu: 'Bağışlanan kitaplar raflara dizildi. Herkes okuyabilir 📚👏', yardimYok: 'Dokun, kitapları raflara dizmeye yardım et! 👆',
    basladi: 'Kütüphaneye koli koli kitap bağışlandı, raflara dizilmeyi bekliyor 📦', yolda: 'Gönüllüler kitapları sıraya koyuyor 📚', aracIkon: '👆',
  },
  // ---------- Not 130: minik şehir olayları (çeşitlilik) ----------
  ucurtma: {
    ad: 'Teldeki uçurtma', yaslar: COCUK, ikon: '🪁', kapsam: 'yangin', hizmet: 'itfaiye', arac: AracTuru.Itfaiye, sure: 6, kendiliginden: 50, agirlik: 0.4, bolgeler: [1],
    cozuldu: 'İtfaiye uzun merdivenle uçurtmayı indirdi, yine uçuyor 🪁', yardimYok: 'İtfaiye yok. İtfaiye kurarsan merdivenle uçurtmayı indirir 🚒',
    basladi: 'Bir uçurtma elektrik teline takıldı 🪁', yolda: 'İtfaiye merdiveniyle geliyor 🚒', aracIkon: '🚒',
  },
  kayipKopek: {
    ad: 'Kaybolan köpek', seyrek: ['buyuk'], ikon: '🐕', hizmet: 'barinak', arac: AracTuru.Ambulans, sure: 8, kendiliginden: 60, agirlik: 0.35, bolgeler: [1, 2],
    cozuldu: 'Veteriner köpeğin tasmasındaki adresi okudu, köpek evine döndü 🐕', yardimYok: 'Hayvan barınağı yok. Barınak kurarsan veteriner köpeğin evini bulur 🐾',
    basladi: 'Tasmalı bir köpek yolunu kaybetti 🐕', yolda: 'Hayvan ambulansı yolda 🐾', aracIkon: '🐾',
  },
  lastik: {
    ad: 'Patlak lastik', ikon: '🚲', hizmet: 'belediye', arac: AracTuru.Tamir, sure: 5, kendiliginden: 45, agirlik: 0.35, bolgeler: [1, 2],
    cozuldu: 'Tamirci lastiği yamadı, bisiklet yine yolda 🚲', yardimYok: 'Belediye yok. Belediye kurarsan tamirci bisikleti onarır 🛠️',
    basladi: 'Bir bisikletin lastiği patladı 🚲', yolda: 'Tamirci pompasıyla geliyor 🛠️', aracIkon: '🛠️',
  },
  kusYuvasi: {
    ad: 'Düşen kuş yuvası', yaslar: COCUK, ikon: '🪺', komsu: true, hizmet: 'belediye', arac: AracTuru.Otomobil, sure: 2, kendiliginden: 45, agirlik: 0.3, bolgeler: [1],
    cozuldu: 'Yuvayı ağaca geri koyduk. Anne kuş hemen geldi 🐦', yardimYok: 'Dokun, yuvayı ağaca geri koy! 👆',
    basladi: 'Rüzgârda bir kuş yuvası ağaçtan düştü 🪺', yolda: 'Yuvayı dikkatle kaldırıyorsun 🐦', aracIkon: '👆',
  },
  limonata: {
    ad: 'Limonata tezgâhı', yaslar: COCUK, ikon: '🍋', komsu: true, hizmet: 'belediye', arac: AracTuru.Otomobil, sure: 2, kendiliginden: 45, agirlik: 0.3, bolgeler: [1],
    cozuldu: 'Bir bardak limonata aldın. Küçük satıcı çok mutlu 🍋', yardimYok: 'Dokun, bir bardak limonata al! 👆',
    basladi: 'Mahallenin çocukları kapının önüne limonata tezgâhı kurdu 🍋', yolda: 'Limonata bardağa dolduruluyor 🥤', aracIkon: '👆',
  },
  kacanTop: {
    ad: 'Kaçan top', yaslar: COCUK, ikon: '⚽', komsu: true, hizmet: 'belediye', arac: AracTuru.Otomobil, sure: 2, kendiliginden: 45, agirlik: 0.3, bolgeler: [1],
    cozuldu: 'Topu geri attık, maç kaldığı yerden devam ediyor ⚽', yardimYok: 'Dokun, topu çocuklara geri at! 👆',
    basladi: 'Çocukların topu komşunun bahçesine kaçtı ⚽', yolda: 'Topu almaya gidiyorsun ⚽', aracIkon: '👆',
  },
  sokakKonseri: {
    ad: 'Sokak konseri', ikon: '🎻', komsu: true, hizmet: 'belediye', arac: AracTuru.Otomobil, sure: 2, kendiliginden: 45, agirlik: 0.25, bolgeler: [2],
    cozuldu: 'Konseri dinledik, alkışladık. Müzisyenler çok sevindi 👏', yardimYok: 'Dokun, müzisyenleri alkışla! 👆',
    basladi: 'Dükkânların önünde küçük bir sokak konseri başladı 🎻', yolda: 'Alkışlar geliyor! 👏', aracIkon: '👆',
  },
  resimSergisi: {
    ad: 'Okul sergisi', ikon: '🖼️', komsu: true, gonullu: ['okul'], hizmet: 'belediye', arac: AracTuru.Otomobil, sure: 3, kendiliginden: 60, agirlik: 0.2,
    cozuldu: 'Sergiyi gezdik, çocukların resimleri herkesi çok mutlu etti 🖼️👏', yardimYok: 'Dokun, okulun resim sergisini gez! 👆',
    basladi: 'Okulda çocukların resim sergisi açıldı 🖼️', yolda: 'Sergiye gidiyorsun 🎨', aracIkon: '👆',
  },
  // ---------- SORULAR 164: 9 yaş ve üstü. Kimse zarar görmez; suçlu gösterilmez, tarif edilmez ----------
  cuzdan: {
    ad: 'Kayıp cüzdan', ikon: '👛', yaslar: DOKUZ, kapsam: 'guvenlik', hizmet: 'polis', arac: AracTuru.Polis, sure: 8, kendiliginden: 60, agirlik: 0.5, bolgeler: [2],
    cozuldu: 'Bulunan cüzdan karakola getirildi, polis sahibine verdi 👛', yardimYok: 'Karakol yok. Karakol kurarsan polis cüzdanı arar 👮',
    basladi: 'Bir müşteri cüzdanını kaybetti 👛', yolda: 'Polis cüzdanı arıyor 🚓', aracIkon: '🚓',
  },
  kesinti: {
    ad: 'Elektrik kesintisi', ikon: '🔦', yaslar: DOKUZ, cagYok: ['1900'], etki: 'karanlik', hizmet: 'belediye', arac: AracTuru.Tamir, sure: 10, kendiliginden: 90, agirlik: 0.5, bolgeler: [1],
    cozuldu: 'Tamir ekibi hattı onardı, evlerin ışığı yandı 💡', yardimYok: 'Belediye yok. Belediye kurarsan tamir ekibi hattı onarır 🛠️',
    basladi: 'Birkaç evin elektriği kesildi, ışıklar söndü 🔦', yolda: 'Tamir ekibi yolda 🛠️', aracIkon: '🛠️',
  },
  // ---------- 12 yaş ve üstü ----------
  hirsizlik: {
    ad: 'Dükkânda hırsızlık', ikon: '🔓', yaslar: ONIKI, etki: 'kapali', kapsam: 'guvenlik', hizmet: 'polis', arac: AracTuru.Polis, sure: 14, kendiliginden: 120, agirlik: 0.8, bolgeler: [2],
    cozuldu: 'Polis çalınan eşyaları buldu, dükkân yeniden açıldı 👏', yardimYok: 'Karakol yok. Karakol kurarsan polis eşyaları arar 👮',
    basladi: 'Bir dükkândan eşya çalındı, dükkân şimdilik kapalı 🔓', yolda: 'Polis dükkâna geliyor 🚓', aracIkon: '🚓',
  },
  kaza: {
    ad: 'Trafik kazası', ikon: '🚧', yaslar: ONIKI, hedef: 'yol', etki: 'yavas', hizmet: 'belediye', arac: AracTuru.Tamir, sure: 10, kendiliginden: 60, agirlik: 0.8,
    cozuldu: 'Çekici arabaları kaldırdı, yol açıldı 👏', yardimYok: 'Belediye yok. Belediye kurarsan çekici gelir 🛠️',
    basladi: 'İki araba çarpıştı, herkes iyi. Yol daraldı 🚧', yolda: 'Çekici yolda 🛠️', aracIkon: '🛠️',
  },
  duman: {
    ad: 'Fabrikada duman', ikon: '💨', yaslar: ONIKI, etki: 'kapali', kapsam: 'yangin', hizmet: 'itfaiye', arac: AracTuru.Itfaiye, sure: 12, kendiliginden: 100, agirlik: 0.7, bolgeler: [3],
    cozuldu: 'İtfaiye dumanın nedenini buldu, fabrika yeniden çalışıyor 👏', yardimYok: 'İtfaiye yok. İtfaiye kurarsan dumanın nedenini bulur 🚒',
    basladi: 'Bir fabrikadan duman çıkıyor, herkes dışarıda ve güvende 💨', yolda: 'İtfaiye yolda 🚒', aracIkon: '🚒',
  },
  mesaj: {
    ad: 'Sahte mesaj', ikon: '📱', yaslar: ONIKI, cagYok: ['1900', '1950'], komsu: true, hizmet: 'belediye', arac: AracTuru.Otomobil, sure: 2, kendiliginden: 45, agirlik: 0.4, bolgeler: [1],
    cozuldu: 'Komşunu uyardın. Şifre kimseyle paylaşılmaz 👏', yardimYok: 'Dokun, komşunu uyar! 👆',
    basladi: 'Bir komşuna şifresini isteyen sahte bir mesaj geldi 📱', yolda: 'O mesaj sahte, sakın yanıtlama! ✋', aracIkon: '👆',
  },
};

/** Olay etkileri (SORULAR 164). */
export const ETKI = {
  /** Kaza karesinde araç hızı çarpanı (ekip araçları hariç). */
  kazaHiz: 0.45,
  /** Elektrik kesintisinde ışığı sönen evlerin uzaklığı (kare). */
  karanlikYaricap: 3,
};

/** Not 130: aynı olay üst üste gelmesin; son bu kadar tür yeniden seçilmez. */
export const OLAY_TEKRAR = 3;

/** Olaya dokununca seçilen ekipler (Not 16). */
export const EKIPLER: { hizmet: HizmetId; ikon: string; ad: string }[] = [
  { hizmet: 'itfaiye', ikon: '🚒', ad: 'İtfaiye' },
  { hizmet: 'hastane', ikon: '🚑', ad: 'Ambulans' },
  { hizmet: 'polis', ikon: '🚓', ad: 'Polis' },
  { hizmet: 'belediye', ikon: '🛠️', ad: 'Tamirci' },
  { hizmet: 'barinak', ikon: '🐾', ad: 'Veteriner' },
];
export const EKIP_METIN = {
  soru: 'Hangi ekip gitsin?',
  dokun: 'Olaya dokun, doğru ekibi gönder!',
  dogru: (ekip: string) => `Doğru seçim! ${ekip} hemen yola çıktı 👏`,
  yanlis: (olay: string, ekip: string) => `Hmm, ${olay} için ${ekip} gerekir. Bir daha dene!`,
  /** Çocuk olaya dokununca (olay adından sonra; ayrı cümle, kaydı bir kez yapılır: Not 133). */
  yolda: 'Ekip yolda, acele ediyor!',
  ekGeldi: 'Ek ekip geldi, iş hızlandı!',
  /** Not 135: seçim cümlelerinin okunan hâli (ekip adı ayrı cümle). */
  dogruSoz: 'Doğru seçim! Ekip hemen yola çıktı',
  yanlisSoz: 'Hmm, bu iş için başka bir ekip gerekir.',
  tekrar: 'Bir daha dene!',
  /** Ekip var ama gelemiyor (SORULAR 296): nedeni. */
  gelemez: {
    bagla: 'Ekibin binası var ama ana yola bağlı değil. Yolunu bağlarsan hemen gelirler.',
    binaYolu: 'Ekip hazır ama bu binaya araba yolu yok. Önüne yol yaparsan gelirler.',
    rota: 'Ekip hazır ama buraya gelecek yol bulamadı. Kopuk yol ya da ters tek yön var mı, bir bak.',
  },
  /** Ambulans yalnızca hastaneden çıkarken (`SAGLIK_OCAGI` kapalı). */
  hastaneYok: 'Hastane yok. Hastane kurarsan ambulans gelir 🚑',
};
/** Sonbaharda Gönüllü günü (SORULAR 208): aynı olay, çöp yerine yaprak yığını. */
export const YAPRAK_OLAY: OlayTanimi = {
  ...OLAYLAR.parkTemizlik, ikon: '🍂', sure: MEVSIM_IZI.sure,
  basladi: 'Park yapraklarla dolmuş. Gönüllü günü: birlikte toplayalım mı? 🍂', yolda: 'Tırmıklar hazır! Gönüllüler yaprakları topluyor 🍂',
  cozuldu: 'Yapraklar toplandı! Çürüyünce toprağı besleyen gübre olacak 🌱👏',
};
/** Kayıp kediyi çocuk arar (SORULAR 208): ekip kartı yok; ilgilenmezse polis bulur. */
export const KEDI = {
  /** Kedinin eve uzaklığı (kare) ve denenecek yer sayısı. */
  enYakin: 6, enUzak: 11, dene: 6,
  /** Çocuk dokunmazsa polis bu kadar saniye sonra yola çıkar. */
  bekle: 30,
  /** İzler açılınca çocuğun arama süresi (gerçek saniye; ⏩ kısaltmaz). */
  ara: 120,
  /** Bulunan kedi eve kaç saniyede döner. */
  donus: 6,
};
export const KEDI_METIN = {
  ara: 'Pati izleri parlıyor! İzleri takip et, kediyi bulunca ona dokun 🐾',
  bulundu: 'Buldun! Kedi evine dönüyor 🐈',
};
/** İzi olan kedi olayı: çocuk arayabilir. */
export const KEDI_OLAY: OlayTanimi = { ...OLAYLAR.kedi, yardimYok: 'Dokun, pati izlerini takip edelim! 👆' };
/** Kediyi çocuk buldu. */
export const KEDI_BULAN: OlayTanimi = { ...KEDI_OLAY, cozuldu: 'Kayıp kedi evine kavuştu. Onu sen buldun! 🐈👏' };
/** Olayın geçerli tanımı: metin ve simge gösteren her yer bunu kullanır. */
export const olayTanimi = (e: { tur: OlayTuru; yaprak?: boolean; iz?: unknown; bulan?: boolean }): OlayTanimi =>
  (e.yaprak ? YAPRAK_OLAY : e.bulan ? KEDI_BULAN : e.iz ? KEDI_OLAY : OLAYLAR[e.tur]);

export const OLAY_TURLERI = Object.keys(OLAYLAR) as OlayTuru[];

/**
 * Olayların saati (SORULAR 259): [ilk, son) saat; ilk > son ise gece yarısını aşar. Listede olmayan tür (yangın, hastalık,
 * arıza, sızıntı, kaza gibi) her saat çıkar. `acik: false` eski düzen: hepsi her saat.
 */
export const OLAY_SAAT = {
  acik: true,
  tur: {
    resimSergisi: [9, 15],
    kitapGunu: [9, 17], parkTemizlik: [9, 17], limonata: [10, 17], kacanTop: [10, 18], ucurtma: [10, 18], balon: [10, 18],
    alisveris: [9, 18], yeniKomsu: [9, 18], cicekSula: [8, 18], kusYuvasi: [8, 18], ordek: [7, 18],
    cuzdan: [9, 20], valiz: [8, 20], lastik: [8, 19], mesaj: [9, 20], sokakKonseri: [14, 20],
    kesinti: [17, 6], hirsizlik: [20, 6],
  } as Partial<Record<OlayTuru, readonly [number, number]>>,
  /** Bu saatler arasında şehir uyur: olay bu kadar seyrek çıkar. */
  gece: [22, 6] as readonly [number, number],
  gecePay: 0.5,
  /** Çocuğu bekleyen gündüz olayı gece başlayınca sessizce kapanır; ama çocuğa en az bu kadar gerçek saniye tanınır. */
  enAz: 60,
  /** İsimli komşular bu saatlerde konuşur (tanışma, rica, teşekkür). */
  komsular: [8, 21] as readonly [number, number],
};
/** Saat aralıkta mı (gece yarısını aşabilir). */
export const saatte = ([ilk, son]: readonly [number, number], saat: number): boolean => (ilk <= son ? saat >= ilk && saat < son : saat >= ilk || saat < son);
/** Bu tür olay bu saatte çıkar mı. */
export const olaySaati = (t: OlayTuru, saat: number): boolean => !OLAY_SAAT.acik || !OLAY_SAAT.tur[t] || saatte(OLAY_SAAT.tur[t]!, saat);

export const OLAY = {
  /** Saniyede bina başına olay olasılığı (kapsam yokken). */
  oran: 0.00004,
  /** Kapsam tam iken sıklık bu kadara düşer. */
  kapsamEtkisi: 0.25,
  /** Aynı anda en fazla olay: taban + bina sayısı / bolen. */
  azamiTaban: 2,
  azamiBolen: 200,
  azamiTavan: 8,
  /** Çocuk olaya dokunursa kalan süre bu oranla kısalır. */
  yardimCarpani: 0.5,
  /** Olay haberi en sık bu kadar saniyede bir (her türün ilki hep söylenir). */
  haberAra: 90,
  /** Kendiliğinden çıkan olayda ekip bu kadar saniye bekler: çocuk dokunup doğru ekibi seçebilsin (Not 16). */
  kendiGonder: 12,
  /** SORULAR 155: kayıtlı şehir açılınca bu kadar saniye yeni olay ve komşu ziyareti çıkmaz. */
  sakinAcilis: 30,
};

/**
 * Komşu olayları (Not 82): çocuğa yardım etmesi için zaman. Süre gerçek saniyedir (⏩ kısaltmaz).
 * Yardım edilirse o mahalle bir gün daha mutlu olur, bütçeli modda küçük bir bağış gelir.
 * Yardım edilmezse ceza yok: komşu işi kendi halleder, yalnızca ödül kaçar.
 */
export const KOMSU = {
  /** Komşu olayının bekleme süresi (gerçek saniye). */
  bekle: 210,
  /** Ödül: yardım edilen yerin çevresinde mutluluk artışı. */
  sevincYaricap: 4,
  sevincGuc: 0.15,
  /** Mutluluk artışı kaç oyun günü sürer. */
  sevincGun: 1,
  /** Bütçeli modda teşekkür bağışı: günlük verginin bu payı, 10'a yuvarlanır, sınırlar içinde (Not 145). */
  bagisPay: 0.25,
  bagisEnAz: 50,
  bagisEnCok: 1500,
};
export const KOMSU_METIN = {
  gecti: 'Komşun işi kendi halletti. Bir dahaki sefere sen de yardım edebilirsin 💛',
  sevinc: 'Mahalle bir gün boyunca daha mutlu 😊',
  bagis: 'Komşular teşekkür için şehir kasasına bağış yaptı 🪙',
  dugme: 'Yardım bekleyen olaylar',
};

/** Hafif deprem: seyrek, kimse zarar görmez; birkaç bina kontrol edilir. */
export const DEPREM = {
  /** Ortalama kaç oyun gününde bir (yeterince büyük şehirde). */
  gun: 4,
  /** Bu kadar binadan küçük şehirde deprem olmaz. */
  enAzBina: 40,
  /** Kontrol edilecek bina sayısı. */
  kontrol: 4,
  /** Ekran sarsıntısı süresi (sn). */
  sarsinti: 2.5,
  haber: 'Hafif bir sarsıntı oldu. Herkes iyi! Ekipler binaları kontrol ediyor 👷',
};

/** Maç akşamı haberleri (Not 24). */
export const MAC_HABER = {
  basOtopark: 'Bu akşam maç var! Taraftarlar stadyumun otoparkına park ediyor ⚽',
  basYok: 'Bu akşam maç var! Stadyumun yanında otopark yok, arabalar yer arayacak ⚽',
  bit: 'Maç bitti! Herkes evine dönüyor 🏁',
  bitPark: (n: number) => `Maç bitti! Otoparktaki ${n} araba sırayla eve dönüyor 🏁`,
  bitDolasti: (n: number) => `Maç bitti! ${n} araba park yeri bulamadı, stadyumun çevresinde dolaştı. Yanına otopark kur 🅿️`,
  /** Not 135: okunan hâller (sayısız). */
  bitParkSoz: 'Maç bitti! Otoparktaki arabalar sırayla eve dönüyor 🏁',
  bitDolastiSoz: 'Maç bitti! Bazı arabalar park yeri bulamadı, stadyumun çevresinde dolaştı. Yanına otopark kur 🅿️',
  /** Bu kadardan az dolaşan araba varsa uyarı yok. */
  azDolasan: 5,
};
