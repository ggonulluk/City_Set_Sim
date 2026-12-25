/**
 * Başlangıç ekranının harita resimleri (SORULAR 223): oyunun kendi modelleriyle çizilir.
 *   npm run build && node scripts/baslangic-harita.mjs   → public/harita/*.webp
 * Yerler src/data/baslangicHarita.ts'de. Playwright ve Python (Pillow) ister.
 */
import { createServer } from 'node:http';
import { readFile, writeFile, mkdtemp, rm } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { BAS_HARITA } from '../src/data/baslangicHarita.ts';

const { chromium } = createRequire(import.meta.url)('playwright');
const kok = path.resolve(import.meta.dirname, '..'), dist = path.join(kok, 'dist');
const TUR = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const sunucu = createServer(async (q, r) => {
  const f = path.join(dist, path.normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/\/$/, '/index.html'));
  try { const v = await readFile(f); r.setHeader('content-type', TUR[path.extname(f)] ?? 'application/octet-stream'); r.end(v); } catch { r.statusCode = 404; r.end(); }
}).listen(0);
await new Promise((t) => sunucu.once('listening', t));
const gecici = await mkdtemp(path.join(tmpdir(), 'harita-'));

/** Sayfada çalışır: boş haritaya beş küçük şehir kurar. */
function kur({ yer, c }) {
  const w = oyun.world, N = w.size; w.mode = 'serbest';
  document.querySelector('[data-speed="0"]').click(); document.querySelector('#hud').style.display = 'none';
  w.tick = ((3 - 1) * 24 + 11 - 7) * 150; // mayıs, 11.00
  oyun.icons.set = () => {};
  oyun.rig.target.x += c.asagi - c.kay; oyun.rig.target.z += c.asagi + c.kay; oyun.rig.setViewH(c.gorus); oyun.rig.apply(); oyun.rig.camera.updateMatrixWorld();
  const kare = ([x, y]) => { let en = [1e9]; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const q = oyun.screenOf(i, j), u = Math.hypot((q.x ?? q[0]) - x, (q.y ?? q[1]) - y); if (u < en[0]) en = [u, i, j]; } return en.slice(1); };
  const M = {}; for (const k in yer) M[k] = kare(yer[k]);
  const cizgi = (a, b, d) => { const o = []; for (let k = Math.min(a[d], b[d]); k <= Math.max(a[d], b[d]); k++) o.push(d ? [a[0], k] : [k, a[1]]); return o; };
  const yol = (a, b, tur) => { w.placeRoads(cizgi(a, [b[0], a[1]], 0), tur); w.placeRoads(cizgi([b[0], a[1]], b, 1), tur); };
  for (const k in M) if (k !== 'devam') yol(M.devam, M[k], 2);
  const zar = (i, j) => ((i * 73856093 ^ j * 19349663) >>> 0) % 100 / 100;
  const sehir = ([x, y], r, adim, hizmet, bolge, pay = 1) => {
    for (let k = -r; k <= r; k += adim) { w.placeRoads(cizgi([x - r, y + k], [x + r, y + k], 0), 1); w.placeRoads(cizgi([x + k, y - r], [x + k, y + r], 1), 1); }
    const yerler = []; for (let j = y - r; j <= y + r; j++) for (let i = x - r; i <= x + r; i++) if (!w.isRoad(i, j)) yerler.push([i, j]);
    yerler.sort((a, b) => Math.hypot(a[0] - x, a[1] - y) - Math.hypot(b[0] - x, b[1] - y));
    for (const id of hizmet) yerler.find(([i, j]) => w.placeService(i, j, id));
    for (const [i, j] of yerler) { if (w.buildings.has(w.idx(i, j))) continue; const [z, s] = bolge(i - x, j - y, zar(i, j)); w.zoneTiles([[i, j]], z); if (zar(j, i) < pay) w.placeBuilding(i, j, s); }
  };
  const k = c.kucuk;
  sehir(M.devam, c.buyuk, c.buyuk / 2 % 1 ? c.buyuk : c.buyuk / 2, ['park', 'okul'], (a, b, h) => { const u = Math.max(Math.abs(a), Math.abs(b)); return u < c.buyuk / 2 ? [2, 3] : [h < 0.3 ? 2 : 1, h < 0.5 ? 3 : 2]; });
  sehir(M.yeni, k, k, [], (a, b, h) => [h < 0.75 ? 1 : 2, 1], 0.28);
  const s = M.sehirlerim, uc = k > 3 ? [[-4, 0], [3, -3], [2, 4]] : [[-3, 0], [2, -3], [2, 3]];
  uc.forEach(([a, b], n) => { const q = [s[0] + a, s[1] + b]; sehir(q, 2, 4, [], (_a, _b, h) => (n === 1 ? [h < 0.5 ? 2 : 1, h < 0.4 ? 3 : 2] : [1, h < 0.5 ? 2 : 1])); yol(q, s, 1); });
  sehir(M.merkez, k, k, ['itfaiye', 'hastane', 'polis'], (a, b, h) => [1, h < 0.5 ? 2 : 1], 0.8);
  sehir(M.ayarlar, k, k, ['sukulesi', 'gunes', 'tamirci'], (a, b, h) => [3, h < 0.4 ? 3 : 2], 0.9);
}

const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  await Promise.all(Object.entries(BAS_HARITA.duzen).map(async ([ad, d]) => {
    const p = await b.newPage({ viewport: { width: d.resimEn, height: d.resimBoy }, deviceScaleFactor: ad === 'genis' ? 1.25 : 2 });
    p.on('pageerror', (e) => { throw e; }); p.setDefaultTimeout(90000);
    await p.goto(`http://localhost:${sunucu.address().port}/?harita=42&tur=vadi&boyut=128&hava=acik`);
    await p.waitForFunction(() => window.oyun && oyun.world && !document.getElementById('acilis'));
    const kx = (d.resimEn - d.en) / 2, ky = (d.resimBoy - d.boy) / 2;
    const yer = Object.fromEntries(Object.entries(d.sehir).map(([k, [x, y]]) => [k, [x + kx, y + ky]]));
    await p.evaluate(kur, { yer, c: { ...d.cizim, gorus: d.cizim.gorus * d.resimBoy / d.boy } });
    await p.waitForTimeout(5000);
    const png = path.join(gecici, `${ad}.png`), cikti = path.join(kok, 'public/harita', d.resim);
    await writeFile(png, await p.screenshot());
    execFileSync('python3', ['-c', 'import sys;from PIL import Image;Image.open(sys.argv[1]).convert("RGB").save(sys.argv[2],quality=76,method=6)', png, cikti]);
    const kb = Math.round((await readFile(cikti)).length / 1024); console.log(ad, kb, 'KB'); await p.close();
    if (kb > 350) throw new Error(`${d.resim} çok büyük: açılışı yavaşlatır`);
  }));
} finally { await b.close(); sunucu.close(); await rm(gecici, { recursive: true }); }
