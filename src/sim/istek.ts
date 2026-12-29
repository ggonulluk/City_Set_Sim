import { saglikYapisi } from '../data/hizmetler';
import { durakEylem } from './durak';
import { ISTEK, ISTEK_METIN, ISTEK_ORNEK, ISTEK_SIRASI, ISTEK_UST_PATIKA, OTOBUSLER, YON, YONETICI, type IstekId } from '../data/istekler';
import { KOPRU_SIRA, KOPRU_YOL, KopruTur, kopruUyar } from '../data/kopruler';
import type { Eylem } from '../data/eylem';
import { MAHALLE, type MahalleOlcut } from '../data/mahalle';
import { OLAYLAR } from '../data/olaylar';
import { PLAN } from '../data/plan';
import { SU } from '../data/su';
import { agacliKare, ormanYeri } from './orman';
import { YAYA_UST } from '../data/yayaUst';
import { OTOYOL } from '../data/yollar';
import { KENT_MEYDANI, KENT_MEYDANI_METIN } from '../data/kentMeydani';
import { kentMeydani, meydanYeri } from './kentMeydani';
import { FIRTINA } from '../data/firtina';
import { firtinaOlur } from './firtina';
import { onlemEylem, ortaKare, type SuYeri } from './suBasan';
import { karsiYaka, yayaUstBagsiz, yayaUstOnerilir, yayaUstRed } from './yayaUst';
import { SUSLAR, obekSiniri } from '../data/suslar';
import { raporOzet, type AyRapor } from './butceRapor';
import { mahalleler, type Mahalle } from './mahalle';
import type { SorunGorev } from './problems';
import { Tile, tileAt } from './terrain';
import { TICKS_PER_HOUR, type Building, type World } from './world';

/** İsteğin kayda yazılan durumu: geri al ve yükleme ilerlemeyi sıfırlamasın. */
export interface IstekDurum {
  id: IstekId;
  yer?: [number, number];
  /** İstek başladığında sayılan şeyden kaç tane vardı. */
  taban: number;
  /** Arayüzden ya da dünyadan gelen işaret (otobüs izlendi, köprü değişti). */
  n?: number;
}

interface Kural {
  /** Şehre uyuyorsa başlangıç durumu, uymuyorsa null (görev çıkmaza girmesin). */
  basla(w: World): Omit<IstekDurum, 'id'> | null;
  /** İlerleme (hedefle karşılaştırılır). */
  olc(w: World, d: IstekDurum): number;
  hedef: number;
  /** Tek bir aracı olmayan işte (bütçe) yok: Götür düğmesi çıkmaz. */
  eylem(w: World, d: IstekDurum): Eylem | undefined;
  /** 📍 yeri değişiyorsa (giden otobüs, bekleyen komşu). */
  yer?(w: World, d: IstekDurum): [number, number] | undefined;
  neden?(w: World, d: IstekDurum): string;
  odul?: number;
  yuzde?: boolean;
}

/** Şimdiki sayıdan başlangıcı çıkar; sayı azaldıysa başlangıç da iner (yıkıp yeniden yapan da ilerler). */
const artis = (d: IstekDurum, simdi: number): number => {
  d.taban = Math.min(d.taban, simdi);
  return simdi - d.taban;
};

/** Görevin su basabilecek yeri: yol değişince en yakını. */
const kiyiYeri = (w: World, d: IstekDurum): SuYeri | undefined => {
  const uz = (y: SuYeri) => Math.min(...y.kareler.map((k) => Math.hypot(k % w.size - d.yer![0], Math.floor(k / w.size) - d.yer![1])));
  return [...w.kiyiYerleri].sort((a, b) => uz(a) - uz(b))[0];
};

const daire = (w: World, [ci, cj]: [number, number], r: number): [number, number][] => {
  const out: [number, number][] = [];
  for (let j = Math.floor(cj - r); j <= cj + r; j++) for (let i = Math.floor(ci - r); i <= ci + r; i++)
    if (w.inBounds(i, j) && Math.hypot(i - ci, j - cj) <= r) out.push([i, j]);
  return out;
};
const orta = (b: Building): [number, number] => [b.i + Math.floor(((b.w ?? 1) - 1) / 2), b.j + Math.floor(((b.d ?? b.w ?? 1) - 1) / 2)];
const hizmet = (w: World, id: string): Building[] => [...w.buildings.values()].filter((b) => b.service === id);

