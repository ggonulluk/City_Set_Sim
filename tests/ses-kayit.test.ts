import { describe, expect, it } from 'vitest';
import CSV from '../docs/seslendirme/konusmalar.csv?raw';
import { Speech } from '../src/audio/speech';
import { kayitParcalari, konusmaIzi } from '../src/audio/konusmaKimlik';
import { AdvisorPanel } from '../src/ui/advisorPanel';
import { OGUT } from '../src/data/ogutler';
import { T } from '../src/data/metinler';
import { OYLAMA_METIN } from '../src/data/vatandas';
import { HIZMETLER } from '../src/data/hizmetler';
import { YOGUNLUK } from '../src/data/binalar';
import { ipucuSozu } from '../src/ui/hud';
import { EKIP_METIN, OLAYLAR } from '../src/data/olaylar';
import { KARGO_METIN } from '../src/data/kargo';

/**
 * Not 83: danışman, "Ne istiyorlar?" ve oylama okunan metinleri kayda uygun olmalı:
 * her cümle seslendirme listesindeki (docs/seslendirme/konusmalar.csv) bir metne birebir denk gelsin.
 */
const liste = new Set<string>(
  CSV.split('\n').slice(1)
    .map((l: string) => /^"[^"]*","[^"]*","((?:[^"]|"")*)"/.exec(l)?.[1].replace(/""/g, '"')).filter((x): x is string => !!x) as string[],
);
const izler = new Set([...liste].map((m) => konusmaIzi(Speech.clean(m).trim())));
/** Oyunun kendi eşleştirmesiyle (kayitParcalari): kaplanamayan metin döner, kaplanırsa boş. */
const uygun = (t: string) => (kayitParcalari(Speech.clean(t).trim(), (iz) => izler.has(iz)) ? [] : [Speech.clean(t).trim()]);

describe('okunan panel metinleri kayda uygun', () => {
  it('liste okundu', () => expect(liste.size).toBeGreaterThan(500));
  it('trafik danışmanı öğütleri', () => {
    for (const k of Object.keys(OGUT)) expect(uygun(AdvisorPanel.speech({ tur: k } as never)), k).toEqual([]);
    expect(Object.keys(OGUT).length).toBeGreaterThan(0);
  });
  it('ne istiyorlar: her bölge ve düzey, her nedenle', () => {
    const K = T.talepKart;
    for (const b of ['r', 'c', 'i'] as const) for (const v of [1, 0.3, 0, -1]) for (const n of ['', ...Object.keys(K.neden)])
      expect(uygun(`${K.sozler[b][K.duzeyAnahtar(v)]}. ${n ? K.neden[n] : ''}`), `${b} ${v} ${n}`).toEqual([]);
  });
  it('bölge araçları: araç ipucu ve yoğunluk ipucu ayrı cümle, fiyat okunmaz', () => {
    for (const t of ['konut', 'ticaret', 'sanayi'] as const) for (const y of YOGUNLUK)
      expect(uygun(ipucuSozu(`${T.ipucu[t]} · ${y.ipucu}`)), `${t} ${y.ad}`).toEqual([]);
    expect(ipucuSozu('Yol çizmek için sürükle · 🪙20 / kare')).toBe('Yol çizmek için sürükle.');
  });
  it('oylama: soru, seçenekler, süre, kazanan ve haberler', () => {
    const M = OYLAMA_METIN, ad = HIZMETLER.park.ad, ad2 = HIZMETLER.kutuphane.ad;
    for (const t of [
      `${M.soru} ${ad}. ${ad2}. ${M.sureSoz.uzun}`, `${M.soru} ${ad}. ${M.sureSoz.az}`,
      `${M.parca.kazanan}: ${ad}. ${M.kurSoz.var}`, `${M.parca.kazanan}: ${ad}. ${M.kurSoz.az}`,
      M.sonuc('🌳', ad), M.yapildi('🌳', ad), M.basladi, M.cocukOy, M.gecti,
    ]) expect(uygun(t), t).toEqual([]);
  });
  it('olaya dokununca ve kargo deposu seçilince (Not 133)', () => {
    for (const d of Object.values(OLAYLAR)) for (const e of [EKIP_METIN.yolda, EKIP_METIN.ekGeldi])
      expect(uygun(`${d.ad}: ${e}`), d.ad).toEqual([]);
    for (const t of [KARGO_METIN.sozBekleyen, `${KARGO_METIN.yetiyor}.`, KARGO_METIN.sozUzak]) expect(uygun(`${HIZMETLER.kargo.ad}. ${t}`)).toEqual([]);
  });
});
