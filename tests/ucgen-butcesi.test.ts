import { describe, expect, it } from 'vitest';
import { HAL_EKI, MODELS, SADE_MODELS, SERVICE_MODELS, TIPLER } from '../src/render/buildingView';
import { KAMU_MODEL } from '../src/render/kamuModel';
import { KOY_BUTCE, KOY_MODEL, inek, traktor } from '../src/render/koyModel';
import { PAZAR_MODEL } from '../src/render/pazarModel';
import { BAHCE_MEVSIM, bahceHali } from '../src/data/mevsim';
import { ESNAF_MODEL } from '../src/render/esnafModel';
import { LISE_MODEL } from '../src/render/liseModel';
import { OKUL_MODEL } from '../src/render/okulModel';
import { PARK_MODEL } from '../src/render/parkModel';
import { CarView } from '../src/render/carView';
import { LOD, lodUzak, ucgen } from '../src/render/lod';
import type * as THREE from 'three';
import { HIZMETLER, type HizmetId } from '../src/data/hizmetler';

/**
 * Üçgen bütçesi bekçisi (tablet performansı). Sınırlar bugünkü değerlerin biraz üstünde:
 * amaç fark edilmeden çok ağır bir model eklenmesini yakalamak. Aşılırsa önce modeli sadeleştir.
 */
const BUTCE = {
  bina: 1500, // bölge binası ve hizmet binası, model başına
  /** Not 121: İstanbul'un ikonik yapıları şehirde birer tane; daha ayrıntılı olabilir. */
  ikonik: 5000,
  /** SORULAR 213: 3 × 3 karelik oval stadyum; şehirde birkaç tane olur. */
  stadyum: 2200,
  arac: 4000, // ayrıntılı araç (yakın görünüm)
  yaya: 1200,
  /** Uzak görünüm: kalabalık bir şehirde (600 araç + 400 yaya) toplam. */
  uzakSahne: 30_000,
};

type Gorunum = { kinds: THREE.InstancedMesh[]; lowKinds: THREE.InstancedMesh[]; walkers: THREE.InstancedMesh; lowWalkers: THREE.InstancedMesh };
const gorunum = (cag: string) => new CarView({ cag } as never, 4, 4) as unknown as Gorunum;