function agacSay(w: World, yer: [number, number]): number {
  let n = 0;
  for (const t of w.terrain.trees) if (Math.hypot(Math.floor(t.x) - yer[0], Math.floor(t.z) - yer[1]) <= ISTEK.agacYaricap) n++;
  for (const [i, j] of daire(w, yer, ISTEK.agacYaricap)) if (w.decorAt(i, j) === 'susAgaci') n += w.clumps(w.idx(i, j));
  return n;
}
function susSay(w: World, yer: [number, number]): number {
  let n = 0;
  for (const [i, j] of daire(w, yer, ISTEK.parkYaricap)) {
    const k = w.idx(i, j);
    n += (w.decor[k] ? Math.max(1, w.clumps(k)) : 0) + (w.ek[k] ? 1 : 0) + (w.ground[k] ? 1 : 0) + w.lamps[k] + w.setler[k];
  }
  return n;
}

/** Park çevresine daha kaç çiçek sığar (aynı kareye birkaç öbek konabilir). */
const susYeri = (w: World, yer: [number, number]): number =>
  w.decorTiles(daire(w, yer, ISTEK.parkYaricap), 'cicek').reduce((n, [i, j]) => n + obekSiniri(SUSLAR.cicek) - w.clumps(w.idx(i, j)), 0);

/** Binanın bitişiğinden `gecer` karelerle bir okulun bitişiğine kaç kare; ulaşmıyorsa -1. */
function okulaYol(w: World, park: Building, gecer: (i: number, j: number) => boolean): number {
  const kenar = (b: Building): number[] => {
    const out: number[] = [], n = b.w ?? 1, m = b.d ?? n;
    for (let j = b.j - 1; j <= b.j + m; j++) for (let i = b.i - 1; i <= b.i + n; i++)
      if (w.inBounds(i, j) && (i < b.i || j < b.j || i >= b.i + n || j >= b.j + m)) out.push(w.idx(i, j));
    return out;
  };
  const hedef = new Set(hizmet(w, 'okul').flatMap(kenar)), N = w.size;
  const uzak = new Map<number, number>();
  const sira = kenar(park).filter((k) => gecer(k % N, Math.floor(k / N)));
  for (const k of sira) uzak.set(k, 1);
  for (let q = 0; q < sira.length; q++) {
    const k = sira[q], i = k % N, j = Math.floor(k / N);
    if (hedef.has(k)) return uzak.get(k)!;
    for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) {
      if (!w.inBounds(a, b) || uzak.has(w.idx(a, b)) || !gecer(a, b)) continue;
      uzak.set(w.idx(a, b), uzak.get(k)! + 1); sira.push(w.idx(a, b));
    }
  }
  return -1;
}
const bisikletli = (w: World) => (i: number, j: number) => !!w.bikes[w.idx(i, j)];

/** Karenin içinde olduğu mahalle (plan bölgesi ya da 8×8 parça). */
function mahalleOf(w: World, [i, j]: [number, number]): Mahalle | undefined {
  const no = w.plan.kare[w.idx(i, j)], hepsi = mahalleler(w), K = MAHALLE.kenar;
  return (no ? hepsi.find((m) => m.plan === no) : undefined) ?? hepsi.find((m) => m.plan === undefined && m.mi === Math.floor(i / K) && m.mj === Math.floor(j / K));
}
const eksikOf = (m: Mahalle | undefined): MahalleOlcut | undefined => (['yesil', 'karisim', 'hizmet', 'sessiz'] as const).find((o) => m && !m.gecen.includes(o));

const otobus = (w: World) => w.traffic.cars.find((c) => OTOBUSLER.includes(c.kind) && !w.tunnels[c.path[c.k]]);
const komsu = (w: World) => w.events.bekleyenler().find((e) => OLAYLAR[e.tur].komsu);

/** Türü değiştirilebilen en uzun köprü: ortası, yolu ve uyan başka tür. */
function kopruBul(w: World): { yer: [number, number]; yol: number; tur: number } | null {
  let best: { yer: [number, number]; yol: number; tur: number } | null = null, en = 0;
  for (const yol of KOPRU_YOL) {
    const kareler: [number, number][] = [];
    for (let k = 0; k < w.roads.length; k++) {
      const i = k % w.size, j = Math.floor(k / w.size);
      if (w.roads[k] === yol && !w.tunnels[k] && !w.viaduct[k] && !w.rails[k] && tileAt(w.terrain, i, j) === Tile.Water) kareler.push([i, j]);
    }
    if (!kareler.length) continue;
    for (const [k, uzun] of w.kopruAciklik(kareler, yol)) {
      if (uzun <= en) continue;
      // Açılır köprü önerilmez: ray ve üst geçit kuralı var; çocuk isterse yine seçer
      const tur = KOPRU_SIRA.find((t) => t > KopruTur.Duz && t !== KopruTur.Acilir && t !== w.kopruTur[k] && !kopruUyar(t, uzun, w.cag));
      if (tur) { en = uzun; best = { yer: [k % w.size, Math.floor(k / w.size)], yol, tur }; }
    }
  }
  return best;
}

