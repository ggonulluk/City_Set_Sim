import { KORDON } from '../data/kordon';
import { SUS_SIRASI, type SusId } from '../data/suslar';
import { heightAt, Tile } from './terrain';
import { OTOYOL } from '../data/yollar';
import type { World } from './world';

export const KORDON_NO = SUS_SIRASI.indexOf('kordon') + 1;
/** Çay bahçesi bütün kareyi kaplar: tek karelik kordonun yürüyüşünü keserdi, ikisi aynı karede olmaz (SORULAR 272). */
export const CAY_NO = SUS_SIRASI.indexOf('cayBahcesi') + 1;
const KIYI = SUS_SIRASI.indexOf('kiyi') + 1;
export const KIYI_NO = KIYI;
const MEYDAN = SUS_SIRASI.indexOf('meydan') + 1;

/** Zemin taşı yürünür mü: meydan taşı (Not 122), kordon ve kıyı taşı (SORULAR 267). */
export const yurunurTas = (g: number): boolean => g === MEYDAN || (KORDON.yuru.acik && (g === KORDON_NO || g === KIYI));
const CITLER = new Set([SUS_SIRASI.indexOf('ahsapCit') + 1, SUS_SIRASI.indexOf('tasDuvar') + 1]);
/** Karede çit ya da taş duvar var mı (SORULAR 278). */
export const citVar = (w: { decor: ArrayLike<number>; ek: ArrayLike<number> }, k: number): boolean => CITLER.has(w.decor[k]) || CITLER.has(w.ek[k]);
/** Karenin taşında yürünür mü: çitin ve duvarın içinden geçilmez, etrafından dolaşılır. */
export const tasYurunur = (w: { decor: ArrayLike<number>; ek: ArrayLike<number>; ground: ArrayLike<number> }, k: number): boolean => yurunurTas(w.ground[k]) && !citVar(w, k);
const YON = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]] as const;

const kom = (N: number, k: number, d: readonly [number, number]): number => {
  const i = (k % N) + d[0], j = Math.floor(k / N) + d[1];
  return i >= 0 && j >= 0 && i < N && j < N ? j * N + i : -1;
};
const su = (w: World, k: number): boolean => w.terrain.tiles[k] === Tile.Water;
const kiyi = (w: World, k: number): boolean => !su(w, k) && w.nearWater(k % w.size, Math.floor(k / w.size));

/** Karede kordon taşı olabilir mi (var olan kordon da sayılır). Bina, yol, bölge, plaj, meydan ve patikaya dokunulmaz. */
export function kordonOlur(w: World, k: number): boolean {
  const g = w.ground[k];
  if (w.decor[k] === CAY_NO || citVar(w, k)) return false;
  return g === KORDON_NO || ((!g || g === KIYI) && !w.ucDurak(k) && w.canDecor(k % w.size, Math.floor(k / w.size), 'meydan'));
}

function enYakinKiyi(w: World, i: number, j: number): number {
  let en = -1, u = KORDON.yakala + 0.5;
  for (let b = -KORDON.yakala; b <= KORDON.yakala; b++) for (let a = -KORDON.yakala; a <= KORDON.yakala; a++) {
    const d = Math.hypot(a, b);
    if (d < u && w.inBounds(i + a, j + b) && kiyi(w, w.idx(i + a, j + b))) { en = w.idx(i + a, j + b); u = d; }
  }
  return en;
}

/** İki kare arasında kıyıyı izleyen hat (kare dizini). null: kıyı yok ya da çok dolanıyor. */
function kiyiHatti(w: World, a: number, b: number): number[] | null {
  const N = w.size, uz = Math.hypot((a % N) - (b % N), Math.floor(a / N) - Math.floor(b / N));
  const sinir = (uz * KORDON.dolanma + KORDON.dolanmaPay) * 10;
  // Tam sayı maliyetli kovalar (yığın gerekmez): düz 10, çapraz 14; kıyıdan ayrılmak 9 kat
  const D = new Map([[a, 0]]), once = new Map<number, number>(), kova: (number[] | undefined)[] = [[a]];
  for (let c = 0; c < kova.length && c <= sinir; c++) for (const k of kova[c] ?? []) {
    if (D.get(k) !== c) continue;
    if (k === b) {
      const out = [b];
      while (out[out.length - 1] !== a) out.push(once.get(out[out.length - 1])!);
      return out.reverse();
    }
    for (let d = 0; d < 8; d++) {
      const m = kom(N, k, YON[d]);
      if (m < 0 || su(w, m)) continue;
      const y = c + (d > 3 ? 14 : 10) * (kiyi(w, m) ? 1 : 9);
      if (y <= sinir && y < (D.get(m) ?? Infinity)) { D.set(m, y); once.set(m, k); (kova[y] ??= []).push(m); }
    }
  }
  return null;
}

