import { describe, expect, it } from 'vitest';
import { ARSA, ARSA_KART as K, ARSA_SOZ } from '../src/data/arsa';
import { aliciHtml, arsaHtml, geriHtml, satilmisHtml, type ArsaKartVeri } from '../src/ui/arsaKart';

const veri = (kur = -200, bos = -100): ArsaKartVeri => ({ i: 5, j: 5, n: 3, kisi: 270, zor: 1, kisiKat: 2000, hak: 1, bosYer: 3,
  fiyat: { bolge: 1, plansiz: false, konum: 1.2, bolgeKat: 1, sehir: 1.37, donem: 1, bedel: 1780 },
  alici: [{ bekleten: false, bedel: 1780, aylik: kur, yuk: 440, kalan: 0 }, { bekleten: true, bedel: 1424, aylik: bos, yuk: 0, kalan: 0 }] });

describe('arsa kartı (SORULAR 315, 2. adım)', () => {
  it('iki alıcının bugünkü ve aylık tutarı yan yana; hangisinin iyi olduğu söylenmez', () => {
    const h = arsaHtml(veri());
    for (const s of ['+1.780', '−200', '+1.424', '−100', K.bosken, '9 kare × 120', '× 1,37']) expect(h).toContain(s);
    expect(h).not.toMatch(/en iyi|öner|kârlı/i);
  });
  it('ayrıntı: vergi ve pay ayrı, para kaç ayda biter, altyapının durumu', () => {
    const h = aliciHtml(veri(), false);
    expect(h).toContain('+240'); expect(h).toContain('−440'); // −200 = 240 − 440
    expect(h).toContain(K.biter(ARSA.insaat + 9)); expect(h).toContain(ARSA_SOZ.zor[1]); expect(h).toContain('data-sat="0"');
    expect(aliciHtml(veri(50), false)).toContain(K.bitmez);
    // Bekleten: 12 ay boş (−100), kalan 224 iki ayda biter
    const b = aliciHtml(veri(), true);
    expect(b).toContain(K.biter(14)); expect(b).toContain('6-18 ay sonra'); expect(b).toContain('data-sat="1"');
    // Boş beklerken gider parayı bitirirse yapı kurulmadan önceki ay yazılır
    expect(aliciHtml(veri(-200, -200), true)).toContain(K.biter(8));
  });
  it('satılmış arsanın kartı durumunu söyler', () => {
    const a = { no: 1, i: 5, j: 5, n: 3, bolge: 2 as const, bekleten: true, gun: 10, bedel: 1424, bitis: 20, kuruldu: false, odenen: 300 };
    const h = satilmisHtml({ arsa: a, ay: 4, gider: 100, geri: null });
    for (const s of ['Boş bekliyor · 4 ay önce', '1.424', '300', '−100', ARSA_SOZ.kilitli]) expect(h).toContain(s);
    expect(satilmisHtml({ arsa: { ...a, kuruldu: true }, ay: 0, gider: 0, geri: null })).toContain('Çarşı · bu ay satıldı');
  });
  it('geri alma: bedel, gidenler, aylık etki ve kaç ayda döneceği; para yetmezse düğme kapalı', () => {
    const a = { no: 1, i: 5, j: 5, n: 3, bolge: 1 as const, bekleten: false, gun: 10, bedel: 1780, bitis: 12, kuruldu: true, odenen: 300 };
    const g = { arsa: 1800, pay: 540, yapi: 2250, toplam: 4590, kisi: 270, aylik: 200, yuk: 440, neden: null, kalan: 0 };
    expect(satilmisHtml({ arsa: a, ay: 14, gider: 400, geri: g })).toContain('data-gincele');
    const e = satilmisHtml({ arsa: a, ay: 4, gider: 400, geri: { ...g, neden: 'erken', kalan: 8 } });
    expect(e).toContain(K.geriErken(8)); expect(e).not.toContain('data-gincele');
    const h = geriHtml(a, g, 9000);
    for (const s of ['1.800', '540', '2.250', '4.590', '−270', '−240', '+440', '+200', K.geriDoner(23), K.geriAl('4.590')]) expect(h).toContain(s);
    expect(h).not.toContain('disabled');
    expect(geriHtml(a, { ...g, aylik: -50 }, 9000)).toContain(K.geriDonmez);
    const p = geriHtml(a, { ...g, neden: 'para' }, 4000);
    expect(p).toContain(K.geriEksik('590')); expect(p).toContain('disabled');
  });
});