/** Yerin yakınındaki otoyol üst geçidi: iki ucu da bağlı olan önce. */
function otoGecit(w: World, yer: [number, number], r = ISTEK.ustYan): { bagli: boolean } | null {
  const N = w.size;
  const g = w.yayaUstleri().filter((k) => w.roads[k] === OTOYOL.tur && Math.hypot(k % N - yer[0], Math.floor(k / N) - yer[1]) <= r);
  return g.length ? { bagli: g.some((k) => !yayaUstBagsiz(w, k % N, Math.floor(k / N))) } : null;
}

/** Ay artıda mı kapandı: yatırım, kredi ve destek dışında gelir gideri karşılıyor mu. */
export function ayArtida(r: AyRapor): boolean {
  const { yapim: _y, kredi: _k, destek: _d, ...k } = r.k;
  return raporOzet({ ay: r.ay, k }).net >= 0;
}
const saatNo = (w: World) => Math.floor(w.tick / TICKS_PER_HOUR);
const buyukKasaba = (w: World) => w.population >= YON.nufus;

const KURAL: Record<IstekId, Kural> = {
  agac: {
    basla(w) {
      const m = mahalleler(w).filter((x) => w.decorTiles(daire(w, [x.i, x.j], ISTEK.agacYaricap), 'susAgaci').length >= ISTEK.agac)
        .sort((a, b) => a.pay.yesil - b.pay.yesil || b.ev - a.ev)[0];
      return m ? { yer: [m.i, m.j], taban: agacSay(w, [m.i, m.j]) } : null;
    },
    olc: (w, d) => artis(d, agacSay(w, d.yer!)), hedef: ISTEK.agac, eylem: () => ({ arac: 'sus', sus: 'susAgaci' }),
  },
  park: {
    basla(w) {
      const p = hizmet(w, 'park').map((b) => orta(b)).filter((y) => susYeri(w, y) >= ISTEK.sus)
        .map((yer) => ({ yer, taban: susSay(w, yer) })).sort((a, b) => a.taban - b.taban)[0];
      return p ?? null;
    },
    olc: (w, d) => artis(d, susSay(w, d.yer!)), hedef: ISTEK.sus, eylem: () => ({ arac: 'sus', sus: 'cicek' }),
  },
  otobus: {
    basla: (w) => (otobus(w) ? { taban: 0 } : null),
    olc: (_w, d) => d.n ?? 0, hedef: 1, eylem: () => ({ arac: 'gez' }),
    yer(w) { const c = otobus(w); return c && [c.path[c.k] % w.size, Math.floor(c.path[c.k] / w.size)]; },
  },
  ornek: {
    basla(w) {
      // Yalnızca bir ölçütü eksik olan; eksiği fabrika gürültüsüyse taşımak zor, istek olmaz
      const m = mahalleler(w).filter((x) => x.yildiz === 2 && eksikOf(x) !== 'sessiz').sort((a, b) => b.ev - a.ev)[0];
      return m ? { yer: [m.i, m.j], taban: 0 } : null;
    },
    olc: (w, d) => mahalleOf(w, d.yer!)?.gecen.length ?? 0, hedef: MAHALLE.yildiz.indexOf(3),
    neden(w, d) { const o = eksikOf(mahalleOf(w, d.yer!)); return o ? ISTEK_ORNEK[o] : ISTEK_METIN.ornek.neden; },
    eylem(w, d) {
      const m = mahalleOf(w, d.yer!), o = eksikOf(m);
      if (o === 'karisim') return { arac: 'ticaret' };
      if (o === 'hizmet') return { arac: 'hizmet', hizmet: w.coverageAt(d.yer![0], d.yer![1], 'egitim') < w.coverageAt(d.yer![0], d.yer![1], 'saglik') ? 'okul' : saglikYapisi() };
      return { arac: 'hizmet', hizmet: 'park' };
    },
  },
  plan: {
    basla: (w) => { const n = w.plan.bolgeler.filter(Boolean).length; return n < PLAN.enCok ? { taban: n } : null; },
    olc: (w, d) => artis(d, w.plan.bolgeler.filter(Boolean).length), hedef: 1, eylem: () => ({ arac: 'plan' }),
  },
  bisiklet: {
    basla(w) {
      if (!w.isUnlocked('yol', 7)) return null;
      let best: Building | null = null, en = ISTEK.bisikletEnCok + 1;
      for (const p of hizmet(w, 'park')) {
        const u = okulaYol(w, p, (i, j) => bisikletli(w)(i, j) || w.canBike(i, j));
        if (u >= ISTEK.bisikletEnAz && u < en && okulaYol(w, p, bisikletli(w)) < 0) { en = u; best = p; }
      }
      return best ? { yer: orta(best), taban: 0 } : null;
    },
    // 📍 parkı göstersin, okulu çocuk seçsin: herhangi bir okula varması yeter
    olc(w, d) { const p = w.buildingAt(...d.yer!); return p && okulaYol(w, p, bisikletli(w)) >= 0 ? 1 : 0; },
    hedef: 1, eylem: () => ({ arac: 'yol', yol: 7 }),
  },
  komsu: {
    basla: (w) => (komsu(w) ? { taban: w.iyiKomsu + w.gonullu } : null),
    olc: (w, d) => artis(d, w.iyiKomsu + w.gonullu), hedef: 1, eylem: () => ({ arac: 'gez' }),
    yer(w) { const e = komsu(w); return e && [e.i, e.j]; },
  },
  kopru: {
    basla(w) { const k = kopruBul(w); return k ? { yer: k.yer, taban: 0 } : null; },
    olc: (_w, d) => d.n ?? 0, hedef: 1,
    eylem(w) { const k = kopruBul(w); return k ? { arac: 'yol', yol: k.yol, kopru: k.tur } : { arac: 'yol', yol: 1 }; },
  },
  // SORULAR 230: iki yakası kopuk otoyol. Geçit kurulup iki ucu da patikaya ya da yola bağlanınca biter
  ustGecit: {
    basla(w) {
      if (!yayaUstOnerilir(w)) return null;
      let yer: [number, number] | null = null, en = 0;
      for (let k = 0; k < w.roads.length; k++) {
        if (w.roads[k] !== OTOYOL.tur) continue;
        const i = k % w.size, j = Math.floor(k / w.size);
        if (yayaUstRed(w, i, j)) continue;
        const n = karsiYaka(w, i, j, ISTEK.ustYan);
        if (n > en && !otoGecit(w, [i, j], ISTEK.ustYan * 2)) { en = n; yer = [i, j]; }
      }
      return yer && { yer, taban: 0 };
    },
    olc: (w, d) => (otoGecit(w, d.yer!)?.bagli ? 1 : 0), hedef: 1,
    neden: (w, d) => (otoGecit(w, d.yer!) ? ISTEK_UST_PATIKA : ISTEK_METIN.ustGecit.neden),
    eylem: (w, d) => (otoGecit(w, d.yer!) ? { arac: 'patika' } : { arac: 'yol', yol: YAYA_UST.tur }),
  },
  // Not 117: orman payı faydaların başladığı eşiğin altındaysa. Her yere dikilen ağaç sayılır, 📍 uygun yeri gösterir
  orman: {
    basla(w) {
      if (w.population < ISTEK.ormanNufus || w.ormanPayi >= SU.orman.esik) return null;
      const yer = ormanYeri(w);
      return yer && { yer, taban: agacliKare(w) };
    },
    olc: (w, d) => artis(d, agacliKare(w)), hedef: ISTEK.orman, eylem: () => ({ arac: 'arazi', firca: 'orman' }),
  },
  // SORULAR 252: taş alan, simge, yol. Yarım meydan varsa o tamamlanır, yoksa 📍 boş yer önerir; her yerdeki meydan sayılır
  meydan: {
    basla(w) {
      if (!KENT_MEYDANI.acik || w.population < KENT_MEYDANI.nufus || kentMeydani(w)) return null;
      const yer = meydanYeri(w);
      return yer && { yer, taban: 0 };
    },
    olc: (w) => w.meydanlar[0]?.puan ?? 0, hedef: 3,
    yer(w, d) { const m = w.meydanlar[0]; return m ? [Math.floor(m.orta[0]), Math.floor(m.orta[1])] : d.yer; },
    neden(w) { const m = w.meydanlar[0]; return !m?.alan ? ISTEK_METIN.meydan.neden : !m.simge ? KENT_MEYDANI_METIN.simge : KENT_MEYDANI_METIN.yol; },
    eylem(w) { const m = w.meydanlar[0]; return !m?.alan ? { arac: 'sus', sus: 'meydan' } : !m.simge ? { arac: 'sus', sus: 'cesme' } : { arac: 'patika' }; },
  },
  // Yönetici görevleri: `taban` son sayılan ay / saat, `n` biriken süre
  yonButce: {
    basla(w) {
      if (w.mode === 'serbest' || !buyukKasaba(w)) return null;
      const b = w.budgetPerDay();
      return b.gelir >= b.gider ? { taban: w.butce.acik.ay, n: 0 } : null; // eksideyse önce sorun görevi
    },
    olc(w, d) {
      const { acik, gecmis } = w.butce, son = gecmis[gecmis.length - 1];
      if (acik.ay !== d.taban) { d.taban = acik.ay; if (son) d.n = ayArtida(son) ? (d.n ?? 0) + 1 : 0; }
      return d.n ?? 0;
    },
    hedef: YON.ay, odul: YON.odul, eylem: () => undefined,
  },
  yonTrafik: {
    basla: (w) => (buyukKasaba(w) && w.traffic.cars.length >= 20 && w.traffic.score >= YON.akiciBasla ? { taban: saatNo(w), n: 0 } : null),
    olc(w, d) {
      const s = saatNo(w);
      if (s !== d.taban) { d.taban = s; d.n = Math.max(0, (d.n ?? 0) + (w.traffic.score >= YON.akici ? 1 : -1)); }
      return d.n ?? 0;
    },
    hedef: YON.saat, odul: YON.odul, eylem: () => ({ arac: 'kavsak', kavsak: 1 }),
  },
  yonKiyi: {
    // Fırtınanın su basabileceği, önlemi eksik bir yer varsa; ilerleme o yerin önlem sayısı
    basla: (w) => {
      if (!FIRTINA.onlem.acik || !FIRTINA.su.acik || !firtinaOlur(w)) return null;
      const y = w.kiyiYerleri.find((x) => w.suOnlem(x).risk > 0);
      return y ? { taban: 0, yer: ortaKare(w, y) } : null;
    },
    olc: (w, d) => { const y = kiyiYeri(w, d); return y ? 2 - w.suOnlem(y).risk : 0; },
    hedef: 2, odul: YON.odul,
    eylem: (w, d) => { const y = kiyiYeri(w, d); return y ? onlemEylem(w, y) : undefined; },
  },
  yonDurak: {
    basla: (w) => (buyukKasaba(w) && w.traffic.durakAgi.oran * 100 < YON.durak ? { taban: 0 } : null),
    olc: (w) => Math.floor(w.traffic.durakAgi.oran * 100),
    hedef: YON.durak, odul: YON.odul, yuzde: true, eylem: (w) => durakEylem(w),
    yer(w) { const u = w.traffic.durakAgi.uzak; return u ? [u.i, u.j] : undefined; },
  },
};

