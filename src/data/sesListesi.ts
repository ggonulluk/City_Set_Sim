/** Dinleme sayfası (sesler.html, SORULAR 291): oyundaki bütün sesler, adı ve ne zaman duyulduğu. Oyuncu görmez, okunmaz. */
import type { AnlikSes, Efekt, SurekliSes } from '../audio/sound';

export type SesGrup = 'sehir' | 'gorev' | 'olay' | 'dugme' | 'muzik';
export const SES_GRUP: Record<SesGrup, string> = { sehir: '🐦 Şehir', gorev: '🚒 Görev araçları', olay: '🔔 Haber ve kutlama', dugme: '🖱️ Düğme ve kurma', muzik: '🎵 Müzik' };
interface Bilgi { grup: SesGrup; ikon: string; ad: string; ne: string }
/** Sürekli sesler `sn` saniye çalar. */
export const SUREKLI: Record<SurekliSes, Bilgi & { sn: number }> = {
  hum: { grup: 'sehir', ikon: '🚗', ad: 'Trafik uğultusu', ne: 'Yolda araba varken hep', sn: 6 },
  deniz: { grup: 'sehir', ikon: '🌊', ad: 'Deniz dalgası', ne: 'Suya bakarken', sn: 10 },
  ruzgar: { grup: 'sehir', ikon: '🌬️', ad: 'Rüzgâr', ne: 'Uzaktan, dağda ve fırtınada', sn: 10 },
  yaprak: { grup: 'sehir', ikon: '🌳', ad: 'Yaprak hışırtısı', ne: 'Orman ve parkta', sn: 8 },
  yagmur: { grup: 'sehir', ikon: '🌧️', ad: 'Yağmur', ne: 'Yağmur yağarken', sn: 7 },
  bocek: { grup: 'sehir', ikon: '🦗', ad: 'Ağustos böceği', ne: 'Yaz geceleri', sn: 10 },
  cocuk: { grup: 'sehir', ikon: '🧒', ad: 'Çocuk cıvıltısı', ne: 'Okul bahçesi ve parka yaklaşınca', sn: 32 },
  takirti: { grup: 'sehir', ikon: '🚃', ad: 'Tren takırtısı', ne: 'Giden trene ve tramvaya yakınken', sn: 9 },
  muzik: { grup: 'muzik', ikon: '🎵', ad: 'Arka plan müziği', ne: 'Hep; gece daha yavaş', sn: 20 },
  bando: { grup: 'muzik', ikon: '🎺', ad: 'Bando marşı', ne: 'Bayramlarda kent meydanında', sn: 20 },
};
/** Ara ara duyulanlar `kez` kez, `ara` saniyede bir çalar: oyundaki tekrarı da duyulsun. */
export const ANLIK: Record<AnlikSes, Bilgi & { kez: number; ara: number }> = {
  kus: { grup: 'sehir', ikon: '🐦', ad: 'Kuş ötüşü', ne: 'Gündüz, 4-11 saniyede bir', kez: 4, ara: 2.2 },
  marti: { grup: 'sehir', ikon: '🕊️', ad: 'Martı', ne: 'Deniz kıyısında, 3-9 saniyede bir', kez: 3, ara: 2 },
  korna: { grup: 'sehir', ikon: '📯', ad: 'Korna (tek)', ne: 'Sıkışık trafiğe yaklaşınca', kez: 3, ara: 1.5 },
  cifteKorna: { grup: 'sehir', ikon: '📯', ad: 'Korna (çift)', ne: 'Sıkışık trafiğe yaklaşınca, üçte bir', kez: 3, ara: 1.5 },
  gok: { grup: 'sehir', ikon: '⛈️', ad: 'Gök gürültüsü', ne: 'Fırtınada', kez: 1, ara: 10.5 },
  okulZili: { grup: 'sehir', ikon: '🏫', ad: 'Okul zili', ne: 'Okula yakınken günde altı kez', kez: 1, ara: 6.5 },
  vapur: { grup: 'sehir', ikon: '⛴️', ad: 'Vapur düdüğü', ne: 'İskeleye yakınken 25-60 saniyede bir', kez: 2, ara: 4.5 },
  trenDuduk: { grup: 'sehir', ikon: '🚆', ad: 'Tren düdüğü', ne: 'Trene ve tramvaya yakınken 18-38 saniyede bir', kez: 2, ara: 3.5 },
  ambulans: { grup: 'gorev', ikon: '🚑', ad: 'Ambulans sireni', ne: 'Ambulans göreve giderken ara ara', kez: 1, ara: 7 },
  polis: { grup: 'gorev', ikon: '🚓', ad: 'Polis sireni', ne: 'Polis göreve giderken ara ara', kez: 1, ara: 6 },
  itfaiye: { grup: 'gorev', ikon: '🚒', ad: 'İtfaiye sireni', ne: 'İtfaiye göreve giderken ara ara', kez: 1, ara: 7 },
};
export const EFEKT: Record<Efekt, Bilgi> = {
  olay: { grup: 'olay', ikon: '🔔', ad: 'Olay başladı', ne: 'Yangın, arıza gibi bir olay çıkınca' },
  cozuldu: { grup: 'olay', ikon: '✅', ad: 'Olay çözüldü', ne: 'Olay bitince' },
  gorev: { grup: 'olay', ikon: '🎯', ad: 'Görev bitti', ne: 'Görev tamamlanınca' },
  kilit: { grup: 'olay', ikon: '🔓', ad: 'Yeni şey açıldı', ne: 'Kilit açılınca, kart gelince' },
  sevinc: { grup: 'olay', ikon: '🎉', ad: 'Yaşasın', ne: 'Kutlamalarda' },
  alkis: { grup: 'olay', ikon: '👏', ad: 'Alkış', ne: 'Olay çözülünce, maçta, törende' },
  sayim: { grup: 'olay', ikon: '🔢', ad: 'Geri sayım', ne: 'Roket kalkmadan önce' },
  roket: { grup: 'olay', ikon: '🚀', ad: 'Roket', ne: 'Fırlatmada' },
  deprem: { grup: 'olay', ikon: '🌍', ad: 'Deprem', ne: 'Yer sarsılınca' },
  anma: { grup: 'gorev', ikon: '🖤', ad: '10 Kasım sireni', ne: '10 Kasım 09.05' },
  tik: { grup: 'dugme', ikon: '👆', ad: 'Tıklama', ne: 'Düğmeye dokununca' },
  yol: { grup: 'dugme', ikon: '🛣️', ad: 'Yol yapma', ne: 'Yol çizince' },
  bolge: { grup: 'dugme', ikon: '🖌️', ad: 'Bölge boyama', ne: 'Ev, dükkân, fabrika boyayınca' },
  hizmet: { grup: 'dugme', ikon: '🏥', ad: 'Bina kurma', ne: 'Hizmet binası kurunca' },
  yik: { grup: 'dugme', ikon: '🧨', ad: 'Yıkma', ne: 'Yıkınca' },
  olmaz: { grup: 'dugme', ikon: '🚫', ad: 'Olmaz', ne: 'Yapılamayan bir şeyde' },
};

