// Şehir Günlüğü (Yaşayan şehir C): ayın önemli olayları ve yılın özeti. Saf veri; dünya saatte bir çağırır.
import { GUNLUK } from '../data/gunluk';

export type GunlukSatir = [ikon: string, metin: string];

export interface YilAni { yil: number; nufus: number; rozet: number; gorev: number; hatira: number }

export interface Gunluk {
  /** Kaydı tutulan oyun günü (bir ay) */
  gun: number;
  ay: number;
  nufusBas: number;
  satirlar: GunlukSatir[];
  /** Biten ay: kartın "geçen ay" bölümü */
  gecen: { gun: number; ay: number; nufusBas: number; nufusSon: number; satirlar: GunlukSatir[] } | null;
  /** Yıl başındaki durum (özet için) */
  yil: YilAni;
  /** Biten yılın özeti: Ocak boyunca kartta */
  yilOzeti: (YilAni & { nufusSon: number; rozetYeni: number; gorevYeni: number; hatiraYeni: number }) | null;
}

export function yeniGunluk(gun: number, ay: number, an: YilAni): Gunluk {
  return { gun, ay, nufusBas: an.nufus, satirlar: [], gecen: null, yil: an, yilOzeti: null };
}

export function gunlugeYaz(g: Gunluk, s: GunlukSatir): void {
  // Aynı satır ay içinde bir kez (SORULAR 157): öteki olayları listeden itmesin
  g.satirlar = g.satirlar.filter((x) => x[1] !== s[1]);
  g.satirlar.push(s);
  if (g.satirlar.length > GUNLUK.saklanan) g.satirlar.shift();
}

/** Saatlik: ay değiştiyse biten ay "geçen ay" olur; Ocak gelince (yeni yıl) yılın özeti çıkar. Döner: ay döndü mü. */
export function gunlukSaat(g: Gunluk, gun: number, ay: number, ocak: number, an: YilAni): boolean {
  if (gun === g.gun) return false;
  g.gecen = { gun: g.gun, ay: g.ay, nufusBas: g.nufusBas, nufusSon: an.nufus, satirlar: g.satirlar };
  g.satirlar = [];
  g.gun = gun; g.ay = ay; g.nufusBas = an.nufus;
  if (ay === ocak && an.yil > g.yil.yil) {
    const o = g.yil;
    g.yilOzeti = { ...o, yil: an.yil - 1, nufusSon: an.nufus, rozetYeni: an.rozet - o.rozet, gorevYeni: an.gorev - o.gorev, hatiraYeni: an.hatira - o.hatira };
    g.yil = an;
  } else if (ay !== ocak) g.yilOzeti = null;
  return true;
}

/** Kayıttan: bozuk ya da eksik alan varsa null (yeniden başlar). */
export function gunlukYukle(v: unknown): Gunluk | null {
  if (!v || typeof v !== 'object') return null;
  const g = v as Gunluk;
  if (typeof g.gun !== 'number' || !Array.isArray(g.satirlar) || !g.yil || typeof g.yil.yil !== 'number') return null;
  return { ...g, gecen: g.gecen ?? null, yilOzeti: g.yilOzeti ?? null };
}
