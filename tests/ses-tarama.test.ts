import { KAYNAK_METIN } from '../src/data/kaynak';
import { expect, it } from 'vitest';
import CSV from '../docs/seslendirme/konusmalar.csv?raw';
import { Speech } from '../src/audio/speech';
import { kayitParcalari, konusmaIzi } from '../src/audio/konusmaKimlik';
import { GOREVLER, TANITIMLAR, SORUN, GOREV_TAMAM, MOLA } from '../src/data/gorevler';
import { ISTEK_METIN, ISTEK_ORNEK } from '../src/data/istekler';
import { cagaGore, HIZMETLER, hizmetAd, hizmetIpucu, type HizmetId } from '../src/data/hizmetler';
import { BALIK_METIN, SUSLAR, TERAS_METIN, HAZIRLIK_METIN, TOPLAN_METIN, TOPLANMA_METIN } from '../src/data/suslar';
import { OTEL_METIN, PAZAR_METIN } from '../src/data/pazarOtel';
import { YATIRIM_METIN } from '../src/data/yatirim';
import { CAGRILAR, MERKEZ_METIN, YONET, YONET_METIN } from '../src/data/merkez';
import { GOC_METIN } from '../src/data/goc';
import { MAHYA_METIN } from '../src/data/mahya';
import { FIRTINA_METIN } from '../src/data/firtina';
import { KASABA_METIN } from '../src/data/kasaba';
import { ELEKTRIK_METIN } from '../src/data/elektrik';
import { SU_METIN } from '../src/data/su';
import { EKONOMI_USTA_METIN } from '../src/data/ekonomiUsta';
import { SU_YONETIM_METIN } from '../src/data/suYonetim';
import { BANDO_METIN } from '../src/data/bando';
import { TAKVIM } from '../src/data/takvim';
import { KENT_MEYDANI_METIN } from '../src/data/kentMeydani';
import { REFAH_GURULTU_BUYUK } from '../src/data/refah';
import { UYDU_RENK, UZAY_METIN } from '../src/data/uzay';
import { DUGUN_METIN } from '../src/data/dugun';
import { TANITIM } from '../src/data/tanitim';
import { KEDI_BULAN, KEDI_METIN, KEDI_OLAY, OLAYLAR, YAPRAK_OLAY, EKIP_METIN, KOMSU_METIN } from '../src/data/olaylar';
import { ROZETLER, ROZET_METIN } from '../src/data/rozetler';
import { IHTIYAC_ACIKLAMA } from '../src/data/ihtiyac';
import { BOS_METIN } from '../src/data/bosBolge';
import { OYUN_TURLERI, turSozu } from '../src/data/oyunTuru';
import { TAKIP } from '../src/data/takip';
import { KISI_GUN_METIN } from '../src/data/kisiGun';
import { ORGANIZE_METIN } from '../src/data/organize';
import { CARSI_METIN } from '../src/data/carsi';
import { BORU_METIN } from '../src/data/boru';
import { FOTO_METIN } from '../src/data/foto';
import { SURUS_METIN } from '../src/data/surus';
import { OKUL_YOLU_METIN } from '../src/data/okulYolu';
import { EGLENCE_SEMTI_METIN } from '../src/data/eglenceSemti';
import { KORDON_METIN } from '../src/data/kordon';
import { KORULUK_METIN } from '../src/data/koruluk';
import { PLAN_METIN, PLAN_HAZIR, PLAN_UYUM } from '../src/data/plan';
import { ISTEK_YERI_METIN } from '../src/data/istekYeri';
import { VERGI_KALEM, VERGI_METIN } from '../src/data/vatandas';
import { KREDI_METIN } from '../src/data/kredi';
import { BUTCE_NEDEN, RAPOR_METIN } from '../src/data/butceRapor';
import { KOPRU_METIN, KOPRU_TUR } from '../src/data/kopruler';
import { SEFER_METIN } from '../src/data/sefer';
import { GAR_METIN } from '../src/data/gar';
import { OTOBUSLERIM_METIN } from '../src/data/otobuslerim';
import { DURAK_KART_METIN } from '../src/data/durakTalep';
import { ISKELE_METIN, TOPLU_METIN } from '../src/data/topluTasima';
import { TAKIM_ADLARI, TAKIM_METIN } from '../src/data/takim';
import { GISE_METIN } from '../src/data/gise';
import { YAYA_UST_METIN } from '../src/data/yayaUst';
import { OGREN_METIN, TUR_METIN_DURAK } from '../src/data/ogren';
import { MENU_TANIT } from '../src/data/menuTanit';
import { OGRETICI, OGRETICI_TUR } from '../src/data/ogretici';
import { OTOBUS_METIN } from '../src/data/otobus';
import { AKADEMI, AKADEMI_METIN } from '../src/data/akademi';
import { KOY_METIN, KOY_HIZMET_AD } from '../src/data/koy';
import { BINA_KART, BINA_RENK, BINA_RENK_METIN } from '../src/data/binaKart';
import { KILITLER } from '../src/data/ekonomi';
import { SEHIR_HABER } from '../src/data/sehirHaber';
import { T } from '../src/data/metinler';
import { ipucuSozu } from '../src/ui/hud';
const m = [...CSV.matchAll(/^"[^"]*","[^"]*","((?:[^"]|"")*)"/gm)].map((x) => x[1].replace(/""/g, '"'));
const iz = new Set(m.map((x) => konusmaIzi(Speech.clean(x).trim())));
const v = (i: string) => iz.has(i);
const out: string[] = [];
const bak = (yer: string, t: unknown) => { if (typeof t !== 'string' || !t) return; if (!kayitParcalari(Speech.clean(t).trim(), v) && !kayitParcalari(Speech.cleanCumle(t).trim(), v)) out.push(`${yer} :: ${Speech.clean(t).trim()}`); };
const agac = (yer: string, o: unknown) => { if (typeof o === 'string') bak(yer, o); else if (o && typeof o === 'object') for (const [k, x] of Object.entries(o)) agac(`${yer}.${k}`, x); };
/**
 * Okunan her metin ya kayıtlı ya da kaydedilebilir olmalı: listede karşılığı yoksa kayıtlar tamamlansa bile
 * tarayıcı sesine düşer. Bütün çağların görev adları da denenir. Kırılırsa: `npm run ses-paket`, yetmezse sayısız `soz` ekle.
 */
