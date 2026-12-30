import { describe, expect, it } from 'vitest';
import { SES_SATIRLARI, SES_GRUP, sesOzet } from '../src/data/sesListesi';
import { ORTAM } from '../src/audio/ortam';
import motor from '../src/audio/sound.ts?raw';

describe('ses dinleme sayfası (SORULAR 291)', () => {
  it('oyundaki her ses listede ve bir kez', () => {
    const id = SES_SATIRLARI.map((s) => s.id);
    expect(new Set(id).size).toBe(id.length); expect(new Set(SES_SATIRLARI.map((s) => s.ad)).size).toBe(id.length);
    for (const k of Object.keys(ORTAM.tavan)) expect(id).toContain(k);
    for (const [, e] of motor.matchAll(/case '(\w+)':/g)) expect(id).toContain(`e-${e}`);
    for (const s of SES_SATIRLARI) expect(SES_GRUP[s.grup]).toBeTruthy();
  });
  it('özet oyları ayırır, işaretlenmeyeni söyler', () => {
    const o = sesOzet({ takirti: { oy: 'kotu' }, 'a-kus': { oy: 'iyi', telefon: true }, hum: {} }, ' deneme ');
    expect(o).toContain('👎 Değişsin: Tren takırtısı\n'); expect(o).toContain('👍 Kalsın: Kuş ötüşü\n'); expect(o).toContain('📱 Telefona benziyor: Kuş ötüşü\n');
    expect(o.split('İşaretlenmedi:')[1]).toContain('Trafik uğultusu'); expect(o.endsWith('Not: deneme')).toBe(true);
  });
});
