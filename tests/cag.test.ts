import { describe, expect, it } from 'vitest';
import { World } from '../src/sim/world';
import { CAG_SECIM } from '../src/data/binalar';

/** Çağ seçimi (Not 2, 40), 1. adım: yalnızca görüntü; çağ kayda girer. */
describe('çağ', () => {
  it('varsayılan günümüz; kayıtta yer tutmaz', () => {
    const w = new World(3, 64, { flat: true });
    expect(w.cag).toBe('gunumuz');
    expect(w.toSave().cag).toBeUndefined();
    expect(World.fromSave(w.toSave()).cag).toBe('gunumuz'); // eski kayıtlar günümüz açılır
  });

  it('1900 şehri kayıttan 1900 olarak açılır', () => {
    const w = new World(3, 64, { flat: true });
    w.cag = '1900';
    expect(World.fromSave(w.toSave()).cag).toBe('1900');
  });

  it('seçilebilen çağlar: 1900 ve günümüz', () => {
    expect(CAG_SECIM).toEqual(['1900', 'gunumuz']);
  });
});
