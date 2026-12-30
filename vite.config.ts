import { defineConfig } from 'vitest/config';
// @ts-ignore: projede Node tür tanımları yok; yalnızca derleme anında çalışır
import { execSync } from 'node:child_process';

/** Hakkında bölümündeki sürüm: derleme günü ve kısa commit kodu (git yoksa yalnızca gün). */
function surum(): string {
  const gun = new Date().toISOString().slice(0, 10);
  try { return `${gun} · ${execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim()}`; } catch { return gun; }
}

export default defineConfig({
  // Göreli yol: GitHub Pages alt klasöründe de çalışır.
  base: './',
  // sesler.html: ses dinleme sayfası (SORULAR 291), oyundan bağlantı yok; yayın öncesi buradan çıkarılır
  build: { target: 'es2022', chunkSizeWarningLimit: 1000, rollupOptions: { input: ['index.html', 'sesler.html'] } },
  define: { __SURUM__: JSON.stringify(surum()) },
  // Süre sınırı: GitHub'ın yavaş makinesinde uzun simülasyon testleri varsayılan 5 sn'yi aşıyordu
  test: { testTimeout: 20000, include: ['tests/**/*.test.ts'], css: { include: [/style\.css/] } },
});
