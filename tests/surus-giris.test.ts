import { beforeAll, expect, it, vi } from 'vitest';
import * as THREE from 'three';

type Olay = (e: unknown) => void;
const pencere: Record<string, Olay> = {}, tuval: Record<string, Olay> = {};
beforeAll(() => {
  vi.stubGlobal('window', { addEventListener: (n: string, f: Olay) => { pencere[n] = f; } });
  vi.stubGlobal('document', { addEventListener: () => {} });
});

/** Sürüş kapalıyken (kancalar boş) tuş ve parmak eskisi gibi haritayı kaydırır; açıkken yalnızca oklar ve bisikletliden başlayan çekme değişir. */
it('yön tuşları ve sürükleme: sürüş yokken eskisi gibi', async () => {
  const { InputController } = await import('../src/render/input');
  const say = { pan: 0, surukle: 0 };
  const rig = { viewH: 20, pan: () => { say.pan++; }, dragGround: () => { say.surukle++; }, apply() {}, target: new THREE.Vector3() };
  const el = { addEventListener: (n: string, f: Olay) => { tuval[n] = f; }, setPointerCapture() {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }) };
  const g = new InputController(el as never, rig as never);
  const tus = (key: string) => { pencere.keydown({ key }); g.update(0.1); pencere.keyup({ key }); };
  const cek = () => { const e = (x: number, type: string) => ({ pointerId: 1, pointerType: 'touch', button: 0, clientX: x, clientY: 50, timeStamp: x, type }); tuval.pointerdown(e(50, 'pointerdown')); tuval.pointermove(e(70, 'pointermove')); tuval.pointerup(e(70, 'pointerup')); };
  tus('ArrowUp'); cek();
  expect(say).toEqual({ pan: 1, surukle: 1 });

  const oklar: number[] = [], cekme = { basla: vi.fn(() => true), tasi: vi.fn(), bitir: vi.fn() };
  g.onOk = (n) => oklar.push(n); g.cekme = cekme;
  for (const k of ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft']) tus(k);
  cek();
  expect(oklar).toEqual([0, 1, 2, 3]); expect(say).toEqual({ pan: 1, surukle: 1 });
  expect(cekme.tasi).toHaveBeenCalledTimes(1); expect(cekme.bitir).toHaveBeenCalledTimes(1);
  tus('w'); expect(say.pan).toBe(2);
  cekme.basla.mockReturnValue(false); cek(); expect(say.surukle).toBe(2);

  g.onOk = null; g.cekme = null;
  tus('ArrowLeft'); cek();
  expect(say).toEqual({ pan: 3, surukle: 3 });
});
