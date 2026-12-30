import { ANMA } from '../data/anma';
import { BANDO, MARS } from '../data/bando';
import { marsAdimi } from './bando';
import { KANALLAR, type Kanal, type SesAyar } from '../data/ses';
import { KORNA, ORTAM, ORTAM_YOK, kornaAyar, kusOtus, ortamKarisim, type Karisim, type Ortam } from './ortam';

/** Kısa ses efektleri. */
/** Çocuk sevinci kayıtları (Freesound 675108, CC0). Göreli yol: GitHub Pages alt klasöründe de çalışır. */
const SEVINC_DOSYALARI = ['ses/cocuk-sevinc-1.mp3', 'ses/cocuk-sevinc-2.mp3'];
/** Not 98: okul bahçesi cıvıltısı (Freesound 738778, döngü) ve teneffüs zili (Freesound 882928), ikisi de CC0. */
const BAHCE_DOSYA = 'ses/cocuk-bahce.mp3';
const ZIL_DOSYA = 'ses/okul-zili.mp3';

export type Efekt = 'tik' | 'yol' | 'bolge' | 'hizmet' | 'yik' | 'olmaz' | 'olay' | 'cozuldu' | 'gorev' | 'kilit' | 'deprem' | 'alkis' | 'sevinc' | 'sayim' | 'roket' | 'anma';

/** Sürekli çalan katmanlar ve ara ara duyulanlar: dinleme sayfası (SORULAR 291) bunları tek tek çalar. */
export type SurekliSes = keyof Karisim | 'siren' | 'muzik' | 'bando';
export type AnlikSes = 'kus' | 'marti' | 'korna' | 'cifteKorna' | 'gok' | 'okulZili' | 'vapur' | 'takirti' | 'trenDuduk';
const SIREN_GUC = 0.045;

/** Her karede verilen şehir durumu. */
export interface SesDurumu {
  /** 10 Kasım (SORULAR 251): müzik ve neşeli sesler o gün susar. */
  anma?: boolean;
  /** Bandonun duyulma payı 0..1 (SORULAR 252): 0 ise çalmaz. */
  bando?: number;
  /** Seslendirme sürüyor: bando kısılır. */
  konusma?: boolean;
  hour: number;
  /** Yılın ayı (Mart = 0): ağustos böceği yalnızca sıcak aylarda. */
  ay?: number;
  /** Yağmur yoğunluğu 0..1 (Not 50). */
  yagmur?: number;
  /** Fırtına gücü 0..1 (SORULAR 262): rüzgâr artar, ara ara uzak gök gürültüsü. */
  firtina?: number;
  cars: number;
  /** Yoldaki görev aracı (itfaiye, ambulans, polis, tamir) sayısı. */
  sirens: number;
  /** 0 uzak .. 1 yakın: şehir sesleri yakınlaşınca artar. */
  yakinlik: number;
  /** 0..1: ekranda görünen yolların ne kadarı tıkalı (korna için; Not 17). */
  sikisiklik?: number;
  /** Kameranın baktığı yer (Not 67): su, doğa, ray, vapur, rüzgâr. */
  ortam?: Ortam;
}

const NOTA = (n: number) => 440 * Math.pow(2, (n - 69) / 12); // MIDI → Hz
// Akorlar (MIDI): C, Am, F, G. Ezgi bu akorların notalarından ve pentatonikten seçilir.
const AKOR = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]];
const PENTA = [0, 2, 4, 7, 9];

/**
 * Bütün sesler kodla üretilir (Web Audio): dosya indirilmez, lisans derdi yok.
 * Tarayıcılar sesi ancak ilk dokunuştan sonra açar: `unlock()` ilk dokunuşta çağrılır.
 * Simülasyonun dışındadır; rastgelelik yine de kendi küçük tohumlu üretecindendir.
 */
export class SoundEngine {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private bus = {} as Record<Kanal, GainNode>;
  private noise!: AudioBuffer;
  private hum!: GainNode;
  private siren!: GainNode;
  /** Ortam katmanları (Not 67): deniz dalgası, rüzgâr, yaprak hışırtısı. */
  private deniz!: GainNode;
  private ruzgar!: GainNode;
  private yagmur!: GainNode;
  private ruzgarSuz!: BiquadFilterNode;
  private yaprak!: GainNode;
  private bocek!: GainNode;
  /** Not 98: çocuk cıvıltısı katmanı (kayıt yüklenince döngüde çalar) ve zil kaydı. */
  private cocuk: GainNode | null = null;
  private zil: AudioBuffer | null = null;
  private sonSaat = -1;
  private nextVapur = 0;
  private nextTren = 0;
  private nextClack = 0;
  private seed = 12345;
  private nextBeat = 0;
  private beat = 0;
  private nextAmbient = 0;
  private ayar: SesAyar;

