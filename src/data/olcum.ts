/**
 * Cihaz ölçümü (SORULAR 324): yalnızca ?olcum adresiyle açılır, oyunda düğmesi yok. Hazır deneme şehrinde
 * sabit görünümleri sırayla gezer, kare sürelerini toplar. Hiçbir yere veri yollamaz; sonuç elle kopyalanır.
 */
export interface OlcumSahne {
  ad: string;
  /** Kameranın yüksekliği; 'tum': bütün harita. */
  h: number | 'tum';
  saat: number;
  hava: 'acik' | 'yagmur';
}
export const OLCUM = {
  /** Sahne başına ölçülmeyen hazırlık ve ölçülen süre (sn). */
  isin: 1.5, olc: 5,
  /** Bundan uzun kare takılma sayılır (ms). */
  takilma: 50,
  /** Kamera ölçüm boyunca bu yarıçapta döner (kare). */
  daire: 5,
  /** Sırayla ölçülen grafik düzeyleri: telefonun kendi seçtiği orta, sonra yüksek. */
  duzeyler: [1, 2],
  sahneler: [
    { ad: 'Yakın', h: 9, saat: 11, hava: 'acik' },
    { ad: 'Mahalle', h: 20, saat: 11, hava: 'acik' },
    { ad: 'Uzak', h: 'tum', saat: 11, hava: 'acik' },
    { ad: 'Gece', h: 14, saat: 22, hava: 'acik' },
    { ad: 'Yağmur', h: 14, saat: 17, hava: 'yagmur' },
  ] as OlcumSahne[],
};
export const OLCUM_METIN = {
  baslik: '📏 Cihaz ölçümü',
  anlat: 'Hazır bir şehirde yaklaşık bir dakika kamera gezdirir ve oyunun bu cihazda ne kadar akıcı çalıştığını ölçer. Senin şehrine ve kayıtlarına dokunmaz. Ölçüm sürerken ekrana dokunma, başka uygulamaya geçme.',
  pil: 'Düşük güç modu açıksa kapat: telefon kareleri 30’a sınırlar.',
  basla: '▶ Başla', yeniden: '🔁 Yeniden ölç', kopyala: '📋 Kopyala', don: '🏠 Oyuna dön',
  kopyalandi: 'Kopyalandı. Sohbete yapıştırabilirsin.', elle: 'Kutudaki yazıyı elle seçip kopyala.',
  duzey: ['Düşük', 'Orta', 'Yüksek'],
};
