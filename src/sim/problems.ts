import { elektrikOner } from './elektrik';
import { rayGorevEylem } from './durak';
import { KOY_METIN } from '../data/koy';
import type { Gorev } from '../data/gorevler';
import { SORUN, TANITIMLAR, type SorunTuru } from '../data/gorevler';
import { IHTIYAC_BILGI, type Ihtiyac } from '../data/hizmetler';
import { kilitNufus } from '../data/ekonomi';
import { ogutEylem, trafficAdvice } from './advisor';
import { IHTIYAC_HIZMET, type Eylem } from '../data/eylem';
import { SU_YONETIM_METIN } from '../data/suYonetim';
import type { Tanitim } from '../data/gorevler';
import { Zone, type World } from './world';
import type { IstekDurum } from './istek';
import { BOS_BOLGE, BOS_METIN } from '../data/bosBolge';

/** Şehrin durumundan üretilen görev: sorun ya da yeni özellik tanıtımı. */
export interface SorunGorev extends Gorev {
  tur: SorunTuru;
  /** Kamera buraya gidebilir (📍). */
  yer?: [number, number];
  /** İstek görevinin kayda yazılan durumu (SORULAR 157, 2. adım; sim/istek.ts). */
  durum?: IstekDurum;
}

/** Tekrar hafızası anahtarı: hizmet görevlerinde ihtiyaç ayrı ayrı (okul ile hastane aynı görev değil), ötekilerde tür. */
export const gorevAnahtari = (p: Pick<SorunGorev, 'id' | 'tur'>): string => (p.tur === 'hizmet' ? p.id : p.tur);

const oran = (s: { uretim: number; tuketim: number }) => (s.tuketim > 0 ? s.uretim / s.tuketim : 1);

/**
 * Sorun görevleri (Not 21): görev zinciri bitince şehre bakılır, en önemli sorun görev olur.
 * Sıra: su/elektrik → hizmet bekleyen binalar → trafik → bütçe → yeni özellik tanıtımı → büyüme.
 * `skip`: son verilen görevlerin anahtarları, eskiden yeniye (yakın zamanda gelen tekrar gelmez; başka sorun yoksa gelebilir).
 * Saf: yalnızca okur.
 */
export function findProblem(w: World, skip: readonly string[], introsDone: Set<string>): SorunGorev | null {
  const list = problems(w, introsDone);
  // Hepsi yakın zamanda geldiyse en eskisi
  return list.find((p) => !skip.includes(gorevAnahtari(p))) ?? list.sort((a, b) => skip.indexOf(gorevAnahtari(a)) - skip.indexOf(gorevAnahtari(b)))[0] ?? null;
}