  constructor(ayar: SesAyar) {
    this.ayar = ayar;
  }

  private rand(): number {
    this.seed = (this.seed * 1664525 + 1013904223) >>> 0;
    return this.seed / 4294967296;
  }

  get ready(): boolean {
    return !!this.ctx && this.ctx.state === 'running';
  }

  /** İlk dokunuşta çağrılır (tarayıcı kuralı). */
  unlock(): void {
    if (this.ctx) { if (this.ctx.state === 'suspended') void this.ctx.resume(); return; }
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    const ctx = (this.ctx = new AC());
    void this.loadSamples();
    void this.loadOrtamKayit();
    const comp = ctx.createDynamicsCompressor();
    comp.connect(ctx.destination);
    this.master = ctx.createGain();
    this.master.connect(comp);
    for (const k of KANALLAR) { this.bus[k] = ctx.createGain(); this.bus[k].connect(this.master); }
    // Müziğe hafif yankı
    const delay = ctx.createDelay(1);
    delay.delayTime.value = 0.36;
    const fb = ctx.createGain();
    fb.gain.value = 0.28;
    const lp = ctx.createBiquadFilter();
    lp.frequency.value = 2200;
    delay.connect(lp).connect(fb).connect(delay);
    lp.connect(this.bus.muzik);
    this.musicIn = ctx.createGain();
    this.musicIn.connect(this.bus.muzik);
    this.musicIn.connect(delay);
    // Gürültü tamponu (pembemsi: ardışık örnekler yumuşatılır)
    this.noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    let last = 0;
    for (let i = 0; i < d.length; i++) { last = last * 0.6 + (this.rand() * 2 - 1) * 0.4; d[i] = last * 1.6; }
    // Sürekli sesler: trafik uğultusu ve siren (düzeyleri update'te değişir)
    const src = ctx.createBufferSource();
    src.buffer = this.noise; src.loop = true;
    const humLp = ctx.createBiquadFilter();
    humLp.frequency.value = 220;
    this.hum = ctx.createGain();
    this.hum.gain.value = 0;
    src.connect(humLp).connect(this.hum).connect(this.bus.sehir);
    src.start();
    // Ortam katmanları: aynı gürültü, farklı süzgeç ve başlangıç noktası (Not 67)
    const yatak = (type: BiquadFilterType, f: number, q: number, at: number) => {
      const n = ctx.createBufferSource();
      n.buffer = this.noise; n.loop = true;
      const fl = ctx.createBiquadFilter();
      fl.type = type; fl.frequency.value = f; fl.Q.value = q;
      const g = ctx.createGain();
      g.gain.value = 0;
      n.connect(fl).connect(g).connect(this.bus.sehir);
      n.start(0, at);
      return [g, fl] as const;
    };
    [this.deniz] = yatak('lowpass', 520, 0.6, 0.4);
    [this.ruzgar, this.ruzgarSuz] = yatak('bandpass', 420, 1.2, 0.9);
    [this.yaprak] = yatak('highpass', 3200, 0.5, 1.3);
    [this.yagmur] = yatak('bandpass', 1500, 0.35, 0.7);
    // Ağustos böceği (SORULAR 184): dar bantlı hışırtı, hızlı titreşimle cırlar. Nota yok, zil gibi duyulmaz.
    const cir = ctx.createGain(), titre = ctx.createOscillator(), derin = ctx.createGain();
    cir.gain.value = 0.55; derin.gain.value = 0.45; titre.frequency.value = 38;
    titre.connect(derin).connect(cir.gain);
    this.bocek = ctx.createGain();
    this.bocek.gain.value = 0;
    cir.connect(this.bocek).connect(this.bus.sehir);
    for (const [f, at] of [[4300, 0.2], [5100, 1.1]]) {
      const n = ctx.createBufferSource(), fl = ctx.createBiquadFilter();
      n.buffer = this.noise; n.loop = true;
      fl.type = 'bandpass'; fl.frequency.value = f; fl.Q.value = 9;
      n.connect(fl).connect(cir);
      n.start(0, at);
    }
    titre.start();
    const so = ctx.createOscillator();
    so.type = 'triangle';
    so.frequency.value = 590;
    const lfo = ctx.createOscillator();
    lfo.type = 'square';
    lfo.frequency.value = 0.8;
    const depth = ctx.createGain();
    depth.gain.value = 70;
    lfo.connect(depth).connect(so.frequency);
    const sLp = ctx.createBiquadFilter();
    sLp.frequency.value = 1400;
    this.siren = ctx.createGain();
    this.siren.gain.value = 0;
    so.connect(sLp).connect(this.siren).connect(this.bus.olay);
    so.start(); lfo.start();
    this.apply(this.ayar);
    this.nextBeat = ctx.currentTime + 0.5;
  }

