import { FOTO } from '../data/foto';

export interface Foto {
  id: number;
  /** JPEG veri adresi. */
  veri: string;
  /** Şehrin adı, ayı ve yılı: şehir silinse de fotoğrafın altında durur. */
  ad: string; ay: string; yil: number;
}
export type YeniFoto = Omit<Foto, 'id'>;
export type FotoSonuc = 'tamam' | 'dolu' | 'yerYok';
export type Depo = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

const KEY = 'minik-sehir:foto', YOKLAMA = 'minik-sehir:foto-yer';

/** Saf: tuvalden kesilecek orta parça ve fotoğrafın boyu. */
export function fotoKesim(w: number, h: number): { x: number; y: number; w: number; h: number; en: number; boy: number } {
  const o = Math.min(FOTO.oran[1], Math.max(FOTO.oran[0], w / h));
  const kw = Math.min(w, h * o), kh = Math.min(h, w / o), k = FOTO.uzun / Math.max(kw, kh);
  return { x: (w - kw) / 2, y: (h - kh) / 2, w: kw, h: kh, en: Math.round(kw * k), boy: Math.round(kh * k) };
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
