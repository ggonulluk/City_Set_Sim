import { FOTO } from '../data/foto';

export interface Foto {
  id: number;
  /** JPEG veri adresi. */
  veri: string;
  /** Şehrin adı, ayı ve yılı: şehir silinse de fotoğrafın altında durur. */
  ad: string; ay: string; yil: number;
  /** Çağ geçişi çifti: şehir ve yeni çağ. "önce" resmindeki kam, "sonra" çekilince silinir. */
  uydu?: boolean; cift?: string; hal?: 'once' | 'sonra'; kam?: FotoKamera; saat?: number;
}
export interface FotoKamera { x: number; y: number; z: number; h: number; yaw: number; /** Tam tepeden */ tepe?: boolean }
export type YeniFoto = Omit<Foto, 'id'>;
export type FotoSonuc = 'tamam' | 'dolu' | 'yerYok';
export type Depo = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

const KEY = 'minik-sehir:foto', YOKLAMA = 'minik-sehir:foto-yer';

/** Saf: tuvalden kesilecek orta parça ve fotoğrafın boyu. */
export function fotoKesim(w: number, h: number, kare = false): { x: number; y: number; w: number; h: number; en: number; boy: number } {
  const o = kare ? 1 : Math.min(FOTO.oran[1], Math.max(FOTO.oran[0], w / h));
  const kw = Math.min(w, h * o), kh = Math.min(h, w / o), k = FOTO.uzun / Math.max(kw, kh);
  return { x: (w - kw) / 2, y: (h - kh) / 2, w: kw, h: kh, en: Math.round(kw * k), boy: Math.round(kh * k) };
}

/** Saf: iki fotoğraf tek resimde; boyları eşitlenir, altlarında yazı şeridi kalır. */
export function ciftYerlesim(a: { w: number; h: number }, b: { w: number; h: number }): { en: number; boy: number; h: number; yer: { x: number; w: number }[] } {
  const P = 12, YAZI = 34, h = Math.max(a.h, b.h), aw = Math.round((a.w * h) / a.h), bw = Math.round((b.w * h) / b.h);
  return { en: aw + bw + P * 3, boy: h + P + YAZI, h, yer: [{ x: P, w: aw }, { x: P * 2 + aw, w: bw }] };
}

/** Saf: çağ geçişi fotoğrafının yeri. Oyuncu şehrine bakıyorsa onun yeri, yoksa en kalabalık yer. */
export function ciftYeri(binalar: Iterable<{ i: number; j: number }>, k: FotoKamera): FotoKamera {
  const H = 4, say = new Map<number, number>(), l = [...binalar], r = k.h * 0.45;
  let gorulen = 0;
  for (const b of l) {
    if (Math.hypot(b.i + 0.5 - k.x, b.j + 0.5 - k.z) < r) gorulen++;
    const a = Math.floor(b.i / H) * 1000 + Math.floor(b.j / H); say.set(a, (say.get(a) ?? 0) + 1);
  }
  if (!l.length || (gorulen >= FOTO.bina && k.h >= FOTO.uzaklik[0] && k.h <= FOTO.uzaklik[1])) return k;
  let en = -1, yer = 0;
  for (const a of say.keys()) {
    let t = 0;
    for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) t += say.get(a + x * 1000 + z) ?? 0;
    if (t > en) { en = t; yer = a; }
  }
  return { ...k, x: (Math.floor(yer / 1000) + 0.5) * H, z: ((yer % 1000) + 0.5) * H, h: FOTO.kalabalikUzaklik };
}

/** Saf: uydu fotoğrafı kare kesilir; kare bütün binaları alır ve haritanın dışına taşmaz. w, h: tuvalin boyu. */
export function uyduKamera(binalar: Iterable<{ i: number; j: number; w?: number; d?: number }>, N: number, w: number, h: number): FotoKamera {
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  for (const b of binalar) { x0 = Math.min(x0, b.i); z0 = Math.min(z0, b.j); x1 = Math.max(x1, b.i + (b.w ?? 1)); z1 = Math.max(z1, b.j + (b.d ?? b.w ?? 1)); }
  if (x1 < x0) { x0 = z0 = 0; x1 = z1 = N; }
  const en = Math.min(N, Math.max(12, x1 - x0 + 4, z1 - z0 + 4)), orta = (a: number, b: number) => Math.min(N - en / 2, Math.max(en / 2, (a + b) / 2));
  return { x: orta(x0, x1), y: 1, z: orta(z0, z1), h: (en * h) / Math.min(w, h), yaw: 0, tepe: true };
}

/** Fotoğraf listesi. Yazma başarısızsa eski liste olduğu gibi kalır. */
export class FotoAlbum {
  private l: Foto[];
  constructor(private depo: Depo) {
    try { const v = JSON.parse(depo.getItem(KEY) ?? '[]'); this.l = Array.isArray(v) ? v.filter((f) => typeof f?.veri === 'string' && f.veri.startsWith('data:image/')) : []; } catch { this.l = []; }
  }
  /** En yenisi başta. */
  get liste(): readonly Foto[] { return this.l; }

  /** yerine: albüm doluyken yerini bırakan fotoğraf. */
  ekle(f: YeniFoto, yerine?: number): FotoSonuc {
    const kalan = this.l.filter((x) => x.id !== yerine);
    if (kalan.length >= FOTO.enCok) return 'dolu';
    const yeni = [{ id: Math.max(0, ...this.l.map((x) => x.id)) + 1, ...f }, ...kalan];
    return this.yaz(yeni, true) ? 'tamam' : 'yerYok';
  }
  /** Çift için iki yer var mı ve bu geçiş daha önce çekilmedi mi. */
  ciftOlur(cift: string): boolean { return this.l.length <= FOTO.enCok - 2 && !this.l.some((f) => f.cift === cift); }
  /** "Sonra"sı bekleyen fotoğraf. */
  bekleyen(cift: string): Foto | undefined { return this.l.find((f) => f.cift === cift && f.hal === 'once' && !!f.kam); }
  /** "Sonra"yı koyar. Yer yoksa çekilmez; iki durumda da beklemek biter. */
  ciftBitir(cift: string, f: YeniFoto | null): Foto | null {
    const eski = this.l.map((x) => { if (x.cift !== cift || !x.kam) return x; const { kam: _k, saat: _s, ...o } = x; return o; });
    if (f && eski.length < FOTO.enCok) {
      const yeni: Foto = { id: Math.max(0, ...eski.map((x) => x.id)) + 1, ...f, cift, hal: 'sonra' };
      if (this.yaz([yeni, ...eski], true)) return yeni;
    }
    if (!this.yaz(eski, false)) this.l = eski; // depo kapalıysa bu oturumda yine de durur
    return null;
  }
  /** Çiftin öbür yarısı. */
  esi(f: Foto): Foto | undefined { return f.cift ? this.l.find((x) => x.cift === f.cift && x.id !== f.id) : undefined; }
  sil(id: number): boolean { return this.yaz(this.l.filter((x) => x.id !== id), false); }

  private yaz(yeni: Foto[], payli: boolean): boolean {
    const metin = JSON.stringify(yeni);
    try {
      this.depo.setItem(KEY, metin);
      // Şehir kaydına yer kalıyor mu: geçici bir parça yazılıp silinir
      if (payli) { this.depo.setItem(YOKLAMA, 'x'.repeat(FOTO.pay)); this.depo.removeItem(YOKLAMA); }
      this.l = yeni;
      return true;
    } catch {
      try { this.depo.removeItem(YOKLAMA); this.depo.setItem(KEY, JSON.stringify(this.l)); } catch { /* depo kapalı */ }
      return false;
    }
  }
}