export type SesOy = { oy?: 'iyi' | 'kotu'; telefon?: boolean };
export type SesSatir = Bilgi & { id: string; tur: 'surekli' | 'anlik' | 'efekt'; sn?: number; kez?: number; ara?: number };
export const SES_SATIRLARI: SesSatir[] = [
  ...Object.entries(SUREKLI).map(([id, b]) => ({ id, tur: 'surekli' as const, ...b })),
  ...Object.entries(ANLIK).map(([id, b]) => ({ id: `a-${id}`, tur: 'anlik' as const, ...b })),
  ...Object.entries(EFEKT).map(([id, b]) => ({ id: `e-${id}`, tur: 'efekt' as const, ...b })),
];
/** Sohbete yapıştırılacak özet. */
export function sesOzet(oylar: Record<string, SesOy>, not: string): string {
  const ad = (f: (o: SesOy) => boolean | undefined) => SES_SATIRLARI.filter((s) => f(oylar[s.id] ?? {})).map((s) => s.ad).join(', ') || 'yok';
  return `Şehir sesleri\n👍 Kalsın: ${ad((o) => o.oy === 'iyi')}\n👎 Değişsin: ${ad((o) => o.oy === 'kotu')}\n📱 Telefona benziyor: ${ad((o) => o.telefon)}\nİşaretlenmedi: ${ad((o) => !o.oy && !o.telefon)}${not.trim() ? `\nNot: ${not.trim()}` : ''}`;
}
