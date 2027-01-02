import { OLCUM, OLCUM_METIN as M, type OlcumSahne } from '../data/olcum';

export interface KareOzet { fps: number; p95: number; enUzun: number; takilma: number; kare: number }
/** Kare aralıklarının (ms) özeti. Ortalama yanıltır: en yavaş yirmide bir ve en uzun kare de verilir. */
export function kareOzet(ms: readonly number[]): KareOzet {
  if (!ms.length) return { fps: 0, p95: 0, enUzun: 0, takilma: 0, kare: 0 };
  const s = [...ms].sort((a, b) => a - b), top = s.reduce((n, x) => n + x, 0);
  return { fps: (1000 * s.length) / Math.max(1e-6, top), p95: s[Math.min(s.length - 1, Math.floor(s.length * 0.95))], enUzun: s[s.length - 1], takilma: s.filter((x) => x > OLCUM.takilma).length, kare: s.length };
}
const ortanca = (a: readonly number[]): number => (a.length ? [...a].sort((x, y) => x - y)[a.length >> 1] : 0);

/** Takılan karede değişenler: "yeni program +2, buildings +1". İz: sayaçların o anki hâli (`cizim` bir süredir, sayılmaz). */
export function izFarki(a: Readonly<Record<string, number>>, b: Readonly<Record<string, number>>): string {
  return Object.keys(b).filter((k) => k !== 'cizim' && b[k] !== a[k]).map((k) => `${k} ${b[k] > (a[k] ?? 0) ? '+' : ''}${b[k] - (a[k] ?? 0)}`).join(', ') || 'değişiklik yok';
}

export interface OlcumSonuc extends KareOzet { /** Uzun karelerin dökümü. */ nedenler: string[]; duzey: number; sahne: string; js: number; cizim: number; ucgen: number; gecis: number }
export function olcumMetni(no: number, cihaz: string, r: readonly OlcumSonuc[]): string {
  const sat = r.map((x) => `${M.duzey[x.duzey]} · ${x.sahne}: ${x.fps.toFixed(0)} kare/sn, yavaş kare ${x.p95.toFixed(0)} ms, en uzun ${x.enUzun.toFixed(0)} ms, takılma ${x.takilma}, hesap ${x.js.toFixed(1)} ms, çizim ${x.cizim}, üçgen ${Math.round(x.ucgen / 1000)}k, geçişte en uzun ${x.gecis.toFixed(0)} ms`);
  const uzun = r.flatMap((x) => x.nedenler.map((n) => `  ${M.duzey[x.duzey]} · ${x.sahne}: ${n}`));
  if (uzun.length) sat.push('Takılan kareler:', ...uzun);
  return [`Minik Şehir ölçümü ${no} (sürüm ${__SURUM__})`, cihaz, ...sat].join('\n');
}

export interface OlcumActions {
  duzey(l: number): void;
  sahne(s: OlcumSahne): void;
  /** Grafik düzeyi geçişi bitti mi (bitmeden ölçülmez). */
  hazir(): boolean;
  iz(): Record<string, number>;
  /** Kamerayı dairenin bu açısına koy. */
  kamera(s: OlcumSahne, aci: number): void;
  cizim(): { calls: number; triangles: number };
  cihaz(): string;
  don(): void;
}

/** Ölçümün akışı ve ekranı. Döngü her karede `once` ve `sonra` çağırır. */
export class Olcum {
  private el = document.createElement('div');
  private sira = -1;
  private bas = 0;
  private son = 0;
  private kareler: number[] = [];
  private js: number[] = [];
  private gecis = 0;
  private toplam = 0;
  private sonJs = 0;
  private iz: [Record<string, number>, Record<string, number>] = [{}, {}];
  private nedenler: string[] = [];
  private cizim = { calls: 0, triangles: 0 };
  private bozuldu = false;
  private no = 0;
  private sonuc: OlcumSonuc[] = [];
  private gecmis: string[] = [];
  private kilit: { release(): Promise<void> } | null = null;
  private plan = OLCUM.duzeyler.flatMap((duzey) => OLCUM.sahneler.map((sahne) => ({ duzey, sahne })));

  constructor(root: HTMLElement, private a: OlcumActions) {
    this.el.className = 'olcum';
    root.appendChild(this.el);
    this.el.addEventListener('click', (e) => {
      const d = (e.target as HTMLElement).closest<HTMLElement>('[data-olcum]')?.dataset.olcum;
      if (d === 'basla') this.basla(); else if (d === 'don') this.a.don(); else if (d === 'kopyala') void this.kopyala();
    });
    document.addEventListener('visibilitychange', () => { this.bozuldu = true; if (!document.hidden && this.sira >= 0) void this.uyanik(); });
    this.kart(`<p>${M.anlat}</p><p><b>${M.pil}</b></p><div class="olcumdug"><button type="button" data-olcum="basla">${M.basla}</button><button type="button" data-olcum="don" class="ikinci">${M.don}</button></div>`);
  }

