/**
 * Aylık bütçe raporu (Not 142), saf: açık ayın defteri, ay kapanışı, özet.
 * Kayıtta yer tutmasın diye kapanan ayın tutarları tam sayıya yuvarlanır ve sıfırlar atılır.
 */
import { KALEMLER, RAPOR, type KalemId } from '../data/butceRapor';

export interface AyRapor {
  /** AYLAR sırası (0 Mart .. 11 Şubat). */
  ay: number;
  /** Kalem tutarları (gider de artı sayı). */
  k: Partial<Record<KalemId, number>>;
}

export interface ButceDefteri {
  acik: AyRapor;
  gecmis: AyRapor[];
  /** Kapanmış ama oyuncunun henüz bakmadığı rapor var (📊 noktası; kayda yazılmaz). */
  yeni?: boolean;
}

export const yeniDefter = (ay: number): ButceDefteri => ({ acik: { ay, k: {} }, gecmis: [] });

export function defterYaz(d: ButceDefteri, kalem: KalemId, miktar: number): void {
  if (!miktar) return;
  d.acik.k[kalem] = Math.max(0, (d.acik.k[kalem] ?? 0) + miktar);
}

/** Ay döndü: açık ay geçmişe (en çok RAPOR.ay), yeni ay açılır. Boş ay saklanmaz. */
export function ayKapat(d: ButceDefteri, yeniAy: number): void {
  const k: AyRapor['k'] = {};
  for (const [id, v] of Object.entries(d.acik.k) as [KalemId, number][]) { const r = Math.round(v); if (r) k[id] = r; }
  if (Object.keys(k).length) {
    d.gecmis.push({ ay: d.acik.ay, k });
    if (d.gecmis.length > RAPOR.ay) d.gecmis.splice(0, d.gecmis.length - RAPOR.ay);
    d.yeni = true;
  }
  d.acik = { ay: yeniAy, k: {} };
}

export interface RaporOzet {
  ay: number;
  gelir: number;
  gider: number;
  net: number;
  /** Tutara göre büyükten küçüğe kalemler. */
  kalemler: { id: KalemId; tutar: number; gider: boolean }[];
  enGelir: KalemId | null;
  enGider: KalemId | null;
}

export function raporOzet(r: AyRapor): RaporOzet {
  let gelir = 0, gider = 0;
  const kalemler: RaporOzet['kalemler'] = [];
  for (const [id, v] of Object.entries(r.k) as [KalemId, number][]) {
    if (!v) continue;
    const g = !!KALEMLER[id].gider;
    if (g) gider += v; else gelir += v;
    kalemler.push({ id, tutar: v, gider: g });
  }
  kalemler.sort((a, b) => b.tutar - a.tutar);
  // Belediye desteği ve alınan kredi gelir sayılır ama "en büyük gelir" cümlesinde ancak başka gelir yoksa anılır
  const gelirler = kalemler.filter((x) => !x.gider), asil = gelirler.filter((x) => x.id !== 'destek' && x.id !== 'hibe' && x.id !== 'sartli' && x.id !== 'arsaSatis' && x.id !== 'kredi');
  return {
    ay: r.ay, gelir, gider, net: gelir - gider, kalemler,
    enGelir: (asil[0] ?? gelirler[0])?.id ?? null,
    enGider: kalemler.find((x) => x.gider)?.id ?? null,
  };
}

/** Kartta gösterilecek ay: son kapanan ay; hiç yoksa açık ay (şimdiye kadar). */
export function gosterilecek(d: ButceDefteri): { r: AyRapor; acik: boolean } {
  return d.gecmis.length ? { r: d.gecmis[d.gecmis.length - 1], acik: false } : { r: d.acik, acik: true };
}

/** Kayıt biçimi: [ay, {kalem: tutar}] dizisi + açık ay. */
export function defterKayit(d: ButceDefteri): { acik: AyRapor; gecmis: AyRapor[] } {
  const acik: AyRapor = { ay: d.acik.ay, k: {} };
  for (const [id, v] of Object.entries(d.acik.k) as [KalemId, number][]) acik.k[id] = Math.round(v * 10) / 10;
  return { acik, gecmis: d.gecmis.map((g) => ({ ay: g.ay, k: { ...g.k } })) };
}

export function defterYukle(s: { acik?: AyRapor; gecmis?: AyRapor[] } | undefined, ay: number): ButceDefteri {
  if (!s?.acik) return yeniDefter(ay);
  const temiz = (r: AyRapor): AyRapor => {
    const k: AyRapor['k'] = {};
    for (const [id, v] of Object.entries(r.k ?? {})) if (id in KALEMLER && typeof v === 'number' && v > 0) k[id as KalemId] = v;
    return { ay: r.ay | 0, k };
  };
  return { acik: temiz(s.acik), gecmis: (s.gecmis ?? []).slice(-RAPOR.ay).map(temiz) };
}
