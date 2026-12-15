import type { SesAyar } from '../data/ses';
import { dosyaIzi, kayitParcalari, konusmaIzi } from './konusmaKimlik';

/**
 * Kayıtlı konuşmalar: src/ses/konusma/ klasörüne konan dosyalar derlemede pakete girer.
 * Anahtar: metnin izi (bkz. konusmaKimlik.ts, docs/seslendirme/NASIL.md).
 */
const KAYITLAR: Map<string, string> = (() => {
  const files = import.meta.glob('../ses/konusma/*.{mp3,ogg,m4a,wav,webm}', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
  const m = new Map<string, string>();
  for (const [path, url] of Object.entries(files)) {
    const iz = dosyaIzi(path.split('/').pop()!);
    if (iz) m.set(iz, url);
  }
  return m;
})();

/** Metnin kayıtlı sesleri: bütün metin ya da art arda kayıtlı parçalar sırayla; bir parça bile eksikse null (tarayıcı sesi okur). */
export function kayitliSesler(temiz: string, kayitlar: Map<string, string> = KAYITLAR): string[] | null {
  if (!kayitlar.size) return null;
  const whole = kayitlar.get(konusmaIzi(temiz));
  if (whole) return [whole];
  const parts = kayitParcalari(temiz, (iz) => kayitlar.has(iz));
  return parts ? parts.map((iz) => kayitlar.get(iz)!) : null;
}

/**
 * Seslendirme: tarayıcının kendi Türkçe sesiyle (Web Speech API) mesajları okur.
 * Okumayı bilmeyen çocuklar için. Ses cihaza göre değişir; Türkçe ses yoksa susar ve panel uyarır.
 * Kaydedilmiş ses dosyası varsa (src/ses/konusma/) önce o çalar; yoksa tarayıcı sesi okur.
 */
export class Speech {
  private voice: SpeechSynthesisVoice | null = null;
  private synth: SpeechSynthesis | null = typeof speechSynthesis !== 'undefined' ? speechSynthesis : null;
  private last = '';
  private lastAt = 0;
  private talking = false;
  /** Konuşma başladı / bitti (⏹ Sustur düğmesi için). */
  onSpeaking: (on: boolean) => void = () => {};

  constructor(private ayar: SesAyar) {
    if (!this.synth) return;
    this.pickVoice();
    this.synth.addEventListener?.('voiceschanged', () => this.pickVoice());
  }

  get supported(): boolean {
    return !!this.synth;
  }

  /** Cihazda Türkçe ses var mı (yoksa okumaz). */
  get turkish(): boolean {
    return !!this.voice;
  }

  apply(ayar: SesAyar): void {
    this.ayar = ayar;
    if (!this.enabled) { this.synth?.cancel(); this.stopAudio(); }
  }

  private get enabled(): boolean {
    const k = this.ayar.kanal.konusma;
    return (!!this.synth || KAYITLAR.size > 0) && this.ayar.acik && k.acik && k.ses > 0 && this.ayar.ana > 0;
  }

  /** Çalan kayıtlı ses ve sıradakiler. */
  private audio: HTMLAudioElement | null = null;
  private queue: string[] = [];

  /** Kaydı bulunamayıp tarayıcı sesine düşen son cümleler (seslendirme denetimi). */
  readonly kayitsiz: string[] = [];

  /** Kayıtlı dosyaları sırayla çal (kayıt yoksa false: tarayıcı sesi okur). */
  private playRecorded(clean: string, interrupt: boolean): boolean {
    const urls = kayitliSesler(clean);
    if (!urls || typeof Audio === 'undefined') return false;
    try { this.synth?.cancel(); } catch { /* yok say */ }
    // Yeni konuşma eskisini keser (kayıtlarda kuyruk tutulmaz: çocuk geride kalanı dinlemesin)
    void interrupt;
    this.stopAudio();
    this.queue = [...urls];
    this.next();
    return true;
  }

  private next(): void {
    const url = this.queue.shift();
    if (!url) { this.audio = null; this.setTalking(false); return; }
    const a = new Audio(url);
    a.volume = Math.min(1, this.ayar.ana * this.ayar.kanal.konusma.ses);
    a.playbackRate = this.ayar.hiz;
    a.onended = a.onerror = () => { if (this.audio === a) this.next(); };
    this.audio = a;
    this.setTalking(true);
    a.play().catch(() => { if (this.audio === a) this.next(); });
  }

  private stopAudio(): void {
    this.queue = [];
    if (this.audio) { const a = this.audio; this.audio = null; a.onended = a.onerror = null; a.pause(); }
  }

  private pickVoice(): void {
    const voices = this.synth!.getVoices();
    const tr = voices.filter((v) => v.lang.toLowerCase().replace('_', '-').startsWith('tr'));
    // Yerel (çevrimdışı) ses önce; yoksa çevrimiçi Türkçe ses
    this.voice = tr.find((v) => v.localService) ?? tr[0] ?? null;
    // İkinci Türkçe ses (varsa): haberler ve öğütler onunla okunur, rehber birinciyle (Not 14: karışık ses)
    this.voice2 = tr.find((v) => v !== this.voice) ?? null;
  }

  private voice2: SpeechSynthesisVoice | null = null;

  /** Cihazda kaç farklı Türkçe ses var (1 ise ikinci konuşmacı perdeyle ayrılır). */
  get voiceCount(): number {
    return this.voice ? (this.voice2 ? 2 : 1) : 0;
  }

  /** iOS: konuşma ilk kez bir dokunuşun içinde başlamalı. İlk dokunuşta boş bir cümle söylenir. */
  unlock(): void {
    if (!this.synth) return;
    try {
      const u = new SpeechSynthesisUtterance(' ');
      u.volume = 0;
      this.synth.speak(u);
    } catch { /* ses yok sayılır */ }
  }

  /**
   * Metni oku. interrupt: söyleneni kes, hemen bunu söyle (çocuk dokununca).
   * Aynı cümle 4 sn içinde tekrar gelirse okunmaz (balonlar üst üste binmesin).
   */
  say(text: string, interrupt = false, kim: 'rehber' | 'haber' = 'rehber'): void {
    if (!this.enabled) return;
    const clean = Speech.clean(text).trim();
    if (!/[\p{L}\d]/u.test(clean)) return; // okunacak bir şey yok
    const now = performance.now();
    if (!interrupt && clean === this.last && now - this.lastAt < 4000) return;
    this.last = clean; this.lastAt = now;
    if (this.playRecorded(clean, interrupt)) return;
    // Kaydı olmayan cümle (tarayıcı sesine düşer): denetim için son 50'si (`oyun.speech.kayitsiz`)
    this.kayitsiz.push(clean); if (this.kayitsiz.length > 50) this.kayitsiz.shift();
    if (!this.voice || !this.synth) return;
    this.stopAudio();
    const s = this.synth;
    // Kuyruk uzarsa eskileri at: çocuk geride kalan haberleri dinlemesin
    if (interrupt || s.pending) s.cancel();
    // Konuşma hata verse de oyun akmaya devam etsin (balon, görev, panel)
    try {
      const u = new SpeechSynthesisUtterance(clean);
      // Haber sesi: ikinci ses varsa o, yoksa aynı ses biraz daha ince (iki ayrı konuşmacı gibi)
      const v = kim === 'haber' && this.voice2 ? this.voice2 : this.voice;
      u.voice = v;
      u.lang = v.lang;
      u.rate = this.ayar.hiz;
      u.pitch = kim === 'haber' && !this.voice2 ? 1.3 : 1.05;
      u.volume = Math.min(1, this.ayar.ana * this.ayar.kanal.konusma.ses);
      u.onstart = () => this.setTalking(true);
      u.onend = u.onerror = () => setTimeout(() => this.setTalking(!!(s.speaking || s.pending)), 60);
      s.speak(u);
    } catch { /* ses yok sayılır */ }
  }

  /** Konuşmayı hemen kes (çocuk ⏹ düğmesine dokundu). */
  stop(): void {
    try { this.synth?.cancel(); } catch { /* yok say */ }
    this.stopAudio();
    this.setTalking(false);
  }

  private setTalking(on: boolean): void {
    if (on === this.talking) return;
    this.talking = on;
    this.onSpeaking(on);
  }

  /** Emojileri ve okunmayacak işaretleri temizle; para ve yüzdeyi okunur yap. */
  static clean(text: string): string {
    return text
      .replace(/🪙\s?([\d.,]+)\s*\/\s*kare/g, 'kare başına $1 altın')
      .replace(/🪙\s?([\d.,]+)/g, '$1 altın')
      .replace(/%\s?(\d+)/g, 'yüzde $1')
      .replace(/🔒\s?/g, 'Kilitli. ')
      .replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}\u{20E3}\u{1F3FB}-\u{1F3FF}]/gu, '')
      .replace(/\s*·\s*/g, '. ')
      .replace(/\s+([.,!?])/g, '$1')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }
}
