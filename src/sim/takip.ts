// Takip modu (Yaşayan şehir D): saf yardımcılar. Three.js yok; konum hesabı traffic.ts'nin pose işlevleriyle.
import { ARACLAR, AracTuru } from '../data/araclar';
import { TAKIP, TAKIP_METIN, type TakipAmac, type TakipAnlatim } from '../data/takip';
import { aracOfset, pose, walkerPose, type Car, type Pose, type WalkMap, type Walker } from './traffic';

export type TakipTur = 'arac' | 'yaya';

export interface Takip {
  tur: TakipTur;
  id: number;
  /** Varış anı (gerçek saniye); null = hâlâ yolda */
  vardi: number | null;
  /** Bütün günü izleniyor (SORULAR 231). */
  gun?: boolean;
}

export interface TakipKart {
  ikon: string;
  ad: string;
  metin: string;
  /** 0..1 yolculuk ilerlemesi */
  ilerleme: number;
  zincir?: { adimlar: string[]; simdi: number };
  bitti: boolean;
  /** Yalnızca ekranda duran ek satır (durakta bekleyen ve binen sayısı); varsa ilerleme çubuğu yerine çizilir. */
  ek?: string;
  /** Ek satır (çubuk da durur) ve ☀️ Gününü izle düğmesi (SORULAR 231). */
  not?: string;
  gunDugme?: boolean;
  /** Zincir günün durakları (telefonda da görünür). */
  gunlu?: boolean;
}

/** Amacı bilinmeyen araçlar için türünden tahmin. */
export function amacOf(kind: AracTuru, amac?: TakipAmac): TakipAmac {
  if (amac) return amac;
  switch (kind) {
    case AracTuru.Itfaiye: case AracTuru.Ambulans: case AracTuru.Polis: case AracTuru.Tamir: return 'gorev';
    case AracTuru.Servis: return 'servisSabah';
    case AracTuru.Isci: return 'isciGelir';
    case AracTuru.Belediye: return 'belediye';
    case AracTuru.Cop: return 'cop';
    case AracTuru.Posta: return 'posta';
    case AracTuru.Kargo: return 'kargo';
    case AracTuru.Mikser: return 'mikser';
    case AracTuru.Otobus: return 'sehirlerarasi';
    case AracTuru.Kamyonet: case AracTuru.Kamyon: case AracTuru.Tir: return 'urun';
    default: return 'ise';
  }
}

/** Kartta gösterilecek anlatım. Varınca zincir bir adım ilerler. */
export function takipKart(tur: TakipTur, kind: AracTuru | null, amac: TakipAmac | undefined, ilerleme: number, bitti: boolean): TakipKart {
  const a: TakipAmac = tur === 'yaya' ? amac ?? 'yayaZiyaret' : amacOf(kind ?? AracTuru.Otomobil, amac);
  const t: TakipAnlatim = TAKIP[a];
  const z = t.zincir ? { adimlar: t.zincir.adimlar, simdi: Math.min(t.zincir.adimlar.length - 1, t.zincir.simdi + (bitti ? 1 : 0)) } : undefined;
  return {
    ikon: t.ikon,
    ad: tur === 'yaya' ? (a === 'yayaOkul' || a === 'yayaOkulEv' ? TAKIP_METIN.cocuk : a === 'yayaMac' || a === 'yayaSeyir' || a === 'yayaMacSevinc' || a === 'yayaMacEv' ? TAKIP_METIN.taraftar : TAKIP_METIN.yaya) : ARACLAR[kind ?? AracTuru.Otomobil].ad,
    metin: bitti ? t.vardi : t.yolda,
    ilerleme: bitti ? 1 : Math.max(0, Math.min(1, ilerleme)),
    zincir: z,
    bitti,
  };
}

/** Rotadaki ilerleme: k. karede t kadar yol almış (0..1). */
export function ilerlemeOf(adet: number, k: number, t: number): number {
  return adet <= 1 ? 1 : Math.max(0, Math.min(1, (k + t) / adet));
}

/** Aracın zemindeki konumu (görüntüyle aynı hesap, yumuşatmasız). */
export function aracKonum(size: number, roads: ArrayLike<number>, c: Car, out: Pose, tekYon?: ArrayLike<number>, gobek = false): Pose {
  const tile = c.path[c.k];
  return pose(size, c.path[c.k - 1] ?? -1, tile, c.path[c.k + 1] ?? -1, Math.min(0.999, c.t), aracOfset(roads[tile], !!tekYon?.[tile], c), out, gobek);
}

export function yayaKonum(m: WalkMap, p: Walker, out: Pose): Pose {
  return walkerPose(m, p, 0, out);
}

/** Ekrandaki adaylar içinde dokunuşa en yakını (mesafe oranla düzeltilmiş, sınır içinde). */
export function enYakinAday<T>(adaylar: { x: number; y: number; v: T }[], nx: number, ny: number, oran: number, sinir: number): T | null {
  let best = sinir, sec: T | null = null;
  for (const a of adaylar) {
    const d = Math.hypot((a.x - nx) * oran, a.y - ny);
    if (d < best) { best = d; sec = a.v; }
  }
  return sec;
}