export interface KordonPlani {
  /** Hattın kareleri (konamayanlar da), önizleme için. */
  hat: number[];
  /** Kordon taşı konacak ya da zaten olan kareler. */
  tas: number[];
  /** Kurulacak süsler. */
  sus: [number, SusId][];
  neden?: 'kiyida' | 'kopuk';
}

/** Sürüklenen iki uçtan kordon planı. Saf: şehri değiştirmez. */
export function kordonPlani(w: World, bas: [number, number], son: [number, number], sade: boolean): KordonPlani {
  const N = w.size, a = enYakinKiyi(w, ...bas), b = enYakinKiyi(w, ...son);
  if (a < 0 || b < 0) return { hat: [], tas: [], sus: [], neden: 'kiyida' };
  const orta = kiyiHatti(w, a, b);
  if (!orta) return { hat: [], tas: [], sus: [], neden: 'kopuk' };
  // Çapraz adımda iç köşe de döşenir: kareler kenar kenara değsin
  const hat = [...orta], var1 = new Set(hat);
  for (let n = 1; n < orta.length; n++) {
    const p = orta[n - 1], q = orta[n], dx = (q % N) - (p % N), dy = Math.floor(q / N) - Math.floor(p / N);
    if (!dx || !dy) continue;
    const m = [p + dx, p + dy * N].filter((k) => !su(w, k));
    if (!m.some((k) => var1.has(k))) { const k = m.find((x) => kordonOlur(w, x)) ?? m[0]; if (k !== undefined) { hat.push(k); var1.add(k); } }
  }
  const tas = hat.filter((k) => kordonOlur(w, k)), konur = new Set(tas), sus: [number, SusId][] = [];
  const bos = (k: number) => !w.decor[k];
  /** Yakında aynısından var mı: üst üste ya da ardışık çizince fener ve bank sıklaşmasın. */
  const yakinda = (k: number, id: SusId): boolean => {
    const no = SUS_SIRASI.indexOf(id) + 1;
    for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const m = kom(N, k, [a, b]); if (m >= 0 && w.decor[m] === no) return true; }
    return false;
  };
  orta.forEach((k, n) => {
    if (!konur.has(k) || !bos(k)) return;
    if (n % KORDON.ara === 1 && !yakinda(k, 'lamba')) sus.push([k, 'lamba']);
    else if (!sade && n % KORDON.ara === 3 && !yakinda(k, 'bank')) sus.push([k, 'bank']);
  });
  if (!sade) {
    // Arka sıra: kordonun kara yanındaki boş kareler. Doğal ağaç olduğu yerde kalır.
    const arka = new Set<number>();
    for (const k of tas) for (const d of YON) {
      const m = kom(N, k, d);
      if (m >= 0 && !var1.has(m) && !su(w, m) && !kiyi(w, m) && !w.ground[m] && !w.paths[m] && bos(m) && !w.agacVar(m) && w.canDecor(m % N, Math.floor(m / N), 'cicek')) arka.add(m);
    }
    [...arka].forEach((k, n) => sus.push([k, n % KORDON.agac === 1 ? 'susAgaci' : 'cicek']));
  }
  return { hat, tas, sus };
}

/** Kordonun yumuşak orta çizgisi: kareler veridir, eğri yalnızca bu düğümlerden geçer. */
export interface KordonDugum { x: number; z: number; y: number; /** Suya bakan yön (birim). */ nx: number; nz: number }
export interface KordonEgri { dugum: Map<number, KordonDugum>; kenar: [number, number][] }

