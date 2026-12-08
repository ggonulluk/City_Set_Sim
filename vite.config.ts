import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Göreli yol: GitHub Pages alt klasöründe de çalışır.
  base: './',
  build: { target: 'es2022', chunkSizeWarningLimit: 1000 },
  test: { include: ['tests/**/*.test.ts'] },
});
