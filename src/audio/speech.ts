import type { SesAyar } from '../data/ses';
import { dosyaIzi, kayitParcalari, konusmaIzi } from './konusmaKimlik';

/**
 * Kayıtlı konuşmalar: src/ses/konusma/ klasörüne konan dosyalar derlemede pakete girer.
 * Anahtar: metnin izi (bkz. konusmaKimlik.ts, docs/seslendirme/NASIL.md).
 */
const DOSYA_ADI = new Map<string, string>();
const KAYITLAR: Map<string, string> = (() => {
  const files = import.meta.glob('../ses/konusma/*.{mp3,ogg,m4a,wav,webm}', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
  const m = new Map<string, string>();
  for (const [path, url] of Object.entries(files)) {
    const iz = dosyaIzi(path.split('/').pop()!);
    if (iz) { m.set(iz, url); DOSYA_ADI.set(url, path.split('/').pop()!); }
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

/** Çalanın ardından en çok kaç konuşma bekler. */
export const SIRA_EN_COK = 2;
/** Not 141: kesilen haber en çok kaç kez baştan okunur (art arda dokunuşta sonsuz döngü olmasın). */
export const GERI_GEL_EN_COK = 2;

export interface SiraOge {
  clean: string;
  cumle: string;
  kim: 'rehber' | 'haber';
  /** Not 141: haber, komşu, görev: dokunuş keserse dokunuş sesinden sonra baştan okunur. */
  geriGel?: boolean;
  /** Kaç kez kesilip geri geldi. */
  geldi?: number;
}

/**
 * Not 141: çocuk dokununca söylenen kesilir, dokunuşun cümlesi hemen başlar. Kesilen haber/komşu/görev
 * cümlesi (çalan ve sırada bekleyen) kaybolmaz: dokunuş cümlesinden sonra baştan okunur. Dokunuş aynı
 * cümleyi okutuyorsa (balona yeniden dokunma) tekrarlanmaz. Saf: yeni sırayı döndürür.
 */
export function kesinceSira(calan: SiraOge | null, sira: SiraOge[], yeni: SiraOge): SiraOge[] {
  const geri = [calan, ...sira].filter((k): k is SiraOge => !!k && !!k.geriGel && (k.geldi ?? 0) < GERI_GEL_EN_COK && k.clean !== yeni.clean);
  const tek = geri.filter((k, n) => geri.findIndex((x) => x.clean === k.clean) === n);
  return [yeni, ...tek.slice(-SIRA_EN_COK).map((k) => ({ ...k, geldi: (k.geldi ?? 0) + 1 }))];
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

  /** Çalan kayıtlı ses, o konuşmanın kalan parçaları ve sırada bekleyen konuşmalar. */
  private audio: HTMLAudioElement | null = null;
  private parcalar: string[] = [];
  private sira: SiraOge[] = [];
  /** Şu an okunan konuşma (kesilirse geri gelsin diye). */
  private calan: SiraOge | null = null;
  /** Tarayıcı sesi konuşuyor mu (bizim başlattığımız cümle). */
  private synthBusy = false;

  /** Kaydı bulunamayıp tarayıcı sesine düşen son cümleler (seslendirme denetimi). */
  readonly kayitsiz: string[] = [];

  /** SORULAR 173: son çalan sesin kaynağı (hata ayıklama panelinde): kayıt dosyasının adı ya da tarayıcı sesi. */
  kaynak = '';

  /** Şu an bir şey okunuyor mu (müzik kısılsın). */
  get okuyor(): boolean { return this.mesgul; }

  private get mesgul(): boolean {
    return !!this.audio || this.parcalar.length > 0 || this.synthBusy;
  }

  /** Sıradaki konuşmayı başlat: kaydı varsa dosyalar, yoksa tarayıcı sesi. */
  private sonraki(): void {
    const k = this.sira.shift();
    this.calan = k ?? null;
    if (!k) { this.setTalking(false); return; }
    const urls = kayitliSesler(k.clean) ?? (k.cumle !== k.clean ? kayitliSesler(k.cumle) : null);
    if (urls && typeof Audio !== 'undefined') {
      this.parcalar = [...urls];
      this.parca();
      return;
    }
    this.kayitsiz.push(k.clean); if (this.kayitsiz.length > 50) this.kayitsiz.shift();
    if (!this.voice || !this.synth) { this.sonraki(); return; }
    // Konuşma hata verse de oyun akmaya devam etsin (balon, görev, panel)
    try {
      const u = new SpeechSynthesisUtterance(k.clean);
      // Haber sesi: ikinci ses varsa o, yoksa aynı ses biraz daha ince (iki ayrı konuşmacı gibi)
      const v = k.kim === 'haber' && this.voice2 ? this.voice2 : this.voice;
      u.voice = v;
      u.lang = v.lang;
      u.rate = this.ayar.hiz;
      u.pitch = k.kim === 'haber' && !this.voice2 ? 1.3 : 1.05;
      u.volume = Math.min(1, this.ayar.ana * this.ayar.kanal.konusma.ses);
      u.onstart = () => this.setTalking(true);
      const bitti = () => { if (u !== this.utt) return; this.utt = null; this.synthBusy = false; this.sonraki(); };
      u.onend = u.onerror = bitti;
      // Bazı tarayıcılar bitişi bildirmez: sıra takılmasın diye metnin uzunluğuna göre bir üst süre
      setTimeout(bitti, (3 + k.clean.length * 0.1 / Math.max(0.5, this.ayar.hiz)) * 1000);
      this.utt = u;
      this.kaynak = `🤖 tarayıcı sesi: ${k.clean}`;
      this.synthBusy = true;
      this.setTalking(true);
      this.synth.speak(u);
    } catch { this.synthBusy = false; this.sonraki(); }
  }
  private utt: SpeechSynthesisUtterance | null = null;

  /** Konuşmanın sıradaki kayıt parçası; bitince sıradaki konuşma. */
  private parca(): void {
    const url = this.parcalar.shift();
    if (!url) { this.audio = null; this.sonraki(); return; }
    const a = new Audio(url);
    a.volume = Math.min(1, this.ayar.ana * this.ayar.kanal.konusma.ses);
    a.playbackRate = this.ayar.hiz;
    a.onended = a.onerror = () => { if (this.audio === a) this.parca(); };
    this.audio = a;
    this.kaynak = `🎙️ kayıt: ${DOSYA_ADI.get(url) ?? url}`;
    this.setTalking(true);
    a.play().catch(() => { if (this.audio === a) this.parca(); });
  }

  /** Her şeyi sustur: çalan ses, tarayıcı sesi ve sıra. */
  private stopAudio(): void {
    this.sira = [];
    this.calan = null;
    this.parcalar = [];
    if (this.audio) { const a = this.audio; this.audio = null; a.onended = a.onerror = null; a.pause(); }
    if (this.utt) { this.utt = null; this.synthBusy = false; try { this.synth?.cancel(); } catch { /* yok say */ } }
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

  /** Görev Merkezi açıkken şehrin öteki sözleri susar; yalnızca `merkezSay` konuşur. */
  yalniz = false;
  merkezSay(text: string, interrupt = true): void {
    this.yalniz = false;
    this.say(text, interrupt);
    this.yalniz = true;
  }

  /**
   * Metni oku. interrupt: söyleneni kes, hemen bunu söyle (çocuk dokununca).
   * Aynı cümle 4 sn içinde tekrar gelirse okunmaz (balonlar üst üste binmesin).
   */
  say(text: string, interrupt = false, kim: 'rehber' | 'haber' = 'rehber', geriGel = false): void {
    if (!this.enabled || this.yalniz) return;
    const clean = Speech.clean(text).trim();
    if (!/[\p{L}\d]/u.test(clean)) return; // okunacak bir şey yok
    const now = performance.now();
    if (!interrupt && clean === this.last && now - this.lastAt < 4000) return;
    if (!interrupt && this.sira.some((k) => k.clean === clean)) return;
    this.last = clean; this.lastAt = now;
    const oge: SiraOge = { clean, cumle: Speech.cleanCumle(text).trim(), kim, geriGel };
    if (interrupt) {
      // Not 141: kesilen haber dokunuş cümlesinden sonra baştan okunur
      const yeni = kesinceSira(this.mesgul ? this.calan : null, this.sira, oge);
      this.stopAudio();
      this.sira = yeni;
      this.sonraki();
      return;
    }
    // Çocuk dokunmadan gelen konuşma çalanı kesmez, sıraya girer (deprem haberini trafik uyarısı ezmesin).
    // Dokunuşun ek cümleleri (neden oku) geri gelen haberin önüne girer: dokunuşun anlatımı bölünmesin.
    const ilkGeri = oge.geriGel ? -1 : this.sira.findIndex((k) => (k.geldi ?? 0) > 0);
    if (ilkGeri >= 0) this.sira.splice(ilkGeri, 0, oge); else this.sira.push(oge);
    // Sıra kısa tutulur: en eskiler atılır, çocuk geride kalan haberleri dinlemesin.
    while (this.sira.length > SIRA_EN_COK) this.sira.shift();
    if (!this.mesgul) this.sonraki();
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

  /**
   * İki cümle emojiyle ayrılmışsa ("…susadı 🥀 Dokun…") emoji yerine cümle sonu koyup temizle:
   * kaydı cümle cümle bulmak için ikinci deneme (ana temizlik değişmez, eski kayıtların izi bozulmasın).
   */
  static cleanCumle(text: string): string {
    return Speech.clean(text.replace(/(?<=[\p{L}\d])\s*[\p{Extended_Pictographic}\u{FE0F}\u{200D}\u{20E3}\u{1F3FB}-\u{1F3FF}]+\s+(?=\p{Lu})/gu, '. '));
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
