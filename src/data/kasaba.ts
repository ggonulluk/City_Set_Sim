/**
 * Kasaba dönemi (SORULAR 294, docs/plan-kasaba.md): bütçeli oyunda yeni kurulan şehre aileler sırayla taşınır.
 * `bas` kişiye kadar serbest; sonra ayda en çok `taban` + nüfusun `oran`ı kadar kişi gelir; şehir bir kez `bitis` kişiye ulaşınca sınır kalkar.
 * 5-8 yaşta, Serbest Kur'da, Görev Modu'nda ve eskiden kurulmuş şehirlerde yoktur. `acik: false` hepsini kapatır.
 */
export const KASABA = {
  acik: true, bas: 40, bitis: 600, taban: 60, oran: 0.25,
  /** Gelemeyen aile en çok bu kadar kişi birikir (arsa boyanınca bir anda dolmasın). */
  birik: 16,
};

/** Yalnızca ekranda. */
export const KASABA_KART = {
  baslik: '🚚 Bu ay taşınanlar',
  satir: (geldi: number, kalan: number) => `${geldi} kişi geldi, ${kalan} kişi daha yolda`,
  arsaYok: (geldi: number, kalan: number) => `${geldi} kişi geldi, ${kalan} kişilik yer aranıyor`,
  secim: { yavas: '🏘️ Kasabadan başla', hizli: '⏩ Hızlı başlangıç' },
  aciklama: {
    yavas: 'Aileler sırayla taşınır, bütçeyi adım adım öğrenirsin',
    hizli: 'Evler hemen dolar, şehir ilk aylarda çok hızlı büyür',
  },
};