export function kordonEgri(w: World): KordonEgri {
  const N = w.size, t = w.terrain, kareler: number[] = [];
  for (let k = 0; k < w.ground.length; k++) if (w.ground[k] === KORDON_NO) kareler.push(k);
  const var1 = new Set(kareler), kenar: [number, number][] = [], yan = new Map<number, number[]>(kareler.map((k) => [k, []]));
  for (const k of kareler) for (let d = 0; d < 8; d++) {
    const m = kom(N, k, YON[d]);
    if (m < 0 || !var1.has(m)) continue;
    // Çapraz bağ yalnızca iki kare başka türlü değmiyorsa
    if (d > 3 && (var1.has(kom(N, k, [YON[d][0], 0])) || var1.has(kom(N, k, [0, YON[d][1]])))) continue;
    yan.get(k)!.push(m);
    if (k < m) kenar.push([k, m]);
  }
  let P = new Map<number, KordonDugum>();
  for (const k of kareler) {
    const x = (k % N) + 0.5, z = Math.floor(k / N) + 0.5;
    let nx = 0, nz = 0;
    for (const d of YON) { const m = kom(N, k, d); if (m >= 0 && su(w, m)) { const u = Math.hypot(d[0], d[1]); nx += d[0] / u; nz += d[1] / u; } }
    P.set(k, { x, z, y: Math.max(t.waterLevel + KORDON.sudan, heightAt(t, x, z) + KORDON.pay), nx, nz });
  }
  // Her nokta komşularının ortalamasına çekilir: testere dişi törpülenir. Uçlar yerinde kalır.
  for (let n = 0; n < KORDON.yumusat; n++) {
    const Y = new Map<number, KordonDugum>();
    for (const k of kareler) {
      const p = P.get(k)!, l = yan.get(k)!;
      if (!l.length) { Y.set(k, p); continue; }
      const o = { x: 0, z: 0, y: 0, nx: 0, nz: 0 };
      for (const m of l) { const q = P.get(m)!; for (const a of ['x', 'z', 'y', 'nx', 'nz'] as const) o[a] += q[a] / l.length; }
      const kar = (a: 'x' | 'z' | 'y' | 'nx' | 'nz') => (p[a] + o[a]) / 2;
      const cx = (k % N) + 0.5, cz = Math.floor(k / N) + 0.5;
      let x = l.length > 1 ? kar('x') : p.x, z = l.length > 1 ? kar('z') : p.z;
      const u = Math.hypot(x - cx, z - cz);
      if (u > KORDON.kayma) { x = cx + ((x - cx) * KORDON.kayma) / u; z = cz + ((z - cz) * KORDON.kayma) / u; }
      Y.set(k, { x, z, y: kar('y'), nx: kar('nx'), nz: kar('nz') });
    }
    P = Y;
  }
  for (const p of P.values()) { const u = Math.hypot(p.nx, p.nz) || 1; p.nx /= u; p.nz /= u; }
  return { dugum: P, kenar };
}

/** Bu taşa insanlar yürüyüşe geliyor mu; gelmiyorsa eksik olan. */
export const kordonHal = (w: World, k: number): 'soz' | 'evYok' | 'yolYok' => (!w.kordonGezi.bagli[k] ? 'yolYok' : w.kordonGezi.yollar.includes(k) ? 'soz' : 'evYok');

/** Kordon ve kıyı taşı yürüyüşü: şehre bağlı kareler (bitişiğinde yol, patika ya da meydan olan parçalar) ve bunlardan evlere yakın olanlar. */
export interface KordonGezi { bagli: Uint8Array; yollar: number[] }
export function kordonGezi(w: World): KordonGezi {
  const N = w.size, bagli = new Uint8Array(N * N), yol: number[] = [], yollar: number[] = [];
  if (!KORDON.yuru.acik) return { bagli, yollar };
  const tas = (k: number) => (w.ground[k] === KORDON_NO || w.ground[k] === KIYI) && !w.roads[k] && !citVar(w, k);
  for (let k = 0; k < N * N; k++) if (tas(k) && YON.slice(0, 4).some((d) => { const m = kom(N, k, d); return m >= 0 && (w.roads[m] ? w.roads[m] !== OTOYOL.tur : !!w.paths[m] || (w.ground[m] === MEYDAN && !citVar(w, m))); })) { bagli[k] = 1; yol.push(k); }
  for (let n = 0; n < yol.length; n++) for (let d = 0; d < 4; d++) { const m = kom(N, yol[n], YON[d]); if (m >= 0 && !bagli[m] && tas(m)) { bagli[m] = 1; yol.push(m); } }
  if (yol.length) {
    const evler = [...w.buildings.values()].filter((b) => b.zone === 1 && !b.service);
    for (const k of yol) if (evler.some((b) => Math.abs(b.i - (k % N)) + Math.abs(b.j - Math.floor(k / N)) <= KORDON.yuru.uzak)) yollar.push(k);
  }
  return { bagli, yollar };
}
