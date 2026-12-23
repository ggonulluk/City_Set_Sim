import { describe, expect, it } from 'vitest';
import css from '../src/style.css?raw';

const KOD = import.meta.glob('../src/**/*.ts', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

/** 2020 ve sonrasının emojileri (Emoji 13+): Windows 10 ve eski tabletlerde boş kutu çıkar. */
const YENI = /[\u{1F6D6}-\u{1F6D8}\u{1F6DC}-\u{1F6DF}\u{1F6FB}\u{1F6FC}\u{1F7F0}\u{1F90C}\u{1F972}\u{1F977}-\u{1F979}\u{1F9A3}\u{1F9A4}\u{1F9AB}-\u{1F9AD}\u{1F9CB}\u{1F9CC}\u{1FA74}-\u{1FA77}\u{1FA7B}-\u{1FA7F}\u{1FA83}-\u{1FA8F}\u{1FA96}-\u{1FAFF}]/gu;

describe('yedek simgeler (SORULAR 165)', () => {
  it('oyundaki her yeni emoji yedek yazı tipinde', () => {
    expect(Object.keys(KOD).length).toBeGreaterThan(50);
    const var_ = new Set([...css.match(/unicode-range:([^;]+);/)![1].matchAll(/U\+([0-9A-F]+)/g)].map((m) => parseInt(m[1], 16)));
    const eksik = new Set<string>();
    for (const [f, kod] of Object.entries(KOD)) for (const e of kod.match(YENI) ?? []) if (!var_.has(e.codePointAt(0)!)) eksik.add(`${e} ${f}`);
    expect([...eksik]).toEqual([]);
    expect(var_.size).toBe(6);
  });
});
