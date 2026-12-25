// Şehir Günlüğü (Yaşayan şehir C): açılışta ve saate dokununca kısa kart.
// Bir oyun günü bir ay: "geçen ay" bir önceki oyun günüdür. Seri yok, kaçırınca kayıp yok.

export const GUNLUK = {
  /** SORULAR 155: devam edince açılan günlük okunurken şehir en çok bu kadar gerçek saniye bekler. */
  bekle: 25,
  /** Geçen aydan en çok kaç olay gösterilir (en yeniler) */
  enCok: 4,
  /** Bir ayda en çok kaç olay saklanır */
  saklanan: 8,
};

export const GUNLUK_METIN = {
  baslik: '📰 Şehir Günlüğü',
  gecenAy: (ay: string) => `Geçen ay (${ay})`,
  nufus: (a: string, b: string) => `👥 Nüfus: ${a} → ${b}`,
  sakin: 'Sakin bir aydı. Şehir dinlendi.',
  buAy: 'Bu ay',
  komsundan: 'Komşundan',
  yilOzeti: (yil: number) => `🎆 ${yil} yılının özeti`,
  yilNufus: (a: string, b: string) => (a === b ? `👥 Nüfus: ${b}` : `👥 Nüfus: ${a} → ${b}`),
  yilRozet: (n: number) => `🏅 ${n} yeni rozet`,
  yilGorev: (n: number) => `🎯 ${n} görev tamamlandı`,
  yilHatira: (n: number) => `🎁 Komşulardan ${n} hatıra`,
  hatira: (ad: string, hIkon: string, hAd: string) => `${ad} sana ${hIkon} ${hAd} verdi`,
  rozet: (ad: string) => `${ad} rozetini kazandın`,
  rozetKat: (ad: string) => `${ad} rozeti bir kat daha parladı`,
  gorev: (metin: string) => `Görev tamam: ${metin}`,
  cag: (ad: string) => `Yeni çağ: ${ad}`,
  koyTamam: 'Köyün her şeyi tamamlandı',
  acildi: (adlar: string) => `Yeni açıldı: ${adlar}`,
  tanisti: (ad: string) => `${ad} ile tanıştın`,
  /** Okunan sözler (sayısız, kayda uygun) */
  soz: {
    acilis: 'Günaydın! İşte şehrinin günlüğü.',
    acilisGun: 'İyi günler! İşte şehrinin günlüğü.',
    acilisAksam: 'İyi akşamlar! İşte şehrinin günlüğü.',
    ozelGun: 'Bu ay özel bir gün var!',
    yil: 'Bir yıl daha geçti! Şehrin çok güzel büyüdü, tebrikler!',
  },
  /** Mevsime göre bugün sözü (MEVSIM sırası: ilkbahar, yaz, sonbahar, kış) */
  mevsim: [
    '🌸 Çiçekler açıyor, kuşlar geri döndü.',
    '🌞 Sıcak bir yaz ayı. Parklar ve plajlar dolu.',
    '🍂 Yapraklar sararıyor, okullar açıldı.',
    '❄️ Hava soğuk. Sıcak bir çorba içme zamanı.',
  ],
};

/** Günlüğün selamı şehrin saatine uyar (SORULAR 225): 05-11 sabah, 11-17 gündüz, sonrası akşam ("İyi geceler" vedadır, kullanılmaz). */
export function gunlukSelam(saat: number): string {
  const s = GUNLUK_METIN.soz;
  return saat >= 5 && saat < 11 ? s.acilis : saat >= 11 && saat < 17 ? s.acilisGun : s.acilisAksam;
}