/** Durumdan görev kartı. Ölçüm saniyede bir yenilenir: kart her karede sorar, sayım ucuz kalsın. */
function gorevOf(w: World, d: IstekDurum): SorunGorev {
  const K = KURAL[d.id], M = ISTEK_METIN[d.id];
  const yavas = <T>(f: () => T): (() => T) => {
    let tik = -1, son: T;
    return () => { const t = Math.floor(w.tick / 10); if (t !== tik) { tik = t; son = f(); } return son; };
  };
  const olc = yavas(() => K.olc(w, d)), neden = yavas(() => K.neden?.(w, d) ?? M.neden), eylem = yavas(() => K.eylem(w, d));
  return {
    id: `istek-${d.id}`, tur: 'istek', durum: d, ikon: M.ikon, metin: M.metin, hedef: K.hedef, odul: K.odul ?? ISTEK.odul, yuzde: K.yuzde, olc,
    get neden() { return neden(); },
    get eylem() { return eylem(); },
    get yer() { return K.yer ? K.yer(w, d) : d.yer; },
  };
}

/**
 * Sıradaki istek: `son` yapılmış ya da geçilmiş istekler, eskiden yeniye. Hiç gelmemiş olan önce,
 * hepsi geldiyse en eskisi; en son gelen hemen tekrar etmez. `eski`: kayıttan gelen yarım istek.
 */
export function findIstek(w: World, son: readonly string[], eski?: IstekDurum): SorunGorev | null {
  const yasaUygun = (id: IstekId) => w.events.yas === 'buyuk' || !YONETICI.includes(id);
  if (eski && KURAL[eski.id] && yasaUygun(eski.id) && (!eski.yer || w.inBounds(...eski.yer))) return gorevOf(w, eski);
  const sira = [...ISTEK_SIRASI].sort((a, b) => son.indexOf(a) - son.indexOf(b));
  for (const id of sira) {
    if (id === son[son.length - 1] || !yasaUygun(id)) continue;
    const d = KURAL[id].basla(w);
    if (d) return gorevOf(w, { id, ...d });
  }
  return null;
}
