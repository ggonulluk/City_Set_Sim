import * as THREE from 'three';
import { expect, it, vi } from 'vitest';
import { InputController } from '../src/render/input';

type F = (e: unknown) => void;
/** Sahte tuval ve kamera; `o` parmak olayı yollar, `say` ne olduğunu sayar. */
function kur() {
  const el: Record<string, F> = {}, win: Record<string, F> = {}, doc: Record<string, F> = {};
  const belge = { hidden: false, addEventListener: (t: string, f: F) => { doc[t] = f; } };
  vi.stubGlobal('window', { addEventListener: (t: string, f: F) => { win[t] = f; } });
  vi.stubGlobal('document', belge);
  const say = { basla: 0, bitti: 0, iptal: 0, yakin: 0, kaydir: 0 };
  const rig = { viewH: 10, yaw: 0, yawTarget: 0, target: new THREE.Vector3(), apply() {}, groundAt: () => new THREE.Vector3(), setViewH() { say.yakin++; }, dragGround() { say.kaydir++; } };
  const tuval = { addEventListener: (t: string, f: F) => { el[t] = f; }, setPointerCapture() {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 400, height: 800 }) };
  const g = new InputController(tuval as never, rig as never);
  g.tool = { active: () => true, begin: () => { say.basla++; }, move() {}, end: (c) => { if (c) say.bitti++; else say.iptal++; } };
  const o = (tur: string, id: number, x: number, birincil = false) => el[`pointer${tur}`]({ type: `pointer${tur}`, pointerId: id, pointerType: 'touch', button: 0, clientX: x, clientY: x, timeStamp: 0, isPrimary: birincil });
  const ciz = (id: number) => { o('down', id, 50, true); o('move', id, 90, true); o('up', id, 90, true); };
  return { g, say, o, ciz, win, doc, belge };
}
/** İki parmakla çevir; ikinci parmağın kalkışı kaybolsun. */
const cevirKaybet = (k: ReturnType<typeof kur>) => { k.o('down', 1, 100, true); k.o('down', 2, 200); k.o('move', 2, 260); k.o('up', 1, 100, true); };

it('kalkışı kaybolan parmaktan sonra tek parmak yine çizer (SORULAR 276)', () => {
  const k = kur(); cevirKaybet(k);
  Object.assign(k.say, { basla: 0, bitti: 0, iptal: 0, yakin: 0 });
  for (let id = 3; id < 6; id++) k.ciz(id);
  expect(k.say).toEqual({ basla: 3, bitti: 3, iptal: 0, yakin: 0, kaydir: 0 });
});

it('ekranda parmak kalmayınca, odak gidince ve sekme gizlenince liste boşalır', () => {
  for (const temizle of [(k: ReturnType<typeof kur>) => k.win.touchend({ touches: [] }), (k: ReturnType<typeof kur>) => k.win.blur({}), (k: ReturnType<typeof kur>) => { k.belge.hidden = true; k.doc.visibilitychange({}); }]) {
    const k = kur(); cevirKaybet(k); temizle(k);
    const n = k.say.yakin;
    k.o('down', 3, 50); k.o('move', 3, 90); k.o('up', 3, 90); // birincil bilgisi olmasa da
    expect(k.say.bitti).toBe(1); expect(k.say.yakin).toBe(n);
  }
});

it('ekranda parmak varken başka parmağın kalkışı çizimi bozmaz; odak giderse çizim iptal olur', () => {
  const k = kur();
  k.o('down', 1, 50, true); k.win.touchend({ touches: [{}] });
  expect(k.g.kuruyor).toBe(true);
  k.win.blur({});
  expect(k.g.kuruyor).toBe(false); expect(k.say).toMatchObject({ bitti: 0, iptal: 1 });
  k.o('up', 1, 50, true); // geç gelen kalkış ikinci kez bitirmez
  expect(k.say).toMatchObject({ bitti: 0, iptal: 1 });
});

it('iki parmakla çevirme ve yakınlaştırma eskisi gibi; bir parmak kalkıp yenisi gelince de sürer', () => {
  const k = kur();
  k.o('down', 1, 100, true); k.o('down', 2, 200); k.o('move', 2, 260);
  expect(k.say).toMatchObject({ iptal: 1, yakin: 1 });
  k.o('up', 1, 100, true); k.o('down', 3, 120); k.o('move', 3, 140);
  expect(k.say.yakin).toBe(2); expect(k.say.basla).toBe(1);
});
