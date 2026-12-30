/** Şehrin çekiciliği, turist sınırı ve iş paylaşımı (SORULAR 289). Saf hesaplar; ayarlar data/cekim.ts. */
import { AGIRLAMA, CEKIM, IS_PAYI, type CekimNeden } from '../data/cekim';
import { HIZMETLER, YETERLI, type HizmetId } from '../data/hizmetler';
import { oteller, pazarMusteri } from './pazarOtel';
import type { ButceNedenId } from '../data/butceRapor';
import type { Building, World } from './world';

const sinir = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
/** Su ve elektriğin en az yeteni, 0..1. */
export const kaynakOrani = (w: World): number =>
  Math.min(...(['su', 'elektrik'] as const).map((k) => { const s = w.supply[k]; return s.tuketim <= 0 ? 1 : Math.min(1, s.uretim / s.tuketim); }));

/** Evlerin okula ve sağlığa yakınlığı, 0..1 (ikisi eşit ağırlıkta). */
export function hizmetOrani(w: World): number {
  let ev = 0, n = 0;
  for (const b of w.buildings.values()) if (b.zone === 1 && !b.service) { ev++; for (const k of ['egitim', 'saglik'] as const) if (w.coverageAt(b.i, b.j, k) >= YETERLI) n++; }
  return ev ? n / ev / 2 : 1;
}

/** Nedenlerin payı (iş sayısının oranı); `guc` 0 iken hepsi 0. */
export function cekim(refah: number, kaynak: number, hizmet: number, vergi: number, nufus: number, guc: number): Record<CekimNeden, number> & { toplam: number } {
  const C = CEKIM, g = C.acik ? guc * sinir((nufus - C.bas) / (C.son - C.bas), 0, 1) : 0;
  const r = { refah: g * sinir((refah - C.refah.orta) * C.refah.egim, C.refah.enAz, C.refah.enCok), kaynak: g * C.kaynak * (1 - kaynak), hizmet: g * C.okulSaglik * (1 - hizmet), vergi: g * C.vergi[vergi] };
  return { ...r, toplam: r.refah + r.kaynak + r.hizmet + r.vergi };
}

/** Çalışan bekleniyor ama insanlar gelmek istemiyorsa "ev boya" öğüdü yanıltır. */
export const cekimNeden = (n: ButceNedenId | null, toplam: number): ButceNedenId | null => (n === 'calisanBekliyor' && toplam < -CEKIM.belli ? 'cekim' : n);

/** Şehrin ağırlayabildiği turist sayısı. */
export const turistYeri = (nufus: number, kaynak: number): number => Math.max(AGIRLAMA.enAz, nufus * AGIRLAMA.kisi) * kaynak;

/** Her hizmet yapısının çalıştırdığı kişi; `guc` 0 iken veri dosyasındaki sayı. Eski yapı önce sayılır. */
export function hizmetIsleri(w: World, nufus: number, guc: number): Map<Building, number> {
  const out = new Map<Building, number>(), I = IS_PAYI;
  const hepsi = [...w.buildings.values()].filter((b) => b.service);
  if (!I.acik || !guc) { for (const b of hepsi) out.set(b, HIZMETLER[b.service!].calisan); return out; }
  const tam = I.tam + nufus / I.nufus, say = new Map<HizmetId, number>();
  const otel = hepsi.some((b) => b.service === 'otel') ? oteller(w) : null;
  for (const b of hepsi.sort((x, y) => x.id - y.id)) {
    const id = b.service!, k = (say.get(id) ?? 0) + 1, n = HIZMETLER[id].calisan;
    say.set(id, k);
    let pay = id === 'pazar' ? Math.max(I.bos, pazarMusteri(w, b)) / k : k <= tam ? 1 : 1 / (1 + Math.ceil(k - tam));
    if (id === 'otel' && otel!.get(b) !== 'dolu') pay = Math.min(pay, I.bos);
    out.set(b, Math.round(n * (1 - guc * (1 - pay))));
  }
  return out;
}
