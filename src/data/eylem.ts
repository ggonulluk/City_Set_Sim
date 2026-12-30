import type { HizmetId, Ihtiyac } from './hizmetler';
import type { SusId } from './suslar';
import type { OgutTuru } from './ogutler';
import type { ToolId } from '../ui/tools';
import type { Brush } from '../sim/mapEdit';

/**
 * Bir önerinin "Götür" eylemi (Not 30): hangi araç, hangi alt seçenek, nerede.
 * Arcade yardımda öneriye dokununca bu açılır; Sim yardımda öneri yalnızca sorunu söyler.
 */
export interface Eylem {
  arac: ToolId;
  hizmet?: HizmetId;
  sus?: SusId;
  yol?: number;
  kavsak?: number;
  ray?: number;
  /** Köprü türü (yol aracında, yolla birlikte). */
  kopru?: number;
  /** Arazi fırçası (arazi aracında). */
  firca?: Brush;
  /** Bölge yoğunluğu (Not 114: köy için 2 kırsal). */
  yog?: number;
  yer?: [number, number];
  /** Araç açılınca söylenen kısa yönlendirme (balon ve ses). */
  soz?: string;
}

export type Yardim = 'arcade' | 'sim';

export const YARDIM_METIN = {
  baslik: 'Yardım (bu şehirde)',
  ad: { arcade: '🕹️ Arcade', sim: '🧭 Sim' } as Record<Yardim, string>,
  aciklama: {
    arcade: 'Önerilere dokununca doğru araç açılır, yeri gösterilir. Küçükler için.',
    sim: 'Öneriler yalnızca sorunu söyler; aracı sen bulursun. Dükkânlar mal, fabrikalar ham madde gelmeden büyümez. Görevler daha seyrek ve büyük.',
  } as Record<Yardim, string>,
  gotur: '👉 Götür',
};

/** Grafik ayarı (yalnızca görüntü; oyun her ayarda aynı). */
export const GRAFIK_METIN = {
  baslik: 'Grafik',
  ad: { oto: '✨ Otomatik', dusuk: '🐢 Düşük', orta: '🙂 Orta', yuksek: '🌟 Yüksek' },
  aciklama: {
    oto: 'Cihaza göre seçilir; oyun takılırsa kendiliğinden bir basamak düşer.',
    dusuk: 'En akıcı: gölge yok, yürüme animasyonu yok, daha az yaya görünür. Eski tabletler için.',
    orta: 'Yürüyen yayalar ve bina süsleri açık. Çoğu tablet için.',
    yuksek: 'Tam çözünürlük, keskin gölgeler, ortam gölgesi ve gece ışık parıltısı. Bilgisayar ve yeni tabletler için.',
  },
};

/** Hava olayları tercihi (Not 50). */
export const HAVA_METIN = {
  baslik: 'Hava olayları',
  ad: { acik: '🌦️ Açık', hafif: '🌤️ Hafif', kapali: '☀️ Hep güneşli' },
  aciklama: {
    acik: 'Bulutlar, yağmur, kışın kar ve yağmurdan sonra gökkuşağı. Yalnızca görüntü: şehrine bir şey olmaz.',
    hafif: 'Hava yine değişir ama yağmur ve kar seyrek, bulutlu havada şehir az kararır.',
    kapali: 'Hava hep açık.',
  },
};

/** Gölge tercihi (grafik düzeyinden ayrı; düşük düzeyde her zaman kapalı). */
export const GOLGE_METIN = {
  baslik: 'Gölgeler',
  ad: { acik: '🌤️ Açık', kapali: '⬜ Kapalı' },
  aciklama: {
    acik: 'Binalar ve ağaçlar gölge verir. Takılma ya da titreme görürsen kapat.',
    kapali: 'Gölge çizilmez: daha akıcı. Düşük grafikte zaten kapalıdır.',
  },
};

/** Hizmet bekleyen bina için kurulacak ilk hizmet. */
export const IHTIYAC_HIZMET: Partial<Record<Ihtiyac, HizmetId>> = {
  egitim: 'okul', saglik: 'saglikOcagi', hastane: 'hastane', guvenlik: 'polis', yangin: 'itfaiye', mutluluk: 'park', ekonomi: 'banka', su: 'sukulesi', elektrik: 'ruzgar', gida: 'market', hammadde: 'tasocagi', mal: 'tasocagi', yakit: 'benzinci', tamir: 'tamirci', paket: 'kargo',
};

/** Trafik danışmanının öğütleri için araç. */
export const OGUT_EYLEM: Partial<Record<OgutTuru, Eylem>> = {
  kavsak: { arac: 'kavsak', kavsak: 1 },
  dar: { arac: 'yol', yol: 2 },
  bulvar: { arac: 'yol', yol: 3 },
  yurume: { arac: 'patika' },
  patika: { arac: 'patika' },
  mac: { arac: 'sus', sus: 'katliOtopark' },
  gecit: { arac: 'yol', yol: 4 },
  ustGecit: { arac: 'yol', yol: 12 },
  ustGecitAsansor: { arac: 'yol', yol: 12 },
  ray: { arac: 'ray', ray: 2 },
  otobus: { arac: 'hizmet', hizmet: 'belediye' },
  otobusDurak: { arac: 'yol', yol: 11 },
};

/** Refah kartındaki en zayıf parça için araç. */
export const REFAH_EYLEM: Record<string, Eylem | undefined> = {
  mutluluk: { arac: 'hizmet', hizmet: 'park' },
  hizmet: { arac: 'hizmet' },
  eglence: { arac: 'hizmet', hizmet: 'dondurma' },
  trafik: { arac: 'kavsak', kavsak: 1 },
  altyapi: { arac: 'hizmet', hizmet: 'sukulesi' },
  turizm: { arac: 'hizmet', hizmet: 'heykel' },
  erisim: { arac: 'sus', sus: 'bank' },
  gurultu: { arac: 'tasi' },
  fabGurultu: { arac: 'tasi' },
  fabHava: { arac: 'arazi', firca: 'orman' },
  mac: { arac: 'sus', sus: 'katliOtopark' },
  hazirlik: { arac: 'sus', sus: 'toplanma' },
};
