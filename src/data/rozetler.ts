/**
 * Değer rozetleri (Not 56): yeşil gelecek, doğa sevgisi, su bilinci.
 * Saatte bir denetlenir; kazanılan rozet kalıcıdır (kayıtta). Koşullar sim/rozetler.ts'de.
 */
export type RozetId = 'filiz' | 'yesilSehir' | 'suDostu' | 'pedal' | 'temizEnerji' | 'geriDonusum' | 'hayvanDostu' | 'iyiKomsu' | 'herkesIcin' | 'gonullu' | 'mahalleSesi' | 'trafikKurali' | 'sporcu';

export const ROZETLER: Record<RozetId, { ikon: string; ad: string; neden: string; ipucu: string }> = {
  filiz: { ikon: '🌱', ad: 'Yeşil Filiz', neden: 'Evlerin yanına ağaç ve çiçek diktin', ipucu: 'Doğa puanını 5\'e çıkar: evlerin yanına ağaç, çiçek, park' },
  yesilSehir: { ikon: '🌳', ad: 'Yeşil Şehir', neden: 'Büyük ve yemyeşil bir şehir kurdun', ipucu: '500 kişilik şehirde doğa puanı 8 olsun' },
  suDostu: { ikon: '💧', ad: 'Su Dostu', neden: 'Kurak yazda herkesle su biriktirdin', ipucu: 'Kurak yazda 💧 kartından su tasarrufu kampanyası başlat' },
  pedal: { ikon: '🚲', ad: 'Pedallı Şehir', neden: 'Halkın çoğu yürüyor, bisiklete ya da trene biniyor', ipucu: 'Yolculukların dörtte biri yürüyerek, bisikletle ya da trenle olsun' },
  geriDonusum: { ikon: '♻️', ad: 'Geri Dönüşüm Kahramanı', neden: 'Evlerin çoğunun atığı geri dönüşüyor', ipucu: 'Geri dönüşüm merkezi kur: evlerin çoğu yakınında olsun' },
  hayvanDostu: { ikon: '🐾', ad: 'Hayvan Dostu', neden: 'Üç yavru köpeğe sıcak yuva buldun', ipucu: 'Hayvan barınağı kur; üşüyen yavrulara veteriner gönder' },
  iyiKomsu: { ikon: '🤝', ad: 'İyi Komşu', neden: 'Beş komşuna yardım ettin', ipucu: 'Evlerde 👆 işareti çıkınca dokun, komşuna yardım et' },
  herkesIcin: { ikon: '♿', ad: 'Herkes İçin Şehir', neden: 'Yaşlılar ve tekerlekli sandalyedekiler şehrinde rahatça geziyor', ipucu: 'Evlerin yanına bank, gölge yapan ağaç ve rampalı yaya geçidi koy' },
  gonullu: { ikon: '🧹', ad: 'Gönüllü', neden: 'Üç kez gönüllüleri toplayıp mahalleye yardım ettin', ipucu: 'Parkta 🧹 ya da kütüphanede 📦 çıkınca dokun, gönüllüleri çağır' },
  mahalleSesi: { ikon: '🗳️', ad: 'Mahallenin Sesi', neden: 'Mahallenin oyladığını iki kez yaptın', ipucu: 'Mahalle oylamasında kazananı kur (🗳️ düğmesi)' },
  trafikKurali: { ikon: '🚦', ad: 'Kurallara Uyan Şehir', neden: 'Yaya geçitleri ve ışıklar sayesinde herkes güvenle yolda', ipucu: '4 yaya geçidi ve 2 ışıklı kavşak yap, trafik akıcı olsun' },
  sporcu: { ikon: '🏅', ad: 'Sporcu Şehir', neden: 'Şehrinde basketbol sahası, tenis kortu ve yüzme havuzu var', ipucu: 'Basketbol sahası, tenis kortu ve açık yüzme havuzu kur' },
  temizEnerji: { ikon: '🌬️', ad: 'Temiz Enerji', neden: 'Bütün elektriğin rüzgârdan ve güneşten', ipucu: 'Elektriğin hepsini rüzgâr gülü ve güneş panelinden üret' },
};

export const ROZET_SIRASI: RozetId[] = ['filiz', 'yesilSehir', 'suDostu', 'pedal', 'temizEnerji', 'geriDonusum', 'hayvanDostu', 'iyiKomsu', 'herkesIcin', 'gonullu', 'mahalleSesi', 'trafikKurali', 'sporcu'];

/** Koşul eşikleri. */
export const ROZET_ESIK = {
  filiz: { doga: 0.5, nufus: 100 },
  yesilSehir: { doga: 0.8, nufus: 500 },
  pedal: { pay: 0.25, nufus: 200 },
  temizEnerji: { nufus: 200 },
  geriDonusum: { pay: 0.7, nufus: 200 },
  hayvanDostu: { sayi: 3 },
  iyiKomsu: { sayi: 5 },
  herkesIcin: { pay: 0.5, nufus: 200 },
  gonullu: { sayi: 3 },
  mahalleSesi: { sayi: 2 },
  trafikKurali: { gecit: 4, isik: 2, skor: 0.75, nufus: 150 },
};

export const ROZET_METIN = {
  dugme: '🏅 Rozetlerim',
  baslik: (ad: string) => `🏅 ${ad} rozetleri`,
  sayi: (n: number, toplam: number) => `${n} / ${toplam} rozet`,
  haber: (ikon: string, ad: string, neden: string) => `🏅 Yeni rozet: ${ikon} ${ad}! ${neden} 👏`,
  kilitli: 'Henüz kazanılmadı',
};
