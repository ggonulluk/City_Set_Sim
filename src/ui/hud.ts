import { T } from '../data/metinler';
import type { ToolId } from './tools';
import type { Demand } from '../sim/world';

export interface HudActions {
  rotateLeft(): void;
  rotateRight(): void;
  zoomIn(): void;
  zoomOut(): void;
  newMap(): void;
  selectTool(tool: ToolId): void;
}

const TOOLS: { id: ToolId; icon: string; cls?: string }[] = [
  { id: 'gez', icon: '✋' },
  { id: 'yol', icon: '🛣️' },
  { id: 'konut', icon: '🏠', cls: 'z1' },
  { id: 'ticaret', icon: '🏪', cls: 'z2' },
  { id: 'sanayi', icon: '🏭', cls: 'z3' },
  { id: 'yik', icon: '🚜' },
];

/** Ekrandaki büyük, dokunmaya uygun düğmeler ve göstergeler. */
export class Hud {
  private seedEl: HTMLElement;
  private debugEl: HTMLElement;
  private popEl: HTMLElement;
  private hintEl: HTMLElement;
  private bars: HTMLElement[];
  private toolBtns: HTMLButtonElement[];

  constructor(root: HTMLElement, a: HudActions) {
    root.innerHTML = `
      <div class="title"><span class="name">${T.baslik}</span><span class="seed"></span></div>
      <div class="stats" title="${T.talep}">
        <div class="pop">👥 <b>0</b></div>
        <div class="demand">
          <div class="bar z1"><i></i></div><div class="bar z2"><i></i></div><div class="bar z3"><i></i></div>
        </div>
      </div>
      <div class="debug" hidden></div>
      <div class="hint"></div>
      <div class="toolbar">
        ${TOOLS.map((t) => `<button data-tool="${t.id}" class="${t.cls ?? ''}" aria-label="${T.araclar[t.id]}"><span>${t.icon}</span><small>${T.araclar[t.id]}</small></button>`).join('')}
      </div>
      <div class="controls">
        <button data-a="rotateLeft" aria-label="${T.solaDondur}" title="${T.solaDondur}">⟲</button>
        <button data-a="rotateRight" aria-label="${T.sagaDondur}" title="${T.sagaDondur}">⟳</button>
        <button data-a="zoomIn" aria-label="${T.yakinlas}" title="${T.yakinlas}">＋</button>
        <button data-a="zoomOut" aria-label="${T.uzaklas}" title="${T.uzaklas}">－</button>
        <button data-a="newMap" aria-label="${T.yeniHarita}" title="${T.yeniHarita}">🎲</button>
      </div>`;
    root.querySelectorAll<HTMLButtonElement>('button[data-a]').forEach((b) => {
      b.addEventListener('click', () => (a as unknown as Record<string, () => void>)[b.dataset.a!]());
    });
    this.toolBtns = [...root.querySelectorAll<HTMLButtonElement>('button[data-tool]')];
    this.toolBtns.forEach((b) => b.addEventListener('click', () => a.selectTool(b.dataset.tool as ToolId)));
    this.seedEl = root.querySelector('.seed')!;
    this.debugEl = root.querySelector('.debug')!;
    this.popEl = root.querySelector('.pop b')!;
    this.hintEl = root.querySelector('.hint')!;
    this.bars = [...root.querySelectorAll<HTMLElement>('.bar i')];
    this.setTool('gez');
  }

  setTool(tool: ToolId): void {
    this.toolBtns.forEach((b) => b.classList.toggle('active', b.dataset.tool === tool));
    this.hintEl.textContent = T.ipucu[tool];
  }

  setSeed(seed: number): void {
    this.seedEl.textContent = `${T.harita} #${seed}`;
  }

  setStats(population: number, d: Demand): void {
    this.popEl.textContent = population.toLocaleString('tr-TR');
    [d.r, d.c, d.i].forEach((v, k) => {
      const h = Math.max(0, v) * 100;
      this.bars[k].style.height = `${Math.max(6, h)}%`;
      this.bars[k].style.opacity = v > 0 ? '1' : '0.35';
    });
  }

  setDebug(text: string | null): void {
    this.debugEl.hidden = text === null;
    if (text !== null) this.debugEl.textContent = text;
  }
}
