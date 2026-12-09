import { T } from '../data/metinler';
import type { ToolId } from './tools';
import type { Demand } from '../sim/world';
import { HIZMETLER, HIZMET_SIRASI, type HizmetId } from '../data/hizmetler';
import { BRUSHES, type Brush } from '../sim/mapEdit';

export interface HudActions {
  rotateLeft(): void;
  rotateRight(): void;
  zoomIn(): void;
  zoomOut(): void;
  openMenu(): void;
  selectTool(tool: ToolId): void;
  selectRoad(type: number): void;
  selectJunction(type: number): void;
  selectService(id: HizmetId): void;
  toggleTraffic(): void;
  setSpeed(speed: number): void;
  selectBrush(b: Brush | null): void;
  selectBrushSize(k: number): void;
  undo(): void;
  finishMap(): void;
}

const TOOLS: { id: ToolId; icon: string; cls?: string }[] = [
  { id: 'gez', icon: '✋' },
  { id: 'yol', icon: '🛣️' },
  { id: 'patika', icon: '🚶' },
  { id: 'kavsak', icon: '🚦' },
  { id: 'hizmet', icon: '🏛️' },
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
  private roadBtns: HTMLButtonElement[];
  private roadBar: HTMLElement;
  private junctionBar: HTMLElement;
  private junctionBtns: HTMLButtonElement[];
  private junction = 1;
  private serviceBar: HTMLElement;
  private serviceBtns: HTMLButtonElement[];
  private service: HizmetId = 'okul';
  private faceEl: HTMLElement;
  private clockIcon: HTMLElement;
  private clockTime: HTMLElement;
  private clockDay: HTMLElement;
  private speedBtns: HTMLButtonElement[];
  private trafficBtn: HTMLElement;
  private tool: ToolId = 'gez';
  private road = 1;

  constructor(private root: HTMLElement, a: HudActions) {
    root.innerHTML = `
      <div class="title"><span class="name">${T.baslik}</span><span class="seed"></span></div>
      <div class="stats" title="${T.talep}">
        <div class="clock" title="${T.saat}"><span class="ci">☀️</span><b>07:00</b><small></small></div>
        <div class="speed">${[0, 1, 3].map((v) => `<button data-speed="${v}" aria-label="${T.hiz[v]}" title="${T.hiz[v]}">${['⏸', '▶', '⏩'][[0, 1, 3].indexOf(v)]}</button>`).join('')}</div>
        <div class="pop">👥 <b>0</b></div>
        <div class="util" data-k="su"><span>💧</span><i><b></b></i></div>
        <div class="util" data-k="elektrik"><span>⚡</span><i><b></b></i></div>
        <div class="tface" title="${T.trafik}">🚗 <span>🙂</span></div>
        <div class="demand">
          <div class="bar z1"><i></i></div><div class="bar z2"><i></i></div><div class="bar z3"><i></i></div>
        </div>
      </div>
      <div class="debug" hidden></div>
      <div class="hint"></div>
      <div class="news" hidden></div>
      <div class="roadbar" hidden>
        ${[1, 2, 3].map((r) => `<button data-road="${r}" class="r${r}"><i></i><small>${T.yolTurleri[r]}</small></button>`).join('')}
      </div>
      <div class="roadbar junctionbar" hidden>
        ${[0, 1, 2].map((r) => `<button data-junction="${r}"><span>${['⚠️', '🚦', '⭕'][r]}</span><small>${T.kavsakTurleri[r]}</small></button>`).join('')}
      </div>
      <div class="roadbar servicebar" hidden>
        ${HIZMET_SIRASI.map((id) => `<button data-service="${id}"><span>${HIZMETLER[id].ikon}</span><small>${HIZMETLER[id].ad}</small></button>`).join('')}
      </div>
      <div class="editbar" hidden>
        <div class="row">
        <div class="sizes">${[0, 1, 2].map((k) => `<button data-size="${k}" aria-label="${T.atolye.boyut[k]}" title="${T.atolye.boyut[k]}"><i style="width:${8 + k * 7}px;height:${8 + k * 7}px"></i></button>`).join('')}</div>
        <div class="brushes">
          <button data-brush="" aria-label="${T.atolye.gez}"><span>✋</span><small>${T.atolye.gez}</small></button>
          ${BRUSHES.map((b) => `<button data-brush="${b}" aria-label="${T.atolye.firca[b]}"><span>${T.atolye.ikon[b]}</span><small>${T.atolye.firca[b]}</small></button>`).join('')}
          <button data-a="undo" class="undo" aria-label="${T.atolye.geriAl}"><span>↩️</span><small>${T.atolye.geriAl}</small></button>
        </div>
        </div>
        <button data-a="finishMap" class="finish">🏙️ ${T.atolye.kur}</button>
      </div>
      <div class="toolbar">
        ${TOOLS.map((t) => `<button data-tool="${t.id}" class="${t.cls ?? ''}" aria-label="${T.araclar[t.id]}"><span>${t.icon}</span><small>${T.araclar[t.id]}</small></button>`).join('')}
      </div>
      <div class="controls">
        <button data-a="rotateLeft" aria-label="${T.solaDondur}" title="${T.solaDondur}">⟲</button>
        <button data-a="rotateRight" aria-label="${T.sagaDondur}" title="${T.sagaDondur}">⟳</button>
        <button data-a="zoomIn" aria-label="${T.yakinlas}" title="${T.yakinlas}">＋</button>
        <button data-a="zoomOut" aria-label="${T.uzaklas}" title="${T.uzaklas}">－</button>
        <button data-a="toggleTraffic" class="traffic" aria-label="${T.trafikHaritasi}" title="${T.trafikHaritasi}">🗺️</button>
        <button data-a="openMenu" class="menubtn" aria-label="${T.sehrim}" title="${T.sehrim}">📁</button>
      </div>`;
    root.querySelectorAll<HTMLButtonElement>('button[data-a]').forEach((b) => {
      b.addEventListener('click', () => (a as unknown as Record<string, () => void>)[b.dataset.a!]());
    });
    this.toolBtns = [...root.querySelectorAll<HTMLButtonElement>('button[data-tool]')];
    this.toolBtns.forEach((b) => b.addEventListener('click', () => a.selectTool(b.dataset.tool as ToolId)));
    this.roadBtns = [...root.querySelectorAll<HTMLButtonElement>('button[data-road]')];
    this.roadBtns.forEach((b) => b.addEventListener('click', () => a.selectRoad(Number(b.dataset.road))));
    this.roadBar = root.querySelector('.roadbar:not(.junctionbar):not(.servicebar)')!;
    this.serviceBar = root.querySelector('.servicebar')!;
    this.serviceBtns = [...root.querySelectorAll<HTMLButtonElement>('button[data-service]')];
    this.serviceBtns.forEach((b) => b.addEventListener('click', () => a.selectService(b.dataset.service as HizmetId)));
    this.junctionBar = root.querySelector('.junctionbar')!;
    this.junctionBtns = [...root.querySelectorAll<HTMLButtonElement>('button[data-junction]')];
    this.junctionBtns.forEach((b) => b.addEventListener('click', () => a.selectJunction(Number(b.dataset.junction))));
    this.faceEl = root.querySelector('.tface span')!;
    this.clockIcon = root.querySelector('.clock .ci')!;
    this.clockTime = root.querySelector('.clock b')!;
    this.clockDay = root.querySelector('.clock small')!;
    this.speedBtns = [...root.querySelectorAll<HTMLButtonElement>('button[data-speed]')];
    this.speedBtns.forEach((b) => b.addEventListener('click', () => a.setSpeed(Number(b.dataset.speed))));
    this.trafficBtn = root.querySelector('.controls .traffic')!;
    this.seedEl = root.querySelector('.seed')!;
    this.debugEl = root.querySelector('.debug')!;
    this.popEl = root.querySelector('.pop b')!;
    this.hintEl = root.querySelector('.hint')!;
    this.bars = [...root.querySelectorAll<HTMLElement>('.bar i')];
    this.brushBtns = [...root.querySelectorAll<HTMLButtonElement>('button[data-brush]')];
    this.brushBtns.forEach((b) => b.addEventListener('click', () => a.selectBrush((b.dataset.brush || null) as Brush | null)));
    this.sizeBtns = [...root.querySelectorAll<HTMLButtonElement>('button[data-size]')];
    this.sizeBtns.forEach((b) => b.addEventListener('click', () => a.selectBrushSize(Number(b.dataset.size))));
    this.editBar = root.querySelector('.editbar')!;
    this.setTool('gez');
  }

  private brushBtns: HTMLButtonElement[];
  private sizeBtns: HTMLButtonElement[];
  private editBar: HTMLElement;

  /** Harita atölyesi: kurma araçları ve şehir göstergeleri gizlenir, fırça çubuğu çıkar. */
  setEditing(on: boolean): void {

    this.root.classList.toggle('editing', on);
    this.editBar.hidden = !on;
    if (on) { this.roadBar.hidden = this.junctionBar.hidden = this.serviceBar.hidden = true; }
    else this.setTool(this.tool);
  }

  setBrush(b: Brush | null): void {
    this.brushBtns.forEach((x) => x.classList.toggle('active', (x.dataset.brush || null) === b));
    this.hintEl.textContent = T.atolye.ipucu[b ?? 'gez'];
  }

  setBrushSize(k: number): void {
    this.sizeBtns.forEach((x) => x.classList.toggle('active', Number(x.dataset.size) === k));
  }

  setUndo(can: boolean): void {
    this.root.querySelector<HTMLButtonElement>('.editbar .undo')!.disabled = !can;
  }

  setTool(tool: ToolId): void {
    this.tool = tool;
    this.toolBtns.forEach((b) => b.classList.toggle('active', b.dataset.tool === tool));
    this.roadBar.hidden = tool !== 'yol';
    this.junctionBar.hidden = tool !== 'kavsak';
    this.serviceBar.hidden = tool !== 'hizmet';
    this.hintEl.textContent = tool === 'yol' ? T.yolIpucu[this.road] : tool === 'kavsak' ? T.kavsakIpucu[this.junction]
      : tool === 'hizmet' ? HIZMETLER[this.service].ipucu : T.ipucu[tool];
  }

  setRoad(type: number): void {
    this.road = type;
    this.roadBtns.forEach((b) => b.classList.toggle('active', Number(b.dataset.road) === type));
    this.setTool(this.tool);
  }

  setJunction(type: number): void {
    this.junction = type;
    this.junctionBtns.forEach((b) => b.classList.toggle('active', Number(b.dataset.junction) === type));
    this.setTool(this.tool);
  }

  setClock(hour: number, day: number, icon: string): void {
    const h = Math.floor(hour), m = Math.floor((hour - h) * 4) * 15; // çeyrek saatlik adım: sayılar titremesin
    this.clockIcon.textContent = icon;
    this.clockTime.textContent = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    this.clockDay.textContent = `${T.gun} ${day}`;
  }

  setSpeed(speed: number): void {
    this.speedBtns.forEach((b) => b.classList.toggle('active', Number(b.dataset.speed) === speed));
  }

  setService(id: HizmetId): void {
    this.service = id;
    this.serviceBtns.forEach((b) => b.classList.toggle('active', b.dataset.service === id));
    this.setTool(this.tool);
  }

  setTrafficMode(on: boolean): void {
    this.trafficBtn.classList.toggle('on', on);
  }

  setMap(name: string, seed: number): void {
    this.seedEl.textContent = `${name} #${seed}`;
  }

  setStats(population: number, d: Demand, trafficScore = 1, cars = 0): void {
    this.faceEl.textContent = cars < 5 || trafficScore > 0.75 ? '🙂' : trafficScore > 0.45 ? '😐' : '😣';
    this.popEl.textContent = population.toLocaleString('tr-TR');
    [d.r, d.c, d.i].forEach((v, k) => {
      const h = Math.max(0, v) * 100;
      this.bars[k].style.height = `${Math.max(6, h)}%`;
      this.bars[k].style.opacity = v > 0 ? '1' : '0.35';
    });
  }

  /** Su ve elektrik göstergesi: dolu = yetiyor, kırmızı = yetmiyor (yeni tesis kur). */
  setSupply(supply: Record<string, { uretim: number; tuketim: number }>): void {
    for (const el of this.root.querySelectorAll<HTMLElement>('.util')) {
      const s = supply[el.dataset.k!];
      const r = s.tuketim > 0 ? s.uretim / s.tuketim : 1;
      const bar = el.querySelector('b')!;
      bar.style.width = `${Math.round(Math.min(1, r) * 100)}%`;
      el.classList.toggle('short', r < 1);
      el.title = `${el.dataset.k === 'su' ? T.su : T.elektrik}: ${Math.round(s.uretim).toLocaleString('tr-TR')} / ${Math.round(s.tuketim).toLocaleString('tr-TR')}`;
    }
  }

  private newsTimer = 0;
  /** Kısa haber balonu (olay çözüldü, yardım ipucu). */
  say(text: string): void {
    const el = this.root.querySelector<HTMLElement>('.news')!;
    el.textContent = text;
    el.hidden = false;
    el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
    clearTimeout(this.newsTimer);
    this.newsTimer = window.setTimeout(() => { el.hidden = true; }, 3200);
  }

  setDebug(text: string | null): void {
    this.debugEl.hidden = text === null;
    if (text !== null) this.debugEl.textContent = text;
  }
}