function problems(w: World, introsDone: Set<string>): SorunGorev[] {
  const out: SorunGorev[] = [];
  const { su, elektrik } = w.supply;
  // 1) Su ve elektrik yetmiyor
  for (const [k, s] of [['su', su], ['elektrik', elektrik]] as const) {
    if (k === 'elektrik' && w.elektrikFirtina) continue; // güller fırtına yüzünden duruyor: yeni kaynak gerekmez
    if (w.population < 20 || oran(s) >= SORUN.kaynakEsik) continue;
    out.push({
      id: `sorun-${k}`, tur: k, ikon: IHTIYAC_BILGI[k].ikon, metin: k === 'su' && w.suUsta ? SU_YONETIM_METIN.yetmiyor : SORUN.metin[k],
      eylem: { arac: 'hizmet', hizmet: k === 'su' && w.suUsta ? w.suOner() : k === 'elektrik' ? elektrikOner(w) : IHTIYAC_HIZMET[k] },
      olc: () => Math.floor(Math.min(1, oran(w.supply[k])) * 100), hedef: 100, yuzde: true, odul: SORUN.odul,
    });
  }
  // 2) Hizmet bekleyen binalar: en çok beklenen ihtiyaç (su ve elektrik yukarıda)
  const count = new Map<Ihtiyac, number[]>();
  for (const [key, need] of w.blocked) {
    if (need === 'su' || need === 'elektrik') continue;
    let a = count.get(need);
    if (!a) count.set(need, (a = []));
    a.push(key);
  }
  // SORULAR 157: yalnızca en çok beklenen değil, bekleyeni yeterli her ihtiyaç aday (sıra: çoktan aza)
  for (const top of [...count.entries()].filter(([, a]) => a.length >= SORUN.enAzBekleyen).sort((a, b) => b[1].length - a[1].length)) {
    const [need, keys] = top;
    const n0 = keys.length;
    // SORULAR 154: yalnızca görev verildiğinde bekleyenler sayılır; sonradan bekleyen yeni binalar sayacı geri almaz
    const bekleyen = () => keys.filter((k) => w.blocked.get(k) === need);
    const cozulen = () => n0 - bekleyen().length;
    // 📍 bekleyenlerin en kalabalık olduğu yer; orası çözülünce sıradaki mahalle
    let yerSurum = -1, yer = enKalabalik(keys, w.size);
    const yerBul = (): [number, number] => {
      if (w.version.needs !== yerSurum) {
        yerSurum = w.version.needs;
        const kalan = bekleyen();
        if (kalan.length) yer = enKalabalik(kalan, w.size);
      }
      return yer;
    };
    const hedef = n0 - Math.floor(n0 * SORUN.kalabilir);
    // Not 114: ekmek buğday yüzünden yetmiyorsa çözüm köyde: köy yoksa köy kur, varsa köye tarla
    if (need === 'gida' && w.foodNext() === 'tarla' && w.kis && w.koyVar() && w.yazinYeter()) {
      // Not 114, 3. aşama: ekmek yalnızca kış yüzünden az. Ambar bu kış boş kalır, evler baharda doyar:
      // görev ekmeği değil ambarı sayar (SORULAR 180); ambar varsa yapılacak bir şey yok
      if (w.ambarSayisi()) continue;
      out.push({
        id: 'sorun-gida', tur: 'hizmet', ikon: '🛖', metin: KOY_METIN.ambarKur,
        olc: () => w.ambarSayisi(), hedef: 1, odul: SORUN.odul, yer: w.koyYeri() ?? yer,
        eylem: { arac: 'hizmet', hizmet: 'ambar' },
      });
    } else if (need === 'gida' && w.foodNext() === 'tarla') {
      if (w.tick < w.koyGorevSonra) continue; // köyü kendi isteğiyle kasaba yaptı: hemen ardından köy görevi gelmesin
      const koy = w.koyVar();
      out.push({
        id: 'sorun-gida', tur: 'hizmet', ikon: '🌾', metin: koy ? KOY_METIN.koyBuyut : KOY_METIN.koyKur,
        olc: cozulen, hedef, odul: SORUN.odul, yer: w.koyYeri() ?? yer,
        eylem: koy ? { arac: 'hizmet', hizmet: 'tarla' } : { arac: 'konut', yog: 2 },
      });
    } else out.push({
      id: `sorun-${need}`, tur: 'hizmet', ikon: IHTIYAC_BILGI[need].ikon, metin: SORUN.bekleyen(n0, need), soz: SORUN.bekleyenSoz[need],
      olc: cozulen, hedef, odul: SORUN.odul, get yer() { return yerBul(); },
      eylem: need === 'mal' && w.goodsNext() === 'sanayi' ? { arac: 'sanayi' } : { arac: 'hizmet', hizmet: need === 'gida' ? w.foodNext() : IHTIYAC_HIZMET[need] },
    });
  }
  // 3) Trafik sıkışık: danışmanın en önemli bulgusunun yeri
  if (w.traffic.cars.length >= 20 && w.traffic.score < SORUN.trafikEsik) {
    const o = trafficAdvice(w, 1)[0];
    out.push({
      id: 'sorun-trafik', tur: 'trafik', ikon: '🚦', metin: SORUN.metin.trafik,
      olc: () => (w.traffic.score > 0.75 ? 1 : 0), hedef: 1, tut: 30, odul: SORUN.odul,
      yer: o?.i !== undefined && o.j !== undefined ? [o.i, o.j] : undefined,
      eylem: (o && ogutEylem(o, w)) ?? { arac: 'kavsak', kavsak: 1 },
    });
  }
  // 3b) Not 59: ev talebi iş yüzünden saatlerdir eksi, boyanmış evler boş: dükkân boya (yalnızca Arcade)
  if (!w.zincirZor && w.evTalepEksi >= BOS_BOLGE.gorevSaat && w.talepEngel(Zone.Residential) === 'isYok') {
    const bos = bosEvler(w);
    if (bos.length >= BOS_BOLGE.gorevEnAz) out.push({
      id: 'sorun-talep', tur: 'talep', ikon: '💼', metin: BOS_METIN.gorev,
      olc: () => (w.demand.r > 0 ? 1 : 0), hedef: 1, tut: BOS_BOLGE.gorevTut, odul: BOS_BOLGE.gorevOdul,
      yer: bos[Math.floor(bos.length / 2)], eylem: { arac: 'ticaret' },
    });
  }
  // 4) Bütçe açığı (yalnızca bütçeli oyunda)
  if (w.mode === 'simulasyon') {
    const b = w.budgetPerDay();
    if (b.gelir < b.gider) out.push({
      id: 'sorun-butce', tur: 'butce', ikon: '🪙', metin: SORUN.metin.butce,
      olc: () => { const x = w.budgetPerDay(); return x.gelir >= x.gider ? 1 : 0; }, hedef: 1, tut: 10, odul: 0,
    });
  }
  // 5) Yeni açılan özellik: daha önce kullanılmadıysa kısa tanıtım
  for (const t of TANITIMLAR) {
    if (introsDone.has(t.id) || w.rekor < kilitNufus(t.kilit[0], t.kilit[1])) continue;
    if (t.uygun && !t.uygun(w)) continue; // Not 130: haritada yeri yok
    if (t.olc(w) >= t.hedef) { introsDone.add(t.id); continue; } // zaten yapılmış
    const ray = t.kilit[0] === 'ray' && (t.kilit[1] as number) < 4 ? rayGorevEylem(w, t.kilit[1] as number) : null, sabit = kilitEylem(t.kilit);
    out.push({ ...t, tur: 'tanitim', olc: () => t.olc(w), get eylem() { return ray ? ray() : t.eylem ?? sabit; } });
  }
  // 6) Sorun yok: büyüme
  const hedef = Math.max(50, Math.ceil((w.population * 1.2) / 50) * 50);
  out.push({ id: `buyu-${hedef}`, tur: 'buyume', ikon: '🏙️', metin: SORUN.buyu(hedef), soz: SORUN.buyuSoz, olc: () => w.population, hedef, odul: SORUN.odul, eylem: { arac: 'konut' } });
  return out;
}

