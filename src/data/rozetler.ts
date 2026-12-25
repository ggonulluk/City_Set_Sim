/**
 * Değer rozetleri (Not 56): yeşil gelecek, doğa sevgisi, su bilinci.
 * Saatte bir denetlenir; kazanılan rozet kalıcıdır (kayıtta). Koşullar sim/rozetler.ts'de.
 */
export type RozetId = 'filiz' | 'yesilSehir' | 'suDostu' | 'pedal' | 'temizEnerji' | 'geriDonusum' | 'hayvanDostu' | 'iyiKomsu' | 'herkesIcin' | 'gonullu' | 'mahalleSesi' | 'trafikKurali' | 'sporcu' | 'ornekMahalle' | 'sampiyon' | 'uzay' | 'ormanDostu' | 'yolcuDostu' | 'merakli';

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
  sampiyon: { ikon: '🏆', ad: 'Şampiyon Şehir', neden: 'Şehrinin takımı yılın kupasını kazandı', ipucu: 'Spor tesisi kur, takımını güçlendir: bir yılda yeterince maç kazanan takım kupa alır' },
  ornekMahalle: { ikon: '🏘️', ad: 'Örnek Mahalle', neden: 'Bir mahallende dükkân, okul, yeşil ve sessizlik bir arada', ipucu: 'Bir mahalleyi üç yıldızlı yap: dükkân yakın, okul ve hastane yetişsin, yeşil olsun, fabrika uzak' },
  ormanDostu: { ikon: '🌲', ad: 'Orman Dostu', neden: 'Şehrinin çevresi ormanla kaplı: yağmur toprakta kalıyor', ipucu: 'Arazi aracındaki orman fırçasıyla şehrin dışına ağaç dik' },
  yolcuDostu: { ikon: '🚋', ad: 'Yolcu Dostu', neden: 'Arabasız gün yaptın, daha çok kişi toplu taşımaya bindi', ipucu: 'Evlerin yakınına durak kur, 🚗 danışman kartından Arabasız gün başlat' },
  uzay: { ikon: '🛰️', ad: 'Uzay Kaşifi', neden: 'Şehrinin ilk uydusunu uzaya gönderdin', ipucu: 'Teknoloji merkezinde uydu yap, fırlatma rampasından gönder' },
  merakli: { ikon: '🎓', ad: 'Meraklı Kaşif', neden: 'Akademide ders bitirdin, şehrinin nasıl çalıştığını öğrendin', ipucu: 'Bir akademi dersi bitir: yol çekmecesinde ve su kartında 🎓 düğmesi var' },
  temizEnerji: { ikon: '🌬️', ad: 'Temiz Enerji', neden: 'Bütün elektriğin rüzgârdan ve güneşten', ipucu: 'Elektriğin hepsini rüzgâr gülü ve güneş panelinden üret' },
};

export const ROZET_SIRASI: RozetId[] = ['filiz', 'yesilSehir', 'suDostu', 'pedal', 'temizEnerji', 'geriDonusum', 'hayvanDostu', 'iyiKomsu', 'herkesIcin', 'gonullu', 'mahalleSesi', 'trafikKurali', 'sporcu', 'ornekMahalle', 'ormanDostu', 'yolcuDostu', 'merakli', 'uzay', 'sampiyon'];

/**
 * Koşul eşikleri, kademe kademe (Not 96): [1. kat, 2. kat, 3. kat]. Rozet kazanıldıktan sonra şehir büyüyüp
 * aynı işte ilerledikçe rozet bir kat daha parlar (albümde ×2, ×3). Eşikler küçük haritada da ulaşılabilir kalır.
 */
