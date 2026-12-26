import { YATIRIM } from '../data/yatirim';
import type { Yatirilan } from '../sim/yatirim';

/** Görev Modu şehrinin yatırımları ve Şehir Planlamacısı rozeti cihazda kalır (SORULAR 229). Çocuğun kendi şehrinin kaydından ayrıdır. */
const KEY = 'minik-sehir:merkez-sehir', RKEY = 'minik-sehir:merkez-rozet';

export function yatirimOku(): unknown {
  if (!YATIRIM.kalici) return null;
  try { return JSON.parse(localStorage.getItem(KEY) ?? 'null'); } catch { return null; }
}

/** Boş liste kaydı siler. */
export function yatirimYaz(l: readonly Yatirilan[]): void {
  if (!YATIRIM.kalici) return;
  try { if (l.length) localStorage.setItem(KEY, JSON.stringify(l)); else localStorage.removeItem(KEY); } catch { /* depo kapalı ya da dolu: yalnızca bu oturum */ }
}

export function rozetOku(): number {
  try { return Math.min(YATIRIM.rozet.length, Math.max(0, Math.floor(Number(localStorage.getItem(RKEY))) || 0)); } catch { return 0; }
}

export function rozetYaz(kat: number): void {
  try { localStorage.setItem(RKEY, String(kat)); } catch { /* depo kapalı */ }
}