  private musicIn!: GainNode;

  /** Ayarları uygula (kaydırıcı oynadıkça). */
  apply(ayar: SesAyar): void {
    this.ayar = ayar;
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(ayar.acik ? ayar.ana : 0, t, 0.05);
    for (const k of KANALLAR) {
      const c = ayar.kanal[k];
      this.bus[k].gain.setTargetAtTime(c.acik ? c.ses : 0, t, 0.05);
    }
  }

  private heard(k: Kanal): boolean {
    return !!this.ctx && this.ayar.acik && this.ayar.kanal[k].acik && this.ayar.kanal[k].ses > 0;
  }

  /** Tek nota: zarf ile (vuruşlu, çan ya da müzik kutusu gibi). */
  private tone(out: AudioNode, freq: number, at: number, dur: number, o: { type?: OscillatorType; gain?: number; to?: number; attack?: number } = {}): void {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    osc.type = o.type ?? 'sine';
    osc.frequency.setValueAtTime(freq, at);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, at + dur);
    const g = ctx.createGain();
    const peak = o.gain ?? 0.2, a = o.attack ?? 0.008;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(peak, at + a);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    osc.connect(g).connect(out);
    osc.start(at);
    osc.stop(at + dur + 0.05);
    this.kaydet(osc);
  }

  /** Süzgeçten geçmiş gürültü patlaması (fırça, yıkım, gümbürtü). */
  private burst(out: AudioNode, at: number, dur: number, o: { freq: number; type?: BiquadFilterType; q?: number; gain?: number; attack?: number }): void {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const f = ctx.createBiquadFilter();
    f.type = o.type ?? 'bandpass';
    f.frequency.value = o.freq;
    f.Q.value = o.q ?? 1;
    const g = ctx.createGain();
    const a = o.attack ?? 0.01;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(o.gain ?? 0.3, at + a);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    src.connect(f).connect(g).connect(out);
    src.start(at, this.rand() * 1.5);
    src.stop(at + dur + 0.05);
    this.kaydet(src);
  }

  /** Kayıtlı sesler (CC0, public/ses/KAYNAKLAR.md). Yüklenemezse kodla üretilen ses çalar. */
  private samples: AudioBuffer[] = [];

  private async loadSamples(): Promise<void> {
    const ctx = this.ctx!;
    for (const f of SEVINC_DOSYALARI) {
      try {
        const res = await fetch(f);
        if (!res.ok) continue;
        const buf = await res.arrayBuffer();
        // Eski Safari geri çağrılı decodeAudioData ister
        this.samples.push(await new Promise<AudioBuffer>((ok, no) => ctx.decodeAudioData(buf, ok, no)));
      } catch { /* kayıt yoksa kodla üretilen ses */ }
    }
  }

  /** Not 98: bahçe döngüsü ve zil; yüklenemezse bu katmanlar sessiz kalır. */
  private async loadOrtamKayit(): Promise<void> {
    const ctx = this.ctx!;
    const yukle = async (f: string) => {
      try {
        const res = await fetch(f);
        if (!res.ok) return null;
        const buf = await res.arrayBuffer();
        return await new Promise<AudioBuffer>((ok, no) => ctx.decodeAudioData(buf, ok, no));
      } catch { return null; }
    };
    const bahce = await yukle(BAHCE_DOSYA);
    if (bahce) {
      const src = ctx.createBufferSource();
      src.buffer = bahce; src.loop = true;
      const g = ctx.createGain();
      g.gain.value = 0;
      src.connect(g).connect(this.bus.sehir);
      src.start(0, this.rand() * bahce.duration);
      this.cocuk = g;
    }
    this.zil = await yukle(ZIL_DOSYA);
  }

  /** Kayıttan bir "yaşasın" (her seferinde biraz farklı perde). Kayıt yoksa false. */
  private sample(out: AudioNode, t: number): boolean {
    if (!this.samples.length) return false;
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.samples[Math.floor(this.rand() * this.samples.length)];
    src.playbackRate.value = 0.96 + this.rand() * 0.12;
    const g = ctx.createGain();
    g.gain.value = 0.55;
    src.connect(g).connect(out);
    src.start(t);
    this.kaydet(src);
    return true;
  }

  /**
   * Kalabalık alkışı: yüzlerce kısa, süzgeçli gürültü patlaması (her biri bir el çırpışı), önce artar sonra söner.
   * Kayıt dosyası yok: her seferinde biraz farklı duyulur.
   */
  private applause(out: AudioNode, t: number, dur = 2.4, people = 14): void {
    for (let p = 0; p < people; p++) {
      const rate = 3.5 + this.rand() * 2.5; // kişi başına saniyede çırpış
      const tone = 900 + this.rand() * 1800;
      for (let c = this.rand() * 0.25; c < dur; c += 1 / rate * (0.85 + this.rand() * 0.3)) {
        const env = Math.min(1, c / 0.35) * Math.max(0, 1 - Math.max(0, c - dur * 0.55) / (dur * 0.45));
        if (env <= 0.02) continue;
        this.burst(out, t + c, 0.045 + this.rand() * 0.03, { freq: tone * (0.9 + this.rand() * 0.2), q: 1.4, gain: 0.05 * env, attack: 0.003 });
      }
    }
  }

  /**
   * Çocukların "yaşasın!" sevinci: birkaç ince ses, yükselen ezgiyle "yaa-yy".
   * Testere dişi dalga iki ünlü süzgecinden geçer (a → i), hafif titreşimle.
   */
  private cheer(out: AudioNode, t: number): void {
    const ctx = this.ctx!;
    for (let v = 0; v < 4; v++) {
      const at = t + v * 0.05 + this.rand() * 0.05;
      const f0 = 420 + this.rand() * 160, len = 0.55 + this.rand() * 0.2;
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f0, at);
      osc.frequency.linearRampToValueAtTime(f0 * 1.45, at + len * 0.35);
      osc.frequency.linearRampToValueAtTime(f0 * 1.15, at + len);
      const vib = ctx.createOscillator(), vg = ctx.createGain();
      vib.frequency.value = 6 + this.rand() * 2; vg.gain.value = f0 * 0.03;
      vib.connect(vg).connect(osc.frequency);
      const f1 = ctx.createBiquadFilter(), f2 = ctx.createBiquadFilter();
      f1.type = f2.type = 'bandpass'; f1.Q.value = 5; f2.Q.value = 7;
      f1.frequency.setValueAtTime(1000, at); f1.frequency.linearRampToValueAtTime(450, at + len);
      f2.frequency.setValueAtTime(1500, at); f2.frequency.linearRampToValueAtTime(2700, at + len);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(0.13, at + 0.06);
      g.gain.setValueAtTime(0.13, at + len * 0.6);
      g.gain.exponentialRampToValueAtTime(0.0001, at + len);
      osc.connect(f1).connect(g);
      osc.connect(f2).connect(g);
      g.connect(out);
      osc.start(at); vib.start(at);
      osc.stop(at + len + 0.05); vib.stop(at + len + 0.05);
    }
  }

  private anma = false;

  /** 10 Kasım sireni: tek tonlu, yumuşak; yavaşça yükselir, durur, yavaşça iner (görev araçlarının iki tonlu sesinden ayrılır). */
  private anmaSireni(out: AudioNode, t: number, sure: number): void {
    const ctx = this.ctx!, g = ctx.createGain(), lp = ctx.createBiquadFilter();
    lp.frequency.value = 1100;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.1, t + 2);
    g.gain.setValueAtTime(0.1, t + sure - 3);
    g.gain.linearRampToValueAtTime(0, t + sure);
    lp.connect(g).connect(out);
    for (const kat of [1, 1.006]) {
      const o = ctx.createOscillator();
      o.type = 'triangle';
      o.frequency.setValueAtTime(190 * kat, t);
      o.frequency.linearRampToValueAtTime(410 * kat, t + 2.4);
      o.frequency.setValueAtTime(410 * kat, t + sure - 3);
      o.frequency.linearRampToValueAtTime(210 * kat, t + sure);
      o.connect(lp);
      o.start(t); o.stop(t + sure + 0.05);
      this.kaydet(o);
    }
  }

  play(e: Efekt): void {
    if (this.anma && (e === 'alkis' || e === 'sevinc')) return;
    const kanal: Kanal = e === 'tik' || e === 'yol' || e === 'bolge' || e === 'hizmet' || e === 'yik' || e === 'olmaz' ? 'arayuz' : 'olay';
    if (!this.heard(kanal)) return;
    const out = this.bus[kanal], t = this.ctx!.currentTime + 0.01;
    const arp = (notes: number[], step: number, dur: number, gain = 0.18, type: OscillatorType = 'sine') =>
      notes.forEach((n, k) => { this.tone(out, NOTA(n), t + k * step, dur, { gain, type }); this.tone(out, NOTA(n + 12), t + k * step, dur * 0.6, { gain: gain * 0.25 }); });
    switch (e) {
      case 'tik': this.tone(out, 1250, t, 0.05, { to: 900, gain: 0.12 }); break;
      case 'yol': this.burst(out, t, 0.14, { freq: 450, type: 'lowpass', gain: 0.35 }); this.tone(out, 150, t, 0.16, { to: 70, gain: 0.3 }); break;
      case 'bolge': this.burst(out, t, 0.22, { freq: 2200, q: 0.8, gain: 0.16, attack: 0.06 }); break;
      case 'hizmet': arp([72, 79], 0.08, 0.35, 0.16); break;
      case 'yik':
        for (let k = 0; k < 3; k++) this.burst(out, t + k * 0.07, 0.16, { freq: 500 + this.rand() * 600, gain: 0.3 });
        this.tone(out, 110, t, 0.25, { to: 55, gain: 0.25 });
        break;
      case 'olmaz': this.tone(out, NOTA(64), t, 0.16, { type: 'triangle', gain: 0.14 }); this.tone(out, NOTA(60), t + 0.14, 0.24, { type: 'triangle', gain: 0.14 }); break;
      case 'olay': arp([79, 76], 0.28, 0.6, 0.15); break;
      case 'cozuldu': arp([72, 76, 79], 0.09, 0.5, 0.15); break;
      case 'gorev': arp([72, 76, 79, 84], 0.11, 0.7, 0.17); arp([88, 91], 0.07, 0.4, 0.06); break;
      case 'kilit': arp([67, 71, 74, 79], 0.08, 0.6, 0.15, 'triangle'); break;
      case 'sayim': this.tone(out, NOTA(76), t, 0.16, { type: 'triangle', gain: 0.16 }); break;
      case 'anma': this.anmaSireni(out, t, ANMA.sure); break;
      // Alçaktan gelen gürleme; roket uzaklaşırken söner
      case 'roket': this.burst(out, t, 9, { freq: 130, type: 'lowpass', gain: 0.6, attack: 1.6 }); this.burst(out, t + 1.4, 5.5, { freq: 700, type: 'lowpass', gain: 0.14, attack: 0.8 }); break;
      case 'deprem': this.burst(out, t, 2.6, { freq: 90, type: 'lowpass', gain: 0.7, attack: 0.4 }); break;
      case 'alkis': this.applause(out, t); break;
      case 'sevinc': if (!this.sample(out, t)) this.cheer(out, t); arp([84, 88, 91, 96], 0.07, 0.35, 0.08, 'triangle'); this.applause(out, t + 0.3, 1.2, 5); break;
    }
  }

  private bandoIn: GainNode | null = null;
  private bandoN = 0;
  private bandoBas = -1;
  /** Çalan marşın kaçıncı vuruşu (kesirli); duyulmuyorsa null. Çalgıcılar buna uyar. */
  get bandoVurus(): number | null {
    return this.bandoBas < 0 ? null : Math.max(0, (this.ctx!.currentTime - this.bandoBas) / (MARS.adim * 2));
  }
  /** Marş (SORULAR 252): adım adım zamanlanır. Çalarken true: arka plan müziği susar, iki ezgi üst üste binmez. */
  private bandoCal(s: SesDurumu, now: number): boolean {
    const guc = this.heard('bando') ? s.bando ?? 0 : 0;
    if (guc < 0.01) {
      this.bandoIn?.gain.setTargetAtTime(0, now, 0.25);
      this.bandoBas = -1;
      return false;
    }
    if (!this.bandoIn) { this.bandoIn = this.ctx!.createGain(); this.bandoIn.gain.value = 0; this.bandoIn.connect(this.bus.bando); }
    this.bandoIn.gain.setTargetAtTime(guc * (s.konusma ? BANDO.kisik : 1), now, 0.25);
    if (this.bandoBas < 0) { this.bandoBas = now + 0.1; this.bandoN = 0; }
    // Sekme arkada kaldıysa kaçan adımlar toplu çalınmaz
    if (this.bandoBas + this.bandoN * MARS.adim < now - 0.3) this.bandoN = Math.ceil((now - this.bandoBas) / MARS.adim);
    for (; this.bandoBas + this.bandoN * MARS.adim < now + 0.25; this.bandoN++) marsAdimi(this.ctx!, this.bandoIn, this.noise, this.bandoN, Math.max(now + 0.005, this.bandoBas + this.bandoN * MARS.adim));
    return true;
  }

  /** Her karede: sürekli sesler ve zamanlanmış müzik, kuş, böcek. */
  private nextHorn = 0;
  private nextGok = 0;

  update(s: SesDurumu): void {
    const ctx = this.ctx;
    this.anma = !!s.anma;
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const night = s.hour < 6 || s.hour >= 20.5;
    // Sürekli katmanlar: trafik, deniz, rüzgâr, yaprak; en baskın üçü tam duyulur (Not 67)
    const o = s.ortam ?? ORTAM_YOK;
    const k = ortamKarisim(o, { cars: s.cars, yakinlik: s.yakinlik, night, ay: s.ay, yagmur: s.yagmur, firtina: s.firtina });
    this.katmanlar(k, now);
    this.okulZili(o, s.hour, now);
    // Siren: görev aracı yoldayken yumuşak iki tonlu
    this.siren.gain.setTargetAtTime(s.sirens > 0 ? SIREN_GUC : 0, now, 0.3);

    // Kuşlar ve martılar (gündüz)
    if (this.heard('sehir') && now >= this.nextAmbient) {
      const out = this.bus.sehir, near = 0.4 + 0.6 * s.yakinlik;
      if (night || (s.yagmur ?? 0) > 0.5 || (s.firtina ?? 0) > 0.3) { // yağmurda kuşlar saklanır
        this.nextAmbient = now + 1; // gece kuş yok; böcek sürekli katmanda (this.bocek)
      } else if (o.su > 0.35 && this.rand() < o.su * 0.6) {
        // Deniz kıyısında kuş yerine martı
        this.gull(out, now, near);
        this.nextAmbient = now + 3 + this.rand() * 6;
      } else {
        this.kus(out, now, near);
        // Yeşil çoksa kuşlar daha sık
        this.nextAmbient = now + (4 + this.rand() * 7) / (0.6 + o.doga);
      }
    }
    // Uzaktan, yumuşak gök gürültüsü: birden patlamaz, konuşurken ve kar fırtınasında yok
    if (this.heard('sehir') && (s.firtina ?? 0) > 0.6 && (s.yagmur ?? 0) > 0.5 && !s.konusma && !this.anma && now >= this.nextGok) {
      if (this.nextGok > 0) this.gok(now);
      this.nextGok = now + 14 + this.rand() * 16;
    }
    if (this.heard('sehir')) this.uzakSesler(o, now, s.yakinlik);

    // Korna: sıkışık yere yakından bakınca ara ara (bazen iki kez üst üste)
    const korna = kornaAyar(s.sikisiklik ?? 0, s.yakinlik, night);
    if (this.heard('sehir') && korna && now >= this.nextHorn) {
      this.korna(now, korna.guc, this.rand() < 0.35 ? 2 : 1);
      this.nextHorn = now + (1.2 + this.rand() * 4) * korna.ara;
    }

    // Müzik: akor dizisi C-Am-F-G, her akor 8 vuruş; gece yavaş, seyrek ve pes
    if (this.bandoCal(s, now) || !this.heard('muzik') || this.anma) { this.nextBeat = now + 0.2; return; }
    this.muzik(now, night);
  }

  private muzik(now: number, night: boolean): void {
    const step = night ? 0.62 : 0.42;
    while (this.nextBeat < now + 0.25) {
      const at = Math.max(this.nextBeat, now + 0.01);
      const chord = AKOR[Math.floor(this.beat / 8) % 4];
      const oct = night ? -12 : 0;
      if (this.beat % 8 === 0) this.tone(this.musicIn, NOTA(chord[0] - 12 + oct), at, step * 7, { gain: 0.09, type: 'triangle', attack: 0.05 });
      if (this.beat % 4 === 2) chord.forEach((n) => this.tone(this.musicIn, NOTA(n + oct), at, step * 3, { gain: 0.025, attack: 0.04 }));
      if (this.rand() < (night ? 0.3 : 0.55)) {
        const useChord = this.rand() < 0.6;
        const n = useChord ? chord[Math.floor(this.rand() * 3)] + 12 : 72 + PENTA[Math.floor(this.rand() * 5)];
        this.tone(this.musicIn, NOTA(n + oct), at, step * 2.2, { gain: 0.07 });
      }
      this.beat++;
      this.nextBeat += step;
    }
  }

  /** Not 98: okul yakınındayken teneffüs saatine gelince zil bir kez çalar (saat atlarsa çalmaz). */
  private okulZili(o: Ortam, saat: number, now: number): void {
    const once = this.sonSaat;
    this.sonSaat = saat;
    if (!this.zil || !this.heard('sehir') || o.okul < 0.15 || once < 0 || saat < once || saat - once > 0.5) return;
    if (!ORTAM.cocuk.zil.some((z) => once < z && saat >= z)) return;
    this.zilCal(now, o.okul);
  }

  private zilCal(now: number, pay: number): void {
    const ctx = this.ctx!, src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = this.zil;
    g.gain.value = ORTAM.cocuk.zilTavan * pay;
    src.connect(g).connect(this.bus.sehir);
    src.start(now);
    this.kaydet(src);
  }

  private kus(out: AudioNode, t: number, near: number): void {
    for (const n of kusOtus(() => this.rand())) this.tone(out, n.f, t + n.t, n.sure, { to: n.son, gain: 0.03 * near * n.guc, attack: n.sure * 0.35 });
  }

  private gok(t: number): void { this.burst(this.bus.sehir, t, 4.5, { freq: 95 + this.rand() * 40, type: 'lowpass', gain: 0.22, attack: 0.9 }); }

  private korna(t: number, gain: number, kez: number): void {
    const out = this.bus.sehir, f = 330 + this.rand() * 160;
    for (let k = 0; k < kez; k++) {
      this.tone(out, f, t + k * 0.22, 0.16 + this.rand() * 0.12, { type: 'square', gain: gain * 0.5 });
      this.tone(out, f * 1.26, t + k * 0.22, 0.16, { type: 'square', gain: gain * 0.35 });
    }
  }

  /** Kalın, uzun iki ses. */
  private vapurDuduk(t: number, pay: number): void {
    for (const f of [123, 185]) this.tone(this.bus.sehir, f, t, 1.6, { type: 'sawtooth', gain: 0.06 * pay * 0.45, attack: 0.15 });
  }

  private takirti(t: number, pay: number): void {
    const g = 0.05 * pay;
    this.burst(this.bus.sehir, t, 0.05, { freq: 900, type: 'bandpass', q: 3, gain: g });
    this.burst(this.bus.sehir, t + 0.11, 0.05, { freq: 760, type: 'bandpass', q: 3, gain: g * 0.8 });
  }

  private trenDuduk(t: number, pay: number): void { this.tone(this.bus.sehir, 660, t, 0.9, { type: 'square', gain: 0.02 * pay, attack: 0.05, to: 640 }); }

  // --- Dinleme sayfası (SORULAR 291): oyundaki sesler tek tek, yakından duyulduğu düzeyde. Oyun bunları çağırmaz. ---
  private calanlar: Set<AudioScheduledSourceNode> | null = null;
  private olcer: AnalyserNode | null = null;
  private kaydet(n: AudioScheduledSourceNode): void {
    const c = this.calanlar;
    if (c) { c.add(n); n.addEventListener('ended', () => c.delete(n)); }
  }
  /** Çalan her şeyi keser ve sonraki çalınanları izlemeye başlar. */
  kes(): void {
    for (const n of this.calanlar ?? []) try { n.stop(); } catch { /* bitmişti */ }
    this.calanlar = new Set();
    this.surekli(null);
  }
  /** Ara ara duyulan bir sesi bir kez çalar. */
  anlik(id: AnlikSes): void {
    if (!this.ready) return;
    const t = this.ctx!.currentTime + 0.01, sehir = this.bus.sehir;
    if (id === 'kus') this.kus(sehir, t, 1);
    else if (id === 'marti') this.gull(sehir, t, 1);
    else if (id === 'korna' || id === 'cifteKorna') this.korna(t, KORNA.enAz + KORNA.ek, id === 'korna' ? 1 : 2);
    else if (id === 'gok') this.gok(t);
    else if (id === 'okulZili') { if (this.zil) this.zilCal(t, 1); }
    else if (id === 'vapur') this.vapurDuduk(t, 1);
    else if (id === 'takirti') this.takirti(t, 1);
    else this.trenDuduk(t, 1);
  }
  /** Sürekli bir sesi tek başına duyurur; her karede çağrılır. null: hepsi susar. */
  surekli(id: SurekliSes | null): void {
    if (!this.ready) return;
    const now = this.ctx!.currentTime, k: Karisim = { hum: 0, deniz: 0, ruzgar: 0, yaprak: 0, cocuk: 0, bocek: 0, yagmur: 0 };
    if (id && id in k) k[id as keyof Karisim] = ORTAM.tavan[id as keyof Karisim];
    this.katmanlar(k, now);
    this.siren.gain.setTargetAtTime(id === 'siren' ? SIREN_GUC : 0, now, 0.3);
    this.bandoCal({ bando: id === 'bando' ? 1 : 0 } as SesDurumu, now);
    if (id === 'muzik') this.muzik(now, false); else this.nextBeat = now + 0.1;
  }
  /** Çıkan sesin o anki tepe düzeyi 0..1 (gösterge çubuğu). */
  duzey(): number {
    if (!this.ready) return 0;
    if (!this.olcer) { this.olcer = this.ctx!.createAnalyser(); this.olcer.fftSize = 2048; this.master.connect(this.olcer); }
    const d = new Uint8Array(this.olcer.fftSize);
    this.olcer.getByteTimeDomainData(d);
    let m = 0;
    for (const v of d) m = Math.max(m, Math.abs(v - 128) / 128);
    return m;
  }

  private katmanlar(k: Karisim, now: number): void {
    this.hum.gain.setTargetAtTime(k.hum, now, 0.4);
    // Dalga: yavaş kabarıp çekilir; rüzgâr: perdesi ve gücü dalgalanır. Geçişler birkaç saniyede.
    const dalga = 0.55 + 0.45 * Math.sin(now * 0.55) * Math.sin(now * 0.21 + 1);
    this.deniz.gain.setTargetAtTime(k.deniz * dalga, now, 0.8);
    const esinti = 0.6 + 0.4 * Math.sin(now * 0.31) * Math.sin(now * 0.13 + 2);
    this.ruzgar.gain.setTargetAtTime(k.ruzgar * esinti, now, 1.2);
    this.ruzgarSuz.frequency.setTargetAtTime(320 + 260 * esinti, now, 1.5);
    this.yaprak.gain.setTargetAtTime(k.yaprak * (0.5 + 0.5 * esinti), now, 1);
    this.yagmur.gain.setTargetAtTime(k.yagmur * (0.88 + 0.12 * esinti), now, 1.2);
    this.cocuk?.gain.setTargetAtTime(k.cocuk, now, 1.2);
    // Cırlama kabarır, durulur; düzenli aralık yok
    const cirla = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(now * 0.9 + 2 * Math.sin(now * 0.23)), 1.5);
    this.bocek.gain.setTargetAtTime(k.bocek * cirla, now, 0.5);
  }

  /** Martı: iki üç kez inen tiz çığlık. */
  private gull(out: AudioNode, t: number, near: number): void {
    const n = 2 + Math.floor(this.rand() * 2), f = 1500 + this.rand() * 300;
    for (let k = 0; k < n; k++) this.tone(out, f, t + k * 0.28, 0.22, { type: 'sawtooth', to: f * 0.62, gain: 0.018 * near, attack: 0.02 });
  }

  /** Ara sıra duyulanlar (Not 67): vapur düdüğü, tren takırtısı ve düdüğü. */
  private uzakSesler(o: Ortam, now: number, yak: number): void {
    if (o.vapur > 0.05 && now >= this.nextVapur) {
      if (this.nextVapur > 0) {
        this.vapurDuduk(now, o.vapur * (0.5 + 0.5 * yak));
      }
      this.nextVapur = now + 25 + this.rand() * 35;
    }
    if (o.ray > 0.05) {
      // Takırtı: ray eklerinden çift tık
      if (now >= this.nextClack) {
        this.takirti(now, o.ray * (0.4 + 0.6 * yak));
        this.nextClack = now + 0.55 + this.rand() * 0.1;
      }
      if (now >= this.nextTren) {
        if (this.nextTren > 0 && o.ray > 0.3) this.trenDuduk(now, o.ray);
        this.nextTren = now + 18 + this.rand() * 20;
      }
    }
  }

  /** Sekme gizlenince sus, dönünce devam. */
  pause(hidden: boolean): void {
    if (!this.ctx) return;
    if (hidden) void this.ctx.suspend(); else void this.ctx.resume();
  }
}
