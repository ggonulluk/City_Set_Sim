import type { OlayTuru } from '../data/olaylar';
import { MERKEZ, SAHNE, SEHIR_SAHNE } from '../data/merkez';
import type { Olay } from './events';
import { olayYeri, type OlayYeri } from './olayYeri';
import type { Building, World } from './world';

/** Olay yerinde canlandırılan iş (SORULAR 221). Görev Merkezi'nin çağrısı da bu biçimdedir; sahneView yalnızca bunu okur. */
export interface SahneIsi {
  olay: Pick<Olay, 'id' | 'tur' | 'key'>;
  evre: 'ekip' | 'yol' | 'yolda' | 'is' | 'bitti';
  /** Ekibin vardığı yol karesi ve geldiği yol. */
  son: number; rota: number[] | null; enHizli: number[];
  /** Yeri önceden belliyse (kendi şehrinde). */
  yer?: OlayYeri;
  siddet: 1 | 2 | 3; ekipSayisi: number; varan: number;
  /** Çağrının süresi, ekiplerin varış anları, bittikten sonra geçen süre (sn). */
  gecen: number; geldi: number[]; biten: number;
  /** Kalan ve toplam iş; her ekibin ayrı işi olan türlerde işler. */
  is: number; isTop: number; isler: { t: number; ekip: number }[];
}
export interface SehirIsi extends SahneIsi { yer: OlayYeri; /** İşin hızı: çocuk yardım edince artar. */ hiz: number; /** Dönüş yolu ve dönen araç sayısı. */ donus: number; donen: number }

const TURLER: OlayTuru[] = ['hastalik', 'yangin', 'sizinti', 'kedi', 'yavru'];
const AYRI: OlayTuru[] = ['hastalik', 'kedi', 'yavru'];

/**
 * Kendi şehrindeki olayın sahne yeri: evin önü düz, boş bir sokak karesi olmalı ve insanların durduğu yan kare kavşak olmamalı.
 * Uymazsa null: olay eskisi gibi, sahnesiz çözülür.
 */
export function sahneYeri(w: World, ev: Olay, uygun: (k: number) => boolean, rota: number[] | null): { son: number; yer: OlayYeri } | null {
  const b = w.buildings.get(ev.key);
  if (!b || !TURLER.includes(ev.tur)) return null;
  const N = w.size, son = rota?.[rota.length - 1] ?? ev.boru ?? w.roadAccess(b);
  if (son < 0 || !uygun(son)) return null;
  // Kaçak boru başka evin önünde olabilir: sahne o evin yanındaki kaldırımda
  const evler = new Set<Building>([b]);
  if (ev.boru !== undefined) for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = w.buildingAt(son % N + di, Math.floor(son / N) + dj); if (x) evler.add(x); }
  for (const x of evler) {
    const yer = olayYeri(w, x, son, rota && rota.length > 1 ? rota[rota.length - 2] : -1), adim = yer.ux + yer.uz * N, yan = Math.abs(yer.vx + yer.vz * N);
    if (!yer.bitisik || w.roads[son + yan] || w.roads[son - yan]) continue;
    if (ev.tur !== 'yangin' && !(w.roads[son - adim] && !w.traffic.isJunctionTile(son - adim))) continue;
    yer.dur = yer.dur.filter((u) => uygun(son + Math.round(u / SAHNE.ara) * adim)).sort((p, q) => Math.abs(p) - Math.abs(q));
    if (yer.dur[0] === 0) return { son, yer };
  }
  return null;
}

/** Şehrin kendi olaylarının sahneleri. Kayda yazılmaz; `Events` her adımda ilerletir. */
export class SehirSahne {
  readonly list: SehirIsi[] = [];
  constructor(private w: World, private uygun: (k: number) => boolean) {}

  bul(id: number): SehirIsi | undefined { return this.list.find((s) => s.olay.id === id); }

  /** Olay başladı ya da ekip yola çıktı (rota: ekibin yolu). */
  kur(ev: Olay, rota: number[] | null, yolda: boolean): void {
    if (!SEHIR_SAHNE.acik) return;
    const eski = this.bul(ev.id), y = sahneYeri(this.w, ev, this.uygun, rota);
    this.sil(ev.id);
    if (!y) return;
    const is = MERKEZ.isBirim;
    this.list.push({ olay: ev, evre: yolda ? 'yolda' : 'yol', son: y.son, yer: y.yer, rota, enHizli: rota ?? [y.son], siddet: 1, ekipSayisi: 1, varan: 0, gecen: eski?.gecen ?? 0, geldi: [], biten: 0, is, isTop: is, isler: AYRI.includes(ev.tur) ? [{ t: 0, ekip: -1 }] : [], hiz: 1, donus: -1, donen: 0 });
  }

  /** Ekip vardı; sahne varsa işin süresi (sn). */
  vardi(ev: Olay): number | null {
    const s = this.bul(ev.id);
    if (!s) return null;
    s.evre = 'is'; s.varan = 1; s.geldi = [s.gecen];
    if (s.isler.length) s.isler[0].ekip = 0;
    if (ev.yardim) s.hiz = SEHIR_SAHNE.yardimHiz;
    return s.is / s.hiz;
  }

  /** Çocuk yardım etti: iş hızlanır, ortak işte yer varsa ikinci araç da yanaşır. */
  yardim(ev: Olay): void {
    const s = this.bul(ev.id);
    if (!s || s.evre !== 'is') return;
    s.hiz = SEHIR_SAHNE.yardimHiz;
    if (!s.isler.length && s.yer.dur.length > 1) { s.varan = s.ekipSayisi = 2; s.geldi.push(s.gecen); }
  }

  /** İş bitti: ekip araca binmiş, dönmeye hazır. donus: istasyonun yol karesi (-1: dönecek yer yok). */
  bitti(ev: Olay, donus: number): boolean {
    const s = this.bul(ev.id);
    if (!s || s.evre !== 'is') return false;
    s.evre = 'bitti'; s.is = 0; s.donus = donus;
    for (const x of s.isler) x.t = MERKEZ.isBirim;
    return true;
  }

  /** Olay kalktı; biten sahne araçlar ayrılana kadar sürer. */
  sil(id: number, hep = true): void {
    const k = this.list.findIndex((s) => s.olay.id === id && (hep || s.evre !== 'bitti'));
    if (k >= 0) this.list.splice(k, 1);
  }

  /** Her tikte (dt sn). yola: dönen aracı yola çıkarır. */
  step(dt: number, yola: (s: SehirIsi) => void): void {
    for (const s of [...this.list]) {
      s.gecen += dt;
      if (!this.w.buildings.has(s.olay.key) || !this.w.roads[s.son]) { this.sil(s.olay.id); continue; }
      if (s.evre === 'is') {
        s.is = Math.max(0, s.is - dt * s.hiz);
        if (s.isler.length) s.isler[0].t = MERKEZ.isBirim - s.is;
      } else if (s.evre === 'bitti') {
        s.biten += dt;
        while (s.donen < s.varan && s.biten >= 1 + s.donen * MERKEZ.aralik) { s.donen++; yola(s); }
        if (s.donen >= s.varan) this.sil(s.olay.id);
      }
    }
  }
}