/** Çevresinde (SORUN.mahalle kare) en çok bekleyen olan bina. */
function enKalabalik(keys: number[], N: number): [number, number] {
  let best = keys[0], enCok = -1;
  for (const k of keys) {
    const i = k % N, j = Math.floor(k / N);
    let n = 0;
    for (const o of keys) if (Math.hypot((o % N) - i, Math.floor(o / N) - j) <= SORUN.mahalle) n++;
    if (n > enCok) { enCok = n; best = k; }
  }
  return [best % N, Math.floor(best / N)];
}

/** Yola erişen ama boş kalan ev kareleri. */
function bosEvler(w: World): [number, number][] {
  const out: [number, number][] = [];
  for (let k = 0; k < w.zones.length; k++) {
    if (w.zones[k] !== Zone.Residential) continue;
    const i = k % w.size, j = Math.floor(k / w.size);
    if (!w.buildingAt(i, j) && w.roadFacing(i, j) >= 0) out.push([i, j]);
  }
  return out;
}

/** Tanıtılan özelliğin aracı. */
function kilitEylem([kind, id]: Tanitim['kilit']): Eylem {
  if (kind === 'ray') return { arac: 'ray', ray: id as number };
  if (kind === 'kavsak') return { arac: 'kavsak', kavsak: id as number };
  if (kind === 'yol') return { arac: 'yol', yol: id as number };
  return { arac: 'hizmet', hizmet: id as Eylem['hizmet'] };
}
