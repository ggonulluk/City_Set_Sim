import * as THREE from 'three';
import type { CameraRig } from './camera';

interface Pt { x: number; y: number; type: string; button: number }

/** Kurma aracı arayüzü (tek parmak / sol tık ile çalışır). */
export interface ToolInput {
  active(): boolean;
  begin(ndc: THREE.Vector2): void;
  move(ndc: THREE.Vector2): void;
  end(commit: boolean): void;
}

/** Parmakla çevirmede kazara dönmeyi önlemek için gereken en küçük açı (radyan). */
const TWIST_DEADZONE = 0.25;

/**
 * Fare, dokunmatik ve klavye ile kamera kontrolü.
 *  Fare: sol/orta sürükle = kaydır, sağ sürükle = döndür, tekerlek = yakınlaş.
 *  Dokunmatik: tek parmak = kaydır, iki parmak = kaydır + kıstır (yakınlaş) + çevir (döndür).
 *  Bir kurma aracı seçiliyse: sol tık / tek parmak = kur; ikinci parmak gelirse kurma iptal olur.
 *  Klavye: WASD/oklar = kaydır, Q/E = döndür, +/- = yakınlaş.
 */
export class InputController {
  private pts = new Map<number, Pt>();
  private keys = new Set<string>();
  private rotating = false;
  private twistAccum = 0;
  private twisting = false;
  /** Fare altındaki ekran noktası (NDC). Dokunmatikte null. */
  hover: THREE.Vector2 | null = null;
  private toolPointer: number | null = null;
  tool: ToolInput | null = null;
  /** Kurma aracı yokken kısa dokunuş / tık (sürüklemeden). */
  onTap: ((ndc: THREE.Vector2) => void) | null = null;
  /** İki parmakla kısa dokunma (Not 46): kurma aracından Gez'e dönmek için. */
  onTwoFingerTap: (() => void) | null = null;
  /** İki parmak dokunuşu: başlangıç anı ve orta noktası; parmaklar kayar ya da üçüncüsü gelirse geçersiz. */
  private twoTap: { t: number; x: number; y: number; dist: number; ok: boolean } | null = null;
  /** Kurma aracı basılmadan hemen önce ve bırakıldıktan hemen sonra (geri al kaydı için). */
  onToolBegin: (() => void) | null = null;
  onToolEnd: (() => void) | null = null;
  /** Sürüşte (SORULAR 222) yön tuşları haritayı kaydırmaz: 0 yukarı, 1 sağ, 2 aşağı, 3 sol. null = eskisi gibi. */
  onOk: ((yon: number) => void) | null = null;
  /** Bisikletliden başlayan parmak çekmesi: `basla` true dönerse harita kaymaz. null = eskisi gibi. */
  cekme: { basla(ndc: THREE.Vector2): boolean; tasi(ndc: THREE.Vector2): void; bitir(ndc: THREE.Vector2 | null): void } | null = null;
  private ceken: number | null = null;
  /** Parmak şu an bir araçla çiziyor mu. */
  get kuruyor(): boolean { return this.toolPointer !== null; }
  private down: { id: number; x: number; y: number; t: number } | null = null;

  constructor(private el: HTMLElement, private rig: CameraRig) {
    el.addEventListener('pointerdown', this.onDown);
    el.addEventListener('pointermove', this.onMove);
    el.addEventListener('pointerup', this.onUp);
    el.addEventListener('pointercancel', this.onUp);
    el.addEventListener('pointerleave', () => { if (!this.pts.size) this.hover = null; });
    el.addEventListener('wheel', this.onWheel, { passive: false });
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    // iOS Safari'nin kendi yakınlaştırma hareketlerini kapat.
    document.addEventListener('gesturestart', (e) => e.preventDefault());
    window.addEventListener('keydown', (e) => this.onKey(e, true));
    window.addEventListener('keyup', (e) => this.onKey(e, false));
    window.addEventListener('blur', () => { this.keys.clear(); this.birak(() => true); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.birak(() => true); });
    // Ekranda hiç parmak kalmadıysa listede de kalmaz (kalkış olayı kaybolmuş olabilir)
    for (const t of ['touchend', 'touchcancel'] as const) window.addEventListener(t, (e) => { if (!e.touches.length) this.birak((q) => q.type === 'touch'); }, { capture: true, passive: true });
  }

