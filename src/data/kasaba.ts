/**
 * Kasaba dönemi (SORULAR 294, docs/plan-kasaba.md): bütçeli oyunda yeni kurulan şehre aileler sırayla taşınır.
 * `bas` kişiye kadar serbest; sonra ayda en çok `taban` + nüfusun `oran`ı kadar kişi gelir; şehir bir kez `bitis` kişiye ulaşınca sınır kalkar.
 * 5-8 yaşta, Serbest Kur'da, Görev Modu'nda ve eskiden kurulmuş şehirlerde yoktur. `acik: false` hepsini kapatır.
 */
export const KASABA = {
  acik: true, bas: 40, bitis: 600, taban: 60, oran: 0.25,
  /** Gelemeyen aile en çok bu kadar kişi birikir (arsa boyanınca bir anda dolmasın). */
  birik: 16,
  /** Durak kartları: şehir bu nüfuslara ilk kez ulaşınca birer kez açılır; iki kart arasında en az `ara` gerçek saniye, son dokunuştan `sessiz` saniye sonra. */
  durak: { acik: true, nufus: [100, 250, 500], ara: 60, sessiz: 4 },
};

/** Okunan sözler. */
export const KASABA_METIN = {
  durak: {
    gelir: 'Kasaban yüz kişi oldu! Para vergilerden gelir: çalışanlar, iş yerleri ve alışveriş. İşi olmayan kişi çok az vergi verir, o yüzden ev kadar iş yeri de gerekir.',
    bakim: 'Kasaban iki yüz elli kişi oldu! Kurduğun her binanın bakım gideri var, sen bir şey yapmasan da ödenir. Yeni bina kurmadan önce kalan parana bak.',
    denge: 'Şehrin beş yüz kişi oldu! Küçük kasaba indirimi azalıyor, altı yüz kişide bitecek. Kalan para azalırsa önce iş yeri aç, yetmezse vergi düzeyine bak.',
    dengeBitti: 'Şehrin büyüdü! Küçük kasaba indirimi bitti, bakımın hepsini artık şehrin ödüyor. Kalan para azalırsa önce iş yeri aç, yetmezse vergi düzeyine bak.',
  },
};

/** Yalnızca ekranda. */
export const KASABA_KART = {
  baslik: '🚚 Bu ay taşınanlar',
  durak: { baslik: (n: number) => `🎉 ${n} kişi oldunuz!`, konu: ['Para nereden geliyor?', 'Para nereye gidiyor?', 'İndirim bitiyor, dengeyi kur'], butce: '💰 Bütçeyi aç' },
  satir: (geldi: number, kalan: number) => `${geldi} kişi geldi, ${kalan} kişi daha yolda`,
  arsaYok: (geldi: number, kalan: number) => `${geldi} kişi geldi, ${kalan} kişilik yer aranıyor`,
  secim: { yavas: '🏘️ Kasabadan başla', hizli: '⏩ Hızlı başlangıç' },
  aciklama: {
    yavas: 'Aileler sırayla taşınır, bütçeyi adım adım öğrenirsin',
    hizli: 'Evler hemen dolar, şehir ilk aylarda çok hızlı büyür',
  },
};