  private kart(ic: string): void { this.el.classList.remove('surer'); this.el.innerHTML = `<div class="olcumkart" role="dialog" aria-label="${M.baslik}"><h2>${M.baslik}</h2>${ic}</div>`; }

  /** Dokunulmayan telefon ekranı karartmasın. */
  private async uyanik(): Promise<void> {
    try { this.kilit = await (navigator as unknown as { wakeLock: { request(t: string): Promise<{ release(): Promise<void> }> } }).wakeLock.request('screen'); } catch { this.kilit = null; }
  }

  private basla(): void { void this.uyanik(); this.no++; this.sonuc = []; this.el.classList.add('surer'); this.son = 0; this.kur(0); }

  private kur(k: number): void {
    this.sira = k;
    const p = this.plan[k];
    if (!k || this.plan[k - 1].duzey !== p.duzey) this.a.duzey(p.duzey);
    this.a.sahne(p.sahne);
    // `son` kalır: düzey değişiminin kendi karesi de geçişe sayılsın
    this.bas = 0; this.gecis = 0;
    this.kareler = []; this.js = []; this.toplam = 0; this.nedenler = []; this.bozuldu = false;
    this.el.innerHTML = `<div class="olcumsira">📏 ${k + 1}/${this.plan.length} · ${M.duzey[p.duzey]} · ${p.sahne.ad}</div>`;
  }

  once(now: number): void {
    if (this.sira < 0) return;
    if (this.bozuldu) { if (!document.hidden) { this.kur(this.sira); this.son = 0; } return; } // araya başka uygulama girdi: sahne baştan
    const p = this.plan[this.sira];
    if (!this.a.hazir()) { if (this.son) this.gecis = Math.max(this.gecis, now - this.son); this.son = now; return; }
    if (!this.bas) { this.bas = now; if (this.son) this.gecis = Math.max(this.gecis, now - this.son); this.son = now; this.a.kamera(p.sahne, 0); return; }
    const ara = now - this.son, t = (now - this.bas) / 1000;
    this.son = now;
    // Hazırlıkta başlayıp sonra biten uzun kare (gölgelendirici derlemesi) sahnenin değil geçişindir
    if (t - ara / 1000 <= OLCUM.isin) this.gecis = Math.max(this.gecis, ara); else if (ara > 0) {
      this.kareler.push(ara); this.toplam += ara / 1000;
      if (ara > OLCUM.takilma && this.nedenler.length < 4) this.nedenler.push(`${ara.toFixed(0)} ms (hesap ${Math.max(0, this.sonJs - this.iz[1].cizim).toFixed(0)}, çizim komutları ${this.iz[1].cizim.toFixed(0)}; ${izFarki(...this.iz)})`);
    }
    // Ölçülen süre: uzun geçiş bundan yemez
    if (this.toplam >= OLCUM.olc) { this.bitir(p.duzey, p.sahne.ad); return; }
    this.a.kamera(p.sahne, (t / (OLCUM.isin + OLCUM.olc)) * Math.PI * 2);
  }

  sonra(ms: number): void {
    if (this.sira < 0) return;
    this.sonJs = ms; this.iz = [this.iz[1], this.a.iz()];
    if (this.kareler.length) this.js.push(ms); this.cizim = this.a.cizim();
  }

  private bitir(duzey: number, sahne: string): void {
    this.sonuc.push({ ...kareOzet(this.kareler), duzey, sahne, nedenler: this.nedenler, js: ortanca(this.js), cizim: this.cizim.calls, ucgen: this.cizim.triangles, gecis: this.gecis });
    if (this.sira + 1 < this.plan.length) { this.kur(this.sira + 1); return; }
    this.sira = -1;
    void this.kilit?.release().catch(() => undefined);
    this.gecmis.push(olcumMetni(this.no, this.a.cihaz(), this.sonuc));
    const tablo = this.sonuc.map((x) => `<tr><td>${M.duzey[x.duzey]}</td><td>${x.sahne}</td><td><b>${x.fps.toFixed(0)}</b></td><td>${x.enUzun.toFixed(0)}</td><td>${x.takilma}</td></tr>`).join('');
    this.kart(`<div class="olcumdug"><button type="button" data-olcum="kopyala">${M.kopyala}</button><button type="button" data-olcum="basla" class="ikinci">${M.yeniden}</button><button type="button" data-olcum="don" class="ikinci">${M.don}</button></div><p class="olcumbilgi" role="status"></p>
      <table><thead><tr><th>Grafik</th><th>Görünüm</th><th>Kare/sn</th><th>En uzun (ms)</th><th>Takılma</th></tr></thead><tbody>${tablo}</tbody></table><textarea readonly rows="5" aria-label="Sonuç"></textarea>`);
    this.el.querySelector('textarea')!.value = this.gecmis.join('\n\n');
  }

  private async kopyala(): Promise<void> {
    const t = this.el.querySelector('textarea')!, b = this.el.querySelector('.olcumbilgi')!;
    try { await navigator.clipboard.writeText(t.value); b.textContent = M.kopyalandi; } catch { t.select(); b.textContent = M.elle; }
  }
}