export const ROZET_KADEME = 3;
export const ROZET_ESIK = {
  filiz: [{ doga: 0.5, nufus: 100 }, { doga: 0.55, nufus: 400 }, { doga: 0.6, nufus: 1200 }],
  yesilSehir: [{ doga: 0.8, nufus: 500 }, { doga: 0.8, nufus: 1500 }, { doga: 0.85, nufus: 4000 }],
  suDostu: [{ sayi: 1 }, { sayi: 2 }, { sayi: 3 }],
  pedal: [{ pay: 0.25, nufus: 200 }, { pay: 0.3, nufus: 1000 }, { pay: 0.35, nufus: 3000 }],
  temizEnerji: [{ nufus: 200 }, { nufus: 1000 }, { nufus: 3000 }],
  geriDonusum: [{ pay: 0.7, nufus: 200 }, { pay: 0.75, nufus: 1000 }, { pay: 0.8, nufus: 3000 }],
  hayvanDostu: [{ sayi: 3 }, { sayi: 8 }, { sayi: 15 }],
  iyiKomsu: [{ sayi: 5 }, { sayi: 15 }, { sayi: 30 }],
  herkesIcin: [{ pay: 0.5, nufus: 200 }, { pay: 0.67, nufus: 1000 }, { pay: 0.75, nufus: 3000 }],
  gonullu: [{ sayi: 3 }, { sayi: 8 }, { sayi: 15 }],
  mahalleSesi: [{ sayi: 2 }, { sayi: 4 }, { sayi: 6 }],
  trafikKurali: [{ gecit: 4, isik: 2, skor: 0.75, nufus: 150 }, { gecit: 10, isik: 5, skor: 0.75, nufus: 800 }, { gecit: 20, isik: 10, skor: 0.75, nufus: 2500 }],
  /** Üç yıldızlı mahalle sayısı (Not 104). */
  ornekMahalle: [{ sayi: 1 }, { sayi: 3 }, { sayi: 6 }],
  /** Not 117: kara karelerinin ağaçlı payı ve nüfus. */
  ormanDostu: [{ pay: 0.15, nufus: 100 }, { pay: 0.25, nufus: 500 }, { pay: 0.35, nufus: 1500 }],
  /** Yapılan arabasız gün sayısı (SORULAR 148). */
  yolcuDostu: [{ sayi: 1 }, { sayi: 3 }, { sayi: 6 }],
  /** Bitirilen akademi dersi (SORULAR 94). En üst kat 4: beşinci ders (Akıllı Işık) 1900 ve 1950'de yok. */
  merakli: [{ sayi: 1 }, { sayi: 2 }, { sayi: 4 }],
  /** Kazanılan kupa sayısı (SORULAR 203). */
  sampiyon: [{ sayi: 1 }, { sayi: 3 }, { sayi: 6 }],
  /** Uydu gökte; şehir büyüdükçe parlar (SORULAR 207). */
  uzay: [{ nufus: 0 }, { nufus: 2000 }, { nufus: 4000 }],
  /** Her spor alanından kaç tane. */
  sporcu: [{ sayi: 1 }, { sayi: 2 }, { sayi: 3 }],
} satisfies Record<RozetId, object[]>;

export const ROZET_METIN = {
  dugme: '🏅 Rozetlerim',
  baslik: (ad: string) => `🏅 ${ad} rozetleri`,
  sayi: (n: number, toplam: number) => `${n} / ${toplam} rozet`,
  haber: (ikon: string, ad: string, neden: string) => `🏅 Yeni rozet: ${ikon} ${ad}! ${neden} 👏`,
  kilitli: 'Henüz kazanılmadı',
  /** Not 135: okunan hâller (rozet adı ve nedeni ayrı cümle; sayı okunmaz). */
  yeniSoz: 'Yeni bir rozet kazandın!',
  katSoz: 'Bu rozet bir kat daha parladı!',
  albumSoz: 'Rozetlerin.',
  albumBos: 'Henüz rozetin yok. Şehrini güzelleştirdikçe kazanırsın.',
  /** Not 96: rozet bir kat daha parladı (okunan cümlede sayı yok). */
  kat: (ikon: string, ad: string) => `🏅 ${ikon} ${ad} rozeti bir kat daha parladı! ✨`,
  rozetKat: (k: number) => `×${k}`,
  sonraki: 'Büyüdükçe daha da parlar ✨',
  enUst: 'En parlak hâlinde! 🌟',
};
