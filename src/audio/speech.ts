import type { SesAyar } from '../data/ses';

/**
 * Seslendirme: tarayıcının kendi Türkçe sesiyle (Web Speech API) mesajları okur.
 * Okumayı bilmeyen çocuklar için. Ses cihaza göre değişir; Türkçe ses yoksa susar ve panel uyarır.
 * Tek yerden yönetilir: ileride kaydedilmiş ses dosyalarına geçmek için yalnızca bu sınıf değişir.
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
    if (!this.enabled) this.synth?.cancel();
  }

  private get enabled(): boolean {
    const k = this.ayar.kanal.konusma;
    return !!this.synth && this.ayar.acik && k.acik && k.ses > 0 && this.ayar.ana > 0;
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
    if (!this.enabled || !this.voice) return;
    const clean = Speech.clean(text).trim();
    if (!/[\p{L}\d]/u.test(clean)) return; // okunacak bir şey yok
    const now = performance.now();
    if (!interrupt && clean === this.last && now - this.lastAt < 4000) return;
    this.last = clean; this.lastAt = now;
    const s = this.synth!;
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
