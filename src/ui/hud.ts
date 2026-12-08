import { T } from '../data/metinler';

export interface HudActions {
  rotateLeft(): void;
  rotateRight(): void;
  zoomIn(): void;
  zoomOut(): void;
  newMap(): void;
}

/** Ekrandaki büyük, dokunmaya uygun düğmeler. */
export class Hud {
  private seedEl: HTMLElement;
  private debugEl: HTMLElement;

  constructor(root: HTMLElement, a: HudActions) {
    root.innerHTML = `
      <div class="title"><span class="name">${T.baslik}</span><span class="seed"></span></div>
      <div class="debug" hidden></div>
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
    this.seedEl = root.querySelector('.seed')!;
    this.debugEl = root.querySelector('.debug')!;
  }

  setSeed(seed: number): void {
    this.seedEl.textContent = `${T.harita} #${seed}`;
  }

  setDebug(text: string | null): void {
    this.debugEl.hidden = text === null;
    if (text !== null) this.debugEl.textContent = text;
  }
}
