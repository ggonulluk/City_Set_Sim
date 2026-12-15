import { describe, expect, it } from 'vitest';
import { IPUCU_SINIR, VARSAYILAN_SES } from '../src/data/ses';
import { ipucuSaydi, secimOkunacak } from '../src/ui/soundPanel';

const ayar = () => structuredClone(VARSAYILAN_SES);
const IP = 'Döndürmek için ↻';

describe('bina seçiminde ipucu sesi (Not 83)', () => {
  it('ilk birkaç kez ad ve ipucu, sonra yalnızca ad; ipuçları kendiliğinden kapanır', () => {
    const a = ayar();
    for (let n = 0; n < IPUCU_SINIR; n++) {
      const s = secimOkunacak(a, 'Park', IP);
      expect(s.metin).toBe(`Park. ${IP}`);
      expect(s.ipucuOkundu).toBe(true);
      expect(ipucuSaydi(a)).toBe(n === IPUCU_SINIR - 1);
    }
    expect(a.oku.ipucu).toBe(false);
    expect(secimOkunacak(a, 'Park', IP)).toEqual({ metin: 'Park.', ipucuOkundu: false });
  });
  it('ipuçları kapalıysa yalnızca ad; yapım kapalıysa yalnızca ipucu', () => {
    const a = ayar(); a.oku.ipucu = false;
    expect(secimOkunacak(a, 'Park', IP).metin).toBe('Park.');
    const b = ayar(); b.oku.yapim = false;
    expect(secimOkunacak(b, 'Park', IP).metin).toBe(IP);
  });
  it('ses kapalıyken ipucu sayılmaz (çocuk duymadığı ipucunu kaybetmez)', () => {
    const a = ayar(); a.kanal.konusma.acik = false;
    expect(secimOkunacak(a, 'Park', IP).ipucuOkundu).toBe(false);
  });
  it('kargo durumu ipucunun yerine adla okunur', () => {
    expect(secimOkunacak(ayar(), 'Kargo deposu', IP, '2 kamyonet')).toEqual({ metin: 'Kargo deposu. 2 kamyonet', ipucuOkundu: false });
  });
});
