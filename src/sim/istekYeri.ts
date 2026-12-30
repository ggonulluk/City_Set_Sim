import { FABRIKA_ETKI } from '../data/fabrikaEtki';
import { YETERLI } from '../data/hizmetler';
import { ISTEK_YERI as A, type IstekBolge, type IstekDurumu } from '../data/istekYeri';
import { PLAN_UYUM } from '../data/plan';
import { yakinlik, yesilIzgara } from './refah';
import { Zone, type World } from './world';

export interface IstekYeri { durum: IstekDurumu; /** Her yerin kareleri, en iyisi önce. */ yerler: number[][] }

const ZONE = { r: Zone.Residential, c: Zone.Commercial, i: Zone.Industrial } as const;

/** Bir yerin ortasına en yakın karesi (kamera için). */
export function yerOrtasi(N: number, kareler: number[]): [number, number] {
  const x = kareler.reduce((a, k) => a + (k % N), 0) / kareler.length, y = kareler.reduce((a, k) => a + Math.floor(k / N), 0) / kareler.length;
  const uz = (k: number) => Math.hypot((k % N) - x, Math.floor(k / N) - y);
  const k = kareler.reduce((a, b) => (uz(b) < uz(a) ? b : a));
  return [k % N, Math.floor(k / N)];
}

/**
 * En yüksek puanlı, birbirine değmeyen yerler: çevresindeki karelerin puan toplamı en büyük kare ortadır.
 * Toplam kullanılır ki tek bir iyi kare değil, birkaç bina sığan yer seçilsin.
 */
function yerSec(N: number, puan: Map<number, number>): number[][] {
  const R = A.yaricap, kalan = new Map(puan), out: number[][] = [];
  const cevre = (k: number): number[] => {
    // Ortadan boş kareler üzerinden yürünerek ulaşılanlar: yolun ya da derenin öte yanı aynı yer sayılmaz
    const ci = k % N, cj = Math.floor(k / N), l = [k], gor = new Set(l);
    for (let n = 0; n < l.length; n++) {
      const i = l[n] % N, j = Math.floor(l[n] / N);
      for (const [x, y] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) {
        const m = y * N + x;
        if (x < 0 || y < 0 || x >= N || y >= N || Math.abs(x - ci) > R || Math.abs(y - cj) > R || gor.has(m) || !kalan.has(m)) continue;
        gor.add(m); l.push(m);
      }
    }
    return l;
  };
  while (out.length < A.yer) {
    let en: number[] | null = null, top = 0;
    for (const k of kalan.keys()) {
      const l = cevre(k);
      if (l.length < A.enAz) continue;
      const t = l.reduce((a, m) => a + kalan.get(m)!, 0);
      if (t > top) { top = t; en = l; }
    }
    if (!en) break;
    out.push(en);
    for (const k of en) kalan.delete(k);
  }
  return out;
}

/** İstenen bölge nereye boyanmalı (SORULAR 277). Saf: yalnızca okur, zar kullanmaz. */
export function istekYeri(w: World, bolge: IstekBolge): IstekYeri {
  const N = w.size, zone = ZONE[bolge];
  const ev = new Uint8Array(N * N), is = new Uint8Array(N * N), fab = new Uint8Array(N * N);
  for (const b of w.buildings.values()) {
    if (b.service) continue;
    const k = w.idx(b.i, b.j);
    if (b.zone === Zone.Residential) ev[k] = 1; else is[k] = 1;
    if (b.zone === Zone.Industrial) fab[k] = 1;
  }
  const dolacak = new Map<number, number>(), iyi = new Map<number, number>(), olur = new Map<number, number>();
  const evYakin = yakinlik(N, ev), isYakin = yakinlik(N, is), fabYakin = yakinlik(N, fab), yesil = yakinlik(N, yesilIzgara(w));
  const duman = FABRIKA_ETKI.acik ? FABRIKA_ETKI.hava.yaricap : 0; // SORULAR 307
  const agac = new Uint8Array(N * N);
  for (const t of w.terrain.trees) agac[Math.floor(t.z) * N + Math.floor(t.x)] = 1;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const k = j * N + i, z = w.zones[k];
    if (z ? z !== zone || w.buildingAt(i, j) : !w.canZone(i, j, zone)) continue;
    if (w.roadFacing(i, j) < 0) continue;
    if (z) { dolacak.set(k, 1); continue; }
    const plan = w.plan.bolge(w.plan.kare[k])?.hazir;
    if (plan && PLAN_UYUM[plan].istemez.includes(zone)) continue; // oyuncu burayı başka iş için ayırdı
    let p = 1, uygun: boolean;
    if (bolge === 'r') {
      const hizmet = ['egitim', 'saglik'].filter((h) => w.coverageAt(i, j, h as 'egitim' | 'saglik') >= YETERLI).length;
      uygun = isYakin(i, j, A.is) && hizmet > 0 && !fabYakin(i, j, A.gurultu);
      p += hizmet + (evYakin(i, j, 2) ? 1 : 0) + (yesil(i, j, 2) ? 0.5 : 0) + (isYakin(i, j, A.is) ? 1 : 0) - (fabYakin(i, j, A.gurultu) ? 1 : 0) - (duman && fabYakin(i, j, duman) ? 0.5 : 0);
    } else if (bolge === 'c') {
      uygun = evYakin(i, j, A.musteri);
      p += (evYakin(i, j, 2) ? 1 : 0) + (isYakin(i, j, 2) ? 0.5 : 0) + (plan === 'merkez' ? 2 : 0);
    } else {
      uygun = !evYakin(i, j, A.gurultu);
      p += (fabYakin(i, j, 3) ? 1 : 0) + (duman && !evYakin(i, j, duman) ? 1 : 0) + (plan === 'sanayi' ? 2 : 0);
    }
    if (agac[k]) p *= A.agac; // boyanınca ağaç kesilir: ağaçsız yer önce
    (uygun ? iyi : olur).set(k, Math.max(0.1, p));
  }
  // Binaların arasında tek tek kalmış boş kareler yer sayılmaz: yan yana olanlar aranır
  for (const [durum, m] of [['dolacak', dolacak], ['iyi', iyi], ['olur', olur]] as const) {
    const yerler = yerSec(N, m);
    if (yerler.length) return { durum, yerler };
  }
  return { durum: 'yok', yerler: [] };
}
