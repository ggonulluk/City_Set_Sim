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
import { EKIP_METIN, EKIPLER, MAC_HABER, OLAYLAR } from '../src/data/olaylar';
import { HIZMET_RED, HIZMET_RED_SOZ, IKONIK_METIN } from '../src/data/hizmetler';
import { ROZETLER, ROZET_METIN, ROZET_SIRASI } from '../src/data/rozetler';
import { SORUN } from '../src/data/gorevler';
import { SU_METIN } from '../src/data/su';
import { buildDemoCity } from '../src/sim/demo';
import { TICKS_PER_HOUR } from '../src/sim/world';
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
      `${M.soru} ${ad}. ${M.sureSoz.az}. ${M.yerSoz}`, `${M.parca.kazanan}: ${ad}. ${M.kurSoz.var}. ${M.cerceve}`, `${M.sonuc('🌳', ad)}. ${M.cerceve}`, M.uzak, M.sonuc('🌳', ad), M.yapildi('🌳', ad), M.basladi, M.cocukOy, M.gecti,
    ]) expect(uygun(t), t).toEqual([]);
  });
  it('olaya dokununca ve kargo deposu seçilince (Not 133)', () => {
    for (const d of Object.values(OLAYLAR)) for (const e of [EKIP_METIN.yolda, EKIP_METIN.ekGeldi])
      expect(uygun(`${d.ad}: ${e}`), d.ad).toEqual([]);
    for (const t of [KARGO_METIN.sozBekleyen, `${KARGO_METIN.yetiyor}.`, KARGO_METIN.sozUzak]) expect(uygun(`${HIZMETLER.kargo.ad}. ${t}`)).toEqual([]);
  });
});

/** Not 135: konuşma sırası gibi emoji sınırını da cümle sayar (Speech.cleanCumle ikinci deneme). */
const okunur = (t: string) => (kayitParcalari(Speech.clean(t).trim(), (iz) => izler.has(iz)) || kayitParcalari(Speech.cleanCumle(t).trim(), (iz) => izler.has(iz)) ? [] : [Speech.clean(t).trim()]);

describe('okunan cümleler tarayıcı sesine düşmez (Not 135)', () => {
  it('adlı / sayılı cümlelerin okunan hâlleri', () => {
    for (const k of Object.keys(HIZMET_RED) as (keyof typeof HIZMET_RED)[]) {
      const r = HIZMET_RED[k];
      expect(okunur(HIZMET_RED_SOZ[k] ?? (typeof r === 'string' ? r : r(HIZMETLER.park.ad))), k).toEqual([]);
    }
    for (const id of ['ayasofya', 'galata', 'kizkulesi', 'izmirSaat', 'asansor', 'kadifekale', 'ankaraKalesi', 'birinciMeclis'] as const) {
      expect(okunur(`${HIZMETLER[id].ad}. ${IKONIK_METIN.dogruSoz}`)).toEqual([]);
      expect(okunur(`${HIZMETLER[id].ad}. ${IKONIK_METIN.ipucuSoz}`)).toEqual([]);
    }
    for (const s of [IKONIK_METIN.saygiDogru, IKONIK_METIN.saygiIpucu]) expect(okunur(`${HIZMETLER.anitkabir.ad}. ${s}`)).toEqual([]);
    for (const e of EKIPLER) expect(okunur(`${EKIP_METIN.yanlisSoz} ${e.ad}. ${EKIP_METIN.tekrar}`), e.ad).toEqual([]);
    expect(okunur(EKIP_METIN.dogruSoz)).toEqual([]);
    expect(okunur(ipucuSozu(T.butce.kilitli(250)))).toEqual([]);
    expect(ipucuSozu(T.butce.kilitli(250))).not.toBe('');
    expect(okunur(SU_METIN.kampanyaSuruyorSoz)).toEqual([]);
    for (const t of [MAC_HABER.bitParkSoz, MAC_HABER.bitDolastiSoz, SORUN.buyuSoz, ...Object.values(SORUN.bekleyenSoz), ROZET_METIN.albumBos]) expect(okunur(t)).toEqual([]);
    expect(okunur(`${ROZET_METIN.albumSoz} ${ROZET_SIRASI.map((id) => `${ROZETLER[id].ad}.`).join(' ')}`)).toEqual([]);
  });
  it('deneme şehrinin bir yıllık haberleri', () => {
    const w = buildDemoCity();
    const kotu = new Set<string>();
    for (let h = 0; h < 24 * 12; h++) {
      for (let t = 0; t < TICKS_PER_HOUR; t++) w.step();
      for (const n of w.events.news.splice(0)) for (const x of okunur(n.soz ?? n.text)) kotu.add(x);
    }
    expect([...kotu]).toEqual([]);
  }, 300000);
});
