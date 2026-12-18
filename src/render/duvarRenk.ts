import { hash2 } from '../sim/rng';

/**
 * Bina duvar renkleri (Not 105). Her çağ ve bölge için 16 renk, 4 ton ailesi × 4:
 * sıcak, serin, yeşil, nötr. Her mahalle (MAHALLE × MAHALLE kare) bir aileye yatkındır;
 * binaların çoğu o aileden, bir kısmı başka aileden seçilir. Sonuç: sokaklar uyumlu ama tekdüze değil.
 * Yalnızca örnek rengi değişir: ek üçgen ya da çizim çağrısı yok.
 */
export type Palet = Record<1 | 2 | 3, string[]>;

export const DUVAR = {
  /** Mahalle ton bölgesinin kenarı (kare). */
  mahalle: 8,
  /** Binanın mahalle ailesinden seçilme olasılığı. */
  uyum: 0.7,
  aile: 4,
};

export const PALET_GUNUMUZ: Palet = {
  1: ['#fbe3b8', '#f9cdb8', '#f6d98f', '#f7c4a4', '#cfe3f7', '#c9d6f5', '#cdeaee', '#e6d2f2',
    '#d3ecc9', '#e2ecbf', '#c6e6d4', '#e6ebc5', '#fff6e8', '#ffffff', '#ece4d8', '#e4dcea'],
  2: ['#fff6e6', '#fbeedd', '#ffefe0', '#f6f1ea', '#e9f4ff', '#e6eef8', '#eaf6f7', '#f0eef9',
    '#eef8f1', '#e8f3e4', '#f1f7e8', '#e4f2ee', '#ffffff', '#f2f2f2', '#f7f7f4', '#ececec'],
  3: ['#e2d6bd', '#e8dcc0', '#ddd2bb', '#e6d3b8', '#cfd6d9', '#c9d2d8', '#d3dbdf', '#c6cfd4',
    '#d3d9c6', '#cdd5c3', '#d8dccb', '#c8d1bf', '#d7d2c8', '#d6cfc2', '#e6e0d2', '#dcd8d0'],
};

/** 1950'ler: pastel sıva. */
export const PALET_1950: Palet = {
  1: ['#f6c6b4', '#f7e3a1', '#f9d9a8', '#f5cfa0', '#bcd9ee', '#f2d7e3', '#c8d4f0', '#d8c8e8',
    '#bfe3d0', '#c9e7c2', '#d4ebb8', '#b8e0dc', '#e8e2cf', '#f4f1ea', '#ece4d6', '#e0dccf'],
  2: ['#fbe6c2', '#f7dcd2', '#f9e4cc', '#f3dcc0', '#e3ecf6', '#dde6f2', '#e6e0f0', '#e0eef0',
    '#d9efe6', '#e2f0da', '#dcecd2', '#d4ebe4', '#f4f1ea', '#ffffff', '#e9e4d8', '#efeae0'],
  3: ['#d2b48c', '#bfae94', '#c9b08e', '#c4a886', '#a9a39a', '#a8acb0', '#b0b4b6', '#9fa6aa',
    '#b4b8a0', '#aab09a', '#b8bca6', '#a4ac98', '#c9c4b8', '#b9b3a6', '#b4aca0', '#cfc8ba'],
};

/** 1900'ler: toprak ve pastel tonlar (ahşap boya, sıva); fabrikalar tuğla. */
export const PALET_1900: Palet = {
  1: ['#f1dfbf', '#e8c8a6', '#e3c49e', '#efd5c6', '#cfdae2', '#d6d8e4', '#c8d6dc', '#dcd4e0',
    '#d9e2cc', '#d0dcc0', '#dde4c8', '#cad8c4', '#f3e7d1', '#e6d6b0', '#ece0c8', '#e4dccb'],
  2: ['#efe3cc', '#e6d2b4', '#ead8bc', '#f0dcc4', '#dfe0dc', '#d8dcdc', '#e2e2d8', '#d4d8d6',
    '#dfe4d0', '#d6dcc8', '#e2e6d4', '#d0d8c8', '#f2e8d8', '#dccfb7', '#e9dccb', '#f3eadb'],
  3: ['#b4644a', '#b86e52', '#b8735a', '#bc7458', '#a85b43', '#9f5641', '#a65a44', '#985440',
    '#ad6249', '#b06a4e', '#a8664c', '#b46e54', '#9c6a54', '#a87660', '#946250', '#a07058'],
};

/** Mahallenin yatkın olduğu ton ailesi (0..3). Bölgeye göre de karışır: dükkân ve ev aynı mahallede farklı aile alabilir. */
export function mahalleAilesi(i: number, j: number, zone: number): number {
  const m = DUVAR.mahalle;
  return Math.floor(hash2(Math.floor(i / m) + zone * 977, Math.floor(j / m), 105) * DUVAR.aile);
}

/** Binanın duvar rengi. Kimlikten seçilir: seviye atlayınca renk değişmez. */
export function duvarRengi(p: Palet, zone: 1 | 2 | 3, id: number, i: number, j: number): string {
  const renkler = p[zone];
  const boy = renkler.length / DUVAR.aile;
  const aile = hash2(id, 1051) < DUVAR.uyum ? mahalleAilesi(i, j, zone) : Math.floor(hash2(id, 1052) * DUVAR.aile);
  return renkler[aile * boy + Math.floor(hash2(id, 1053) * boy)];
}