  private ndc(x: number, y: number): THREE.Vector2 {
    const r = this.el.getBoundingClientRect();
    return new THREE.Vector2(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
  }

  /** Aktif parmakların ortası, aralarındaki mesafe ve açı. */
  private gesture() {
    const list = [...this.pts.values()];
    const mid = { x: 0, y: 0 };
    list.forEach((p) => { mid.x += p.x / list.length; mid.y += p.y / list.length; });
    if (list.length < 2) return { mid, dist: 0, angle: 0 };
    const [a, b] = list;
    return { mid, dist: Math.hypot(b.x - a.x, b.y - a.y), angle: Math.atan2(b.y - a.y, b.x - a.x) };
  }

  /**
   * Kalkışı duyulmamış (“hayalet”) parmakları bırak (SORULAR 276). Biri listede kalırsa sonraki her tek
   * parmak ikinci parmak sayılır: araç çizmez, harita döner ve yakınlaşır. Yarım kalan çizim iptal olur.
   */
  private birak(hangi: (p: Pt) => boolean): void {
    const ids = [...this.pts].filter(([, p]) => hangi(p)).map(([id]) => id);
    if (!ids.length) return;
    for (const id of ids) this.pts.delete(id);
    this.down = null; this.twoTap = null; this.twisting = false; this.rotating = false;
    if (this.ceken !== null && ids.includes(this.ceken)) { this.ceken = null; this.cekme?.bitir(null); }
    if (this.toolPointer !== null && ids.includes(this.toolPointer)) { this.toolPointer = null; this.tool?.end(false); this.onToolEnd?.(); }
  }

  private onDown = (e: PointerEvent) => {
    // Birincil parmak: tarayıcıya göre ekranda başka parmak yok, listedeki ötekiler hayalettir
    if (e.isPrimary && e.pointerType !== 'mouse') this.birak((p) => p.type === e.pointerType);
    try { this.el.setPointerCapture(e.pointerId); } catch { /* parmak çoktan kalkmış: yakalamasız sürer */ }
    this.pts.set(e.pointerId, { x: e.clientX, y: e.clientY, type: e.pointerType, button: e.button });
    if (e.pointerType === 'mouse' && e.button === 2) this.rotating = true;
    if (this.pts.size === 2 && e.pointerType !== 'mouse') {
      const g = this.gesture();
      this.twoTap = { t: e.timeStamp, x: g.mid.x, y: g.mid.y, dist: g.dist, ok: true };
    } else if (this.pts.size > 2 && this.twoTap) this.twoTap.ok = false;
    if (this.ceken !== null && this.pts.size > 1) { this.ceken = null; this.cekme?.bitir(null); } // ikinci parmak: kamera
    else if (this.pts.size === 1 && e.button === 0 && this.cekme?.basla(this.ndc(e.clientX, e.clientY))) this.ceken = e.pointerId;
    if (this.pts.size === 2) {
      this.twistAccum = 0; this.twisting = false;
      // İkinci parmak geldi: kurmayı bırak, kamera hareketine geç.
      if (this.toolPointer !== null) { this.tool?.end(false); this.toolPointer = null; this.onToolEnd?.(); }
    }
    if (e.pointerType !== 'mouse') this.hover = null;
    this.down = this.pts.size === 1 ? { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp } : null;
    const primary = e.pointerType === 'mouse' ? e.button === 0 : this.pts.size === 1;
    if (primary && this.tool?.active()) {
      this.toolPointer = e.pointerId;
      this.onToolBegin?.();
      this.tool.begin(this.ndc(e.clientX, e.clientY));
    }
  };

  private onMove = (e: PointerEvent) => {
    if (e.pointerType === 'mouse') this.hover = this.ndc(e.clientX, e.clientY);
    const p = this.pts.get(e.pointerId);
    if (!p) return;
    if (e.pointerId === this.toolPointer) {
      p.x = e.clientX; p.y = e.clientY;
      this.tool?.move(this.ndc(e.clientX, e.clientY));
      return;
    }
    if (e.pointerId === this.ceken) { p.x = e.clientX; p.y = e.clientY; this.cekme?.tasi(this.ndc(e.clientX, e.clientY)); return; }
    if (this.rotating) {
      this.rig.yaw += (e.clientX - p.x) * 0.008;
      this.rig.yawTarget = this.rig.yaw;
      p.x = e.clientX; p.y = e.clientY;
      this.rig.apply();
      return;
    }
    const before = this.gesture();
    p.x = e.clientX; p.y = e.clientY;
    const after = this.gesture();
    const tt = this.twoTap;
    if (tt?.ok && this.pts.size === 2 && (Math.hypot(after.mid.x - tt.x, after.mid.y - tt.y) > 14 || Math.abs(after.dist - tt.dist) > 18)) tt.ok = false;

    if (this.pts.size >= 2) {
      // Önce yakınlaştır ve döndür, sonra parmakların altındaki zemini yerinde tut.
      const anchor = this.rig.groundAt(this.ndc(before.mid.x, before.mid.y), new THREE.Vector3());
      if (before.dist > 0 && after.dist > 0) this.rig.setViewH(this.rig.viewH * (before.dist / after.dist));
      let da = after.angle - before.angle;
      if (da > Math.PI) da -= 2 * Math.PI;
      if (da < -Math.PI) da += 2 * Math.PI;
      if (!this.twisting) {
        this.twistAccum += da;
        if (Math.abs(this.twistAccum) > TWIST_DEADZONE) this.twisting = true;
      } else {
        this.rig.yaw += da;
        this.rig.yawTarget = this.rig.yaw;
      }
      this.rig.apply();
      const now = this.rig.groundAt(this.ndc(after.mid.x, after.mid.y), new THREE.Vector3());
      if (anchor && now) { this.rig.target.add(anchor.sub(now)); this.rig.apply(); }
    } else {
      this.rig.dragGround(this.ndc(before.mid.x, before.mid.y), this.ndc(after.mid.x, after.mid.y));
    }
  };

  private onUp = (e: PointerEvent) => {
    if (!this.pts.has(e.pointerId)) return;
    this.pts.delete(e.pointerId);
    if (e.pointerId === this.ceken) {
      this.ceken = null; this.down = null;
      this.cekme?.bitir(e.type === 'pointerup' ? this.ndc(e.clientX, e.clientY) : null);
      return;
    }
    const d = this.down;
    if (d && d.id === e.pointerId && e.type === 'pointerup' && this.toolPointer === null && !this.rotating
      && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 8 && e.timeStamp - d.t < 450) this.onTap?.(this.ndc(e.clientX, e.clientY));
    this.down = null;
    // İki parmak birlikte kısa dokunup kalktı (kaydırma, yakınlaştırma yok): Gez'e dön
    if (this.twoTap && this.pts.size === 0) {
      const tt = this.twoTap;
      this.twoTap = null;
      if (tt.ok && e.type === 'pointerup' && e.timeStamp - tt.t < 400) this.onTwoFingerTap?.();
    }
    if (e.pointerId === this.toolPointer) {
      this.toolPointer = null;
      this.tool?.end(e.type === 'pointerup');
      this.onToolEnd?.();
    }
    // Bırakılan açıda kalır (eksene oturtmaz): ara açılardan da bakılabilir.
    if (this.rotating && e.pointerType === 'mouse') this.rotating = false;
    if (this.twisting && this.pts.size < 2) this.twisting = false;
  };

  private onWheel = (e: WheelEvent) => {
    e.preventDefault();
    this.rig.zoomBy(Math.exp(e.deltaY * 0.0015), this.ndc(e.clientX, e.clientY));
  };

  private onKey(e: KeyboardEvent, down: boolean) {
    const k = e.key.toLowerCase();
    if (down && !e.repeat) {
      if (k === '+' || k === '=') this.rig.zoomBy(0.8);
      if (k === '-') this.rig.zoomBy(1.25);
    }
    const ok = this.onOk ? ['arrowup', 'arrowright', 'arrowdown', 'arrowleft'].indexOf(k) : -1;
    if (ok >= 0 && down) { this.onOk!(ok); return; }
    if (down) this.keys.add(k); else this.keys.delete(k);
  }

  update(dt: number): void {
    const has = (...k: string[]) => k.some((x) => this.keys.has(x));
    const r = (has('d', 'arrowright') ? 1 : 0) - (has('a', 'arrowleft') ? 1 : 0);
    const f = (has('w', 'arrowup') ? 1 : 0) - (has('s', 'arrowdown') ? 1 : 0);
    const spin = (has('e') ? 1 : 0) - (has('q') ? 1 : 0);
    if (spin) this.rig.spin(spin, dt);
    if (r || f) {
      const speed = this.rig.viewH * 0.9 * dt;
      this.rig.pan(r * speed, f * speed);
    }
  }
}