describe('üçgen bütçesi', () => {
  it('bina modelleri bütçede', () => {
    for (const M of [MODELS, SERVICE_MODELS, TIPLER]) for (const [k, f] of Object.entries(M)) {
      const id = k.replace(/^hizmet-/, '').split('@')[0] as HizmetId;
      const ikonik = M === SERVICE_MODELS && !!HIZMETLER[id]?.tek;
      expect(ucgen(f()), k).toBeLessThanOrEqual(ikonik ? BUTCE.ikonik : SADE_MODELS[k] && M === SERVICE_MODELS ? KOY_BUTCE.yakin : id === 'stadyum' ? BUTCE.stadyum : BUTCE.bina);
    }
  });

  it('ayrıntılı köy modellerinin uzaktan çizilen sadesi var ve hafif (SORULAR 308)', () => {
    expect(Object.keys(SADE_MODELS).sort()).toEqual([...Object.entries({ ...ESNAF_MODEL, ...LISE_MODEL }).filter(([, acik]) => acik).map(([k]) => `hizmet-${k}`), ...(PAZAR_MODEL.bahce ? ['hizmet-bahce', ...(BAHCE_MEVSIM.acik ? ['hizmet-bahce@cicek', 'hizmet-bahce@kis'] : [])] : []), ...(PAZAR_MODEL.pazar ? ['hizmet-pazar'] : []), ...(KAMU_MODEL.belediye ? ['hizmet-belediye'] : []), ...(OKUL_MODEL.okul ? ['hizmet-okul'] : []), ...(OKUL_MODEL.hastane ? ['hizmet-hastane'] : []), ...(KOY_MODEL.cami ? ['hizmet-cami'] : []), ...(KOY_MODEL.ciftlik ? ['hizmet-ciftlik', 'hizmet-ciftlik@1900'] : []), ...(KAMU_MODEL.itfaiye ? ['hizmet-itfaiye'] : []), ...(PARK_MODEL.park ? ['hizmet-park'] : []), ...(KAMU_MODEL.polis ? ['hizmet-polis'] : []), ...(KOY_MODEL.tarla ? ['hizmet-tarla'] : [])].sort());
    for (const [k, f] of Object.entries(SADE_MODELS)) {
      const uzak = f(), yakin = SERVICE_MODELS[k]();
      expect(ucgen(uzak), k).toBeLessThanOrEqual(KOY_BUTCE.uzak);
      expect(ucgen(yakin) + (k.includes('ciftlik') ? 4 * ucgen(inek(0, 0, 0)) : 0), k).toBeGreaterThan(ucgen(uzak)); // gezen inekler ayrı çizilir
      // Geçişte boy ve taban çok oynamasın, ayrıntılı model kendi karelerinden taşmasın
      uzak.computeBoundingBox(); yakin.computeBoundingBox();
      expect(Math.abs(uzak.boundingBox!.max.y - yakin.boundingBox!.max.y), k).toBeLessThan(0.2);
      for (const q of ['x', 'z'] as const) { expect(yakin.boundingBox!.max[q], k).toBeLessThanOrEqual(1); expect(yakin.boundingBox!.min[q], k).toBeGreaterThanOrEqual(-1); }
    }
    expect(ucgen(traktor())).toBeLessThanOrEqual(1500);
    expect(lodUzak(LOD.bina + 0.5, false, false, LOD.bina)).toBe(true);
    expect(LOD.binaDusuk).toBeLessThan(LOD.bina);
  });

  it('meyve bahçesi ilkbaharda çiçekli, kışın çıplak; kapatılınca hep meyveli (SORULAR 316)', () => {
    expect(Array.from({ length: 12 }, (_, a) => bahceHali(a)[0]).join('')).toBe('cccmmmmmmkkk');
    BAHCE_MEVSIM.acik = false;
    try { expect(bahceHali(0) + bahceHali(10)).toBe('meyvemeyve'); } finally { BAHCE_MEVSIM.acik = true; }
  });

  it('model eki ya çağ ya da bilinen hâl (yoksa model yüklenmez, SORULAR 193)', () => {
    const bilinen = new Set([...HAL_EKI, '1900', '1950', 'gelecek']);
    for (const k of Object.keys(SERVICE_MODELS)) if (k.includes('@')) expect(bilinen.has(k.split('@')[1]), k).toBe(true);
  });

  it('araç ve yaya modelleri bütçede; uzak modeller çok sade', () => {
    for (const cag of ['gunumuz', '1900', '1950']) {
      const v = gorunum(cag);
      v.kinds.forEach((m, k) => expect(ucgen(m.geometry), `${cag} araç ${k}`).toBeLessThanOrEqual(BUTCE.arac));
      expect(ucgen(v.walkers.geometry)).toBeLessThanOrEqual(BUTCE.yaya);
      expect(v.lowKinds.length).toBe(v.kinds.length);
      for (const m of [...v.lowKinds, v.lowWalkers]) expect(ucgen(m.geometry)).toBeLessThanOrEqual(LOD.azamiUcgen);
      const enCok = Math.max(...v.lowKinds.map((m) => ucgen(m.geometry)));
      expect(600 * enCok + 400 * ucgen(v.lowWalkers.geometry), cag).toBeLessThanOrEqual(BUTCE.uzakSahne);
    }
  });

  it('sade model ayrıntılının boyunda ve renginde (uzaktan aynı görünür)', () => {
    const v = gorunum('gunumuz');
    v.kinds.forEach((m, k) => {
      m.geometry.computeBoundingBox(); v.lowKinds[k].geometry.computeBoundingBox();
      const a = m.geometry.boundingBox!, b = v.lowKinds[k].geometry.boundingBox!;
      expect(b.max.z - b.min.z, `araç ${k}`).toBeCloseTo(a.max.z - a.min.z, 3);
      expect(b.max.y, `araç ${k}`).toBeCloseTo(a.max.y, 3);
    });
    // Binek araç gövdesi beyaz: araç boyasını örnek renginden alır
    const renk = (g: THREE.BufferGeometry) => g.getAttribute('color').getX(0);
    expect(renk(v.lowKinds[0].geometry)).toBeCloseTo(1, 2);
  });

  it('geçiş eşiği titremez (histerezis), düşük grafikte daha erken', () => {
    expect(lodUzak(LOD.uzak - 0.5, false, false)).toBe(false);
    expect(lodUzak(LOD.uzak + 0.5, false, false)).toBe(true);
    expect(lodUzak(LOD.uzak - 0.5, true, false)).toBe(true); // pay içinde: sade kalır
    expect(lodUzak(LOD.uzak - LOD.pay - 0.5, true, false)).toBe(false);
    expect(lodUzak(LOD.uzakDusuk + 0.5, false, true)).toBe(true);
  });
});
