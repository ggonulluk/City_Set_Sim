import { OLAYLAR } from './olaylar';
import { cagaGore } from './hizmetler';
import { IHTIYAC_ACIKLAMA } from './ihtiyac';
import { TAKIM_METIN } from './takim';
import { GOREVLER, SORUN, TANITIMLAR } from './gorevler';

/**
 * Ekranda ad ve sayı içeren şehir haberlerinin okunan, sabit hâlleri (seslendirme kaydına uygun).
 * Adlar ayrı cümle olarak arkasından okunur.
 */
export const SEHIR_HABER = {
  cag: 'Yeni bir çağ başladı! Binalar yavaş yavaş yenilenecek.',
  acildi: 'Şehrin büyüdü, yeni şeyler açıldı!',
};

/**
 * Eski çağlarda hizmet adı değişince görev cümlesi de değişir (rüzgâr gülü → yel değirmeni, `cagaGore`).
 * Bu hâllerin de kaydı olsun diye konuşma listesine buradan girer.
 */
export const CAG_SOZ: string[] = (() => {
  const asil = [...GOREVLER, ...TANITIMLAR].flatMap((g) => [g.soz ?? g.metin, g.neden ?? '']).concat(Object.values(SORUN.metin), Object.values(SORUN.bekleyenSoz), IHTIYAC_ACIKLAMA.saglik, TAKIM_METIN.guc.saglik, OLAYLAR.hastalik.yardimYok);
  const cagli = (['1900', '1950'] as const).flatMap((cag) => asil.map((t) => cagaGore(t, cag)).filter((t, k) => t !== asil[k]));
  return [...new Set(cagli)];
})();