it('okunan sabit metinlerin hepsi seslendirme listesinde (bütün çağlar)', () => {
  for (const cag of ['1900', '1950', 'gunumuz'] as const) {
    const c = (s: string) => cagaGore(s, cag);
    for (const g of [...GOREVLER, ...TANITIMLAR] as { id: string; soz?: string; metin: string; neden?: string }[]) { const n = g.neden ? `${c(g.neden)}. ` : ''; bak(`gorev ${cag} ${g.id}`, `${T.gorev.yeni} ${n}${c(g.soz ?? g.metin)}`); bak(`gorevTamam ${cag} ${g.id}`, `${GOREV_TAMAM} ${c(g.soz ?? g.metin)}`); }
    for (const [k, g] of Object.entries(ISTEK_METIN)) bak(`istek ${cag} ${k}`, `${T.gorev.yeni} ${c(g.neden)}. ${c(g.metin)}`);
    for (const x of Object.values(ISTEK_ORNEK)) bak(`ornek ${cag}`, c(x));
    for (const [k, x] of Object.entries({ ...SORUN.metin, ...SORUN.bekleyenSoz, buyu: SORUN.buyuSoz })) bak(`sorun ${cag} ${k}`, `${T.gorev.oku} ${c(x)}`);
    for (const id of Object.keys(HIZMETLER) as HizmetId[]) { bak(`hizmetAd ${cag} ${id}`, `${hizmetAd(id, cag)}.`); bak(`hizmetIpucu ${cag} ${id}`, ipucuSozu(hizmetIpucu(id, cag))); }
  }
  for (const [k, s] of Object.entries(SUSLAR)) { bak(`sus ${k}`, `${s.ad}. ${T.secim.ipucu}`); bak(`susIpucu ${k}`, ipucuSozu(s.ipucu)); }
  agac('durakKart', DURAK_KART_METIN);
  agac('otobuslerim', OTOBUSLERIM_METIN);
  agac('gar', GAR_METIN);
  agac('sefer', SEFER_METIN);
  for (const [k, t] of Object.entries(TANITIM)) bak(`tanitim ${k}`, `${t.ikon} ${t.ad}: ${t.metin}`);
  for (const [k, o] of Object.entries({ ...OLAYLAR, yaprak: YAPRAK_OLAY, kediIz: KEDI_OLAY, kediBulan: KEDI_BULAN })) {
    for (const x of [...Object.values(EKIP_METIN.gelemez), o.yolda, EKIP_METIN.dokun, o.yardimYok, EKIP_METIN.soru]) bak(`olay ${k}`, `${o.basladi} ${x}`);
    bak(`olayC ${k}`, o.cozuldu); if (o.komsu) for (const x of [KOMSU_METIN.bagis, KOMSU_METIN.sevinc]) bak(`olayK ${k}`, `${o.cozuldu} ${x}`);
    bak(`olayY ${k}`, o.yolda);
  }
  for (const c of CAGRILAR) for (const x of c.ihbar) { bak(`cagri ${c.tur}`, `${x} ${MERKEZ_METIN.ekipSor}`); bak(`cagri ${c.tur}`, x); }
  agac('yatirim', YATIRIM_METIN); agac('merkez', MERKEZ_METIN); for (const t of YONET.turler) bak(`yonet ${t}`, `${OLAYLAR[t].basladi} ${YONET_METIN.cagri}`); bak('yonet odul', `${MERKEZ_METIN.bitti} ${KOMSU_METIN.sevinc}`);
  bak('merkez coklu', `${MERKEZ_METIN.coklu} ${MERKEZ_METIN.hazirla}`); bak('merkez siradaki', `${MERKEZ_METIN.yolda} ${MERKEZ_METIN.siradaki}`);
  for (const c of CAGRILAR) bak(`haber ${c.tur}`, `${MERKEZ_METIN.ara} ${c.haber} ${MERKEZ_METIN.hazirla}`);
  agac('kedi', KEDI_METIN); bak('kediSevinc', `${KEDI_BULAN.cozuldu} ${KOMSU_METIN.sevinc}`);
  for (const r of Object.values(ROZETLER)) { bak('rozet', `${ROZET_METIN.yeniSoz} ${r.ad}. ${r.neden}`); bak('rozetKat', `${r.ad}. ${ROZET_METIN.katSoz}`); }
  agac('otel', OTEL_METIN); for (const x of [PAZAR_METIN.acik, PAZAR_METIN.kapali]) bak('pazar', `${x} ${PAZAR_METIN.urun}`); bak('pazar', PAZAR_METIN.musteriYok);
  for (const x of [GOC_METIN.haberGit, GOC_METIN.haberDon, GOC_METIN.dokun]) bak('goc', x);
  bak('mahya', MAHYA_METIN.haber);
  agac('firtina', FIRTINA_METIN); agac('elektrik', ELEKTRIK_METIN); agac('kasaba', KASABA_METIN);
  for (const x of Object.values(SU_METIN.oneri)) bak('su oneri', `${SU_METIN.yetiyor}. ${x.replace('💡 ', '')}`);
  { const E = EKONOMI_USTA_METIN; agac('ekonomiUsta', E); for (const d of Object.values(E.durum)) for (const o of Object.values(E.ogut)) bak('ekonomi', `${d} ${o}`); }
  { const { gecisKart: _, ...okunan } = SU_YONETIM_METIN; agac('suYonetim', okunan); for (const x of Object.values(okunan.depo)) bak('depo', x); for (const x of [okunan.gerekir, okunan.barajYeter, okunan.kaynakYeter, okunan.yerYok, okunan.kilitli]) bak('su gerek', `Su herkese yetiyor 👍. ${okunan.dereAz}. ${x}.`); for (const x of Object.values(okunan.oner)) { bak('su dokun', `💧 ${okunan.yetmiyor}. ${x}`); bak('su kart', `${okunan.yetmiyor}. ${okunan.dereAz}. ${x}`); } }
  for (const x of [FIRTINA_METIN.oldu, FIRTINA_METIN.olduKar]) for (const y of [FIRTINA_METIN.vapur.onceden, FIRTINA_METIN.vapur.kaptan]) bak('firtina vapur', `${x} ${y}`);
  bak('firtina bitti', `${FIRTINA_METIN.bitti} ${FIRTINA_METIN.vapur.acildi} ${FIRTINA_METIN.su.cekici}`);
  for (const x of [...Object.values(FIRTINA_METIN.kum), ...Object.values(FIRTINA_METIN.gul)]) bak('firtina onlem', x);
  bak('bando', BANDO_METIN.haber); bak('bando dokun', BANDO_METIN.tanitim);
  for (const o of TAKVIM) for (const x of [o.haberBas, o.eskiAd?.haberBas, o.haberBit]) if (x) bak(`takvim ${o.id}`, x);
  for (const [k, x] of Object.entries(KENT_MEYDANI_METIN)) bak(`meydan ${k}`, x);
  bak('dugun', DUGUN_METIN.haber);
  { const { renkSec: _, ...soz } = UZAY_METIN; agac('uzay', soz); } bak('uzay', REFAH_GURULTU_BUYUK); for (const s of [UZAY_METIN.rampada, UZAY_METIN.gokte]) bak('uzay', `${UZAY_METIN.bitti.deneme} ${s}`); bak('uzay', `${UZAY_METIN.bitti.deneme} ${UZAY_METIN.hazir}`); for (const r of UYDU_RENK) bak('uydu', `${r.ad}.`);
  for (const t of OYUN_TURLERI) bak(`tur ${t}`, turSozu(t));
  agac('ihtiyac', IHTIYAC_ACIKLAMA); agac('bos', BOS_METIN.neden); agac('ipucu', Object.fromEntries(Object.entries(T.ipucu).map(([k, x]) => [k, typeof x === 'string' ? ipucuSozu(x) : ''])));
  for (const [k, t] of Object.entries({ ...KISI_GUN_METIN.kal, bitti: KISI_GUN_METIN.bitti, yol: KISI_GUN_METIN.yol })) bak(`kisiGun ${k}`, t);
  for (const [k, t] of Object.entries(TAKIP)) { bak(`takip ${k}`, t.yolda); bak(`takip ${k}`, t.vardi); }
  for (const h of PLAN_HAZIR) bak('plan', `${h.ad}.`); agac('planUyum', PLAN_UYUM); agac('organize', ORGANIZE_METIN); agac('carsi', CARSI_METIN); agac('kordon', KORDON_METIN); agac('balik', BALIK_METIN); agac('teras', TERAS_METIN); agac('toplanma', TOPLANMA_METIN); agac('toplan', TOPLAN_METIN); agac('hazirlik', HAZIRLIK_METIN); agac('okulYolu', OKUL_YOLU_METIN); agac('boru', BORU_METIN); agac('foto', FOTO_METIN); agac('surus', SURUS_METIN); agac('eglenceSemti', EGLENCE_SEMTI_METIN); agac('koruluk', KORULUK_METIN); bak('carsi haber', `${CARSI_METIN.oldu} ${CARSI_METIN.kazanc}`); agac('kaynak', KAYNAK_METIN); bak('kasaba', `${KOY_METIN.kasabaSor} ${KOY_METIN.kasabaTarim} ${KOY_METIN.kasabaKopuk}`); bak('organize haber', `${ORGANIZE_METIN.oldu} ${ORGANIZE_METIN.kazanc}`); for (const k of ['dolu', 'oldu', 'silindi', 'eksikSoz', 'tamamSoz', 'senin', 'olduKoy', 'olduSanayi']) bak(`plan ${k}`, (PLAN_METIN as never)[k]);
  for (const b of ['r', 'c', 'i'] as const) for (const c of Object.values(ISTEK_YERI_METIN[b])) bak('istekYeri', c);
  bak('istekYeri', ISTEK_YERI_METIN.yok);
  for (const k of Object.values(VERGI_KALEM)) bak('vergiNereye', `${VERGI_METIN.ust} ${VERGI_METIN.paySoz} ${k.ad}.`); bak('vergiBos', VERGI_METIN.bos);
  for (const x of Object.values(KREDI_METIN.red)) for (const n of ['', ...Object.values(BUTCE_NEDEN.soz)]) bak('krediRed', `${x} ${n}`);
  for (const [k, x] of Object.entries(KREDI_METIN)) if (/haber|destek|surer|aciklama|yetmez/.test(k)) bak(`kredi ${k}`, x);
  agac('raporGelir', RAPOR_METIN.gelirSoz); agac('raporGider', RAPOR_METIN.giderSoz);
  for (const [k, t] of Object.entries(KOPRU_TUR)) bak(`kopru ${k}`, ipucuSozu(`${t.ad} · ${t.ipucu}`)); agac('kopruM', KOPRU_METIN); agac('iskele', ISKELE_METIN); for (const [k, x] of Object.entries(TOPLU_METIN)) if (!/^(baslik|yeter|goster|gunDugme|gunOnce|gunSuruyor|gunBekle)$/.test(k)) bak(`toplu ${k}`, x);
  agac('akademi', Object.fromEntries(Object.values(AKADEMI).map((a) => [a.ad, [a.bitti, ...a.adimlar.map((x) => x.metin)]]))); agac('akM', AKADEMI_METIN); agac('koy', KOY_METIN); agac('koyAd', KOY_HIZMET_AD);
  for (const x of [...Object.values(BINA_KART.ad).flat(), ...Object.values(BINA_KART.koyAd)]) bak('binaAd', `${x}.`); agac('binaSoz', BINA_KART.soz); agac('kazancSoz', BINA_KART.kazancSoz); for (const r of BINA_RENK) bak('renk', `${r.ad}.`); bak('renk', BINA_RENK_METIN.sor); bak('renk', `${BINA_RENK_METIN.kendi}.`);
  agac('takim', TAKIM_METIN.engel); agac('takim', TAKIM_METIN.guc); agac('takim', TAKIM_METIN.destek); for (const x of [TAKIM_METIN.tamGuc, TAKIM_METIN.berabere, TAKIM_METIN.kaybetti]) bak('takim', x); for (const x of [TAKIM_METIN.calisiyor, TAKIM_METIN.adSec]) bak('takim', x); for (const ad of TAKIM_ADLARI) for (const x of ['', TAKIM_METIN.var, ...Object.values(TAKIM_METIN.kuruldu), ...Object.values(TAKIM_METIN.kazandi), TAKIM_METIN.kupa, TAKIM_METIN.kupalar]) bak('takimAd', `${x} ${ad}.`.trim());
  agac('gise', GISE_METIN.red); agac('yayaUst', YAYA_UST_METIN); agac('otobus', OTOBUS_METIN); agac('menuTanit', MENU_TANIT); agac('ogren', OGREN_METIN); agac('tur', TUR_METIN_DURAK); agac('ogreticiTur', OGRETICI_TUR); for (const a of OGRETICI) { bak(`ogretici.${a.id}`, a.fare); if (a.dokun) bak(`ogretici.${a.id}`, a.dokun); } bak('yolIpucu', ipucuSozu(T.yolIpucu[11]));
  bak('mola', `${MOLA.metin}. ${MOLA.neden}`); bak('mola', `${MOLA.metin}. ${MOLA.bekle}`);
bak('kilit', T.butce.kilitliSoz); bak('cag', SEHIR_HABER.cag);
  for (const k of KILITLER) bak('acilan', `${SEHIR_HABER.acildi} ${[...(k.hizmet ?? []).map((h) => HIZMETLER[h].ad), 'Bulvar', 'Göbek'].map((x) => `${x}.`).join(' ')}`);
  expect(out).toEqual([]);
});
