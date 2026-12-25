import { describe, expect, it } from 'vitest';
import { FOTO, FOTO_KART, FOTO_METIN } from '../src/data/foto';
import { FotoAlbum, ciftYeri, ciftYerlesim, fotoKesim, type Depo } from '../src/ui/foto';
import { fotoHtml } from '../src/ui/fotoKart';

/** Sınırlı depo: tarayıcı gibi dolunca hata verir. */
function depo(sinir = Infinity): Depo & { m: Map<string, string> } {
  const m = new Map<string, string>();
  return { m, getItem: (k) => m.get(k) ?? null, removeItem: (k) => { m.delete(k); },
    setItem: (k, v) => { let t = v.length; for (const [a, b] of m) if (a !== k) t += b.length; if (t > sinir) throw new Error('dolu'); m.set(k, v); } };
}
const f = (n: number, boy = 10) => ({ veri: `data:image/jpeg;base64,${'A'.repeat(boy)}`, ad: 'Şehir', ay: 'Mart', yil: 2000 + n });
import { dosyaAdi, fotoDosyaAdi, veriBlob } from '../src/ui/dosya';

describe('fotoğraf albümü (SORULAR 206)', () => {
  it('ortadan kırpar: geniş, dik ve çok dar ekran', () => {
    expect(fotoKesim(1600, 1000)).toEqual({ x: 0, y: 0, w: 1600, h: 1000, en: 480, boy: 300 });
    const genis = fotoKesim(2000, 1000); expect(genis.x).toBe(200); expect(genis.en).toBe(480);
    const dik = fotoKesim(390, 844); expect(dik.x).toBe(0); expect(dik.boy).toBe(480); expect(dik.en).toBe(384); expect(dik.y).toBeGreaterThan(100);
  });
  it('yenisi başta durur, yeniden açılınca kalır', () => {
    const d = depo(), a = new FotoAlbum(d);
    a.ekle(f(1)); a.ekle(f(2));
    expect(new FotoAlbum(d).liste.map((x) => x.yil)).toEqual([2002, 2001]);
    expect(new Set(a.liste.map((x) => x.id)).size).toBe(2);
  });
  it('dolunca kendiliğinden silmez, seçilenin yerine koyar', () => {
    const a = new FotoAlbum(depo());
    for (let i = 0; i < FOTO.enCok; i++) expect(a.ekle(f(i))).toBe('tamam');
    expect(a.ekle(f(50))).toBe('dolu'); expect(a.liste.length).toBe(FOTO.enCok);
    const giden = a.liste[3].id;
    expect(a.ekle(f(50), giden)).toBe('tamam');
    expect(a.liste.length).toBe(FOTO.enCok); expect(a.liste.some((x) => x.id === giden)).toBe(false); expect(a.liste[0].yil).toBe(2050);
  });
  it('şehir kaydına yer kalmayacaksa saklamaz, eskiler durur', () => {
    const d = depo(FOTO.pay + 1000), a = new FotoAlbum(d);
    d.setItem('minik-sehir:data:oto', 'K'.repeat(400));
    expect(a.ekle(f(1))).toBe('tamam');
    expect(a.ekle(f(2, 800))).toBe('yerYok');
    expect(new FotoAlbum(d).liste.map((x) => x.yil)).toEqual([2001]);
    expect(d.getItem('minik-sehir:data:oto')!.length).toBe(400); expect(d.m.size).toBe(2);
  });
  it('bozuk ya da kapalı depo oyunu durdurmaz', () => {
    const d = depo(); d.setItem('minik-sehir:foto', '{bozuk');
    expect(new FotoAlbum(d).liste).toEqual([]);
    const kapali: Depo = { getItem() { throw new Error(); }, setItem() { throw new Error(); }, removeItem() { throw new Error(); } };
    expect(new FotoAlbum(kapali).ekle(f(1))).toBe('yerYok');
  });
  it('kart: boş, dolu ve silme sorusu; şehir adı güvenli yazılır', () => {
    const bos = { acik: null, sor: false, bekleyen: null };
    expect(fotoHtml([], bos)).toContain(FOTO_METIN.bos);
    const l = [{ id: 1, ...f(1), ad: '<b>x' }];
    expect(fotoHtml(l, { ...bos, acik: 1 })).not.toContain('<b>x');
    expect(fotoHtml(l, { ...bos, acik: 1, sor: true })).toContain('data-fevet');
    expect(fotoHtml(l, { ...bos, bekleyen: f(2) })).toContain(FOTO_METIN.dolu);
  });
  const kam = { x: 5, y: 1, z: 6, h: 14, yaw: 0.8 };
  it('çağ çifti: bir kez çekilir, "sonra" gelince beklemek biter', () => {
    const d = depo(), a = new FotoAlbum(d);
    expect(a.ciftOlur('c')).toBe(true);
    a.ekle({ ...f(1), cift: 'c', hal: 'once', kam, saat: 9 });
    expect(a.ciftOlur('c')).toBe(false); expect(a.ciftOlur('b')).toBe(true);
    expect(new FotoAlbum(d).bekleyen('c')!.kam).toEqual(kam); // oyun kapanıp açılsa da bekler
    const s = a.ciftBitir('c', f(2))!;
    expect(a.esi(s)!.yil).toBe(2001); expect(a.bekleyen('c')).toBeUndefined();
    a.sil(s.id); expect(a.bekleyen('c')).toBeUndefined(); // silinen "sonra" yeniden çekilmez
  });
  it('çağ çifti: iki yer yoksa başlamaz, sonradan dolan albümde başka fotoğraf silinmez', () => {
    const a = new FotoAlbum(depo());
    for (let i = 0; i < FOTO.enCok - 1; i++) a.ekle(f(i));
    expect(a.ciftOlur('c')).toBe(false);
    a.ekle({ ...f(40), cift: 'c', hal: 'once', kam });
    expect(a.ciftBitir('c', f(41))).toBeNull();
    expect(a.liste.length).toBe(FOTO.enCok); expect(a.bekleyen('c')).toBeUndefined();
  });
  it('çift yeri: şehrine bakan oyuncunun yeri, bakmıyorsa en kalabalık yer', () => {
    const b = [{ i: 60, j: 60 }]; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) b.push({ i: 20 + i, j: 30 + j });
    expect(ciftYeri(b, { ...kam, x: 23, z: 33 })).toEqual({ ...kam, x: 23, z: 33 });
    const y = ciftYeri(b, kam); expect(Math.hypot(y.x - 23, y.z - 33)).toBeLessThan(4); expect(y.yaw).toBe(kam.yaw);
    expect(ciftYeri(b, { ...kam, x: 23, z: 33, h: 60 }).h).toBe(FOTO.kalabalikUzaklik);
    expect(ciftYeri([], kam)).toEqual(kam);
  });
  it('kart: çift yan yana, eskisi solda; elle seçilenlerde Önce ve Sonra yazmaz', () => {
    const l = [{ id: 3, ...f(3) }, { id: 2, ...f(2), cift: 'c', hal: 'sonra' as const }, { id: 1, ...f(1), cift: 'c', hal: 'once' as const }], d = { acik: 2, sor: false, bekleyen: null };
    expect(fotoHtml(l, d)).toContain('data-fyan="1"');
    const h = fotoHtml(l, { ...d, yan: 1 });
    expect(h.indexOf('data-foto="1"')).toBeLessThan(h.indexOf('data-foto="2"')); expect(h).toContain(`<i>${FOTO_KART.once}</i>`);
    expect(fotoHtml(l, { ...d, acik: 3, yan: 1 })).not.toContain('<i>');
    expect(fotoHtml(l, { ...d, acik: 3, seciyor: true })).not.toContain('data-fyan="3"');
  });
  it('cihaza kaydet: dosya adı, içerik ve iki resmin yerleşimi', async () => {
    expect(fotoDosyaAdi('Güneş / Şehri', 'Ağustos', 1950)).toBe('minik-sehir-gunes-sehri-agustos-1950.jpg');
    expect(fotoDosyaAdi('Minik Şehir', 1900, 1950)).toBe('minik-sehir-1900-1950.jpg'); expect(fotoDosyaAdi('???', 1950)).toBe('minik-sehir-1950.jpg');
    expect(dosyaAdi('Güneş Şehri', 3)).toBe('minik-sehir-Gunes-Sehri-gun3.json'); // şehir dosyasının adı değişmedi
    const b = veriBlob(`data:image/jpeg;base64,${btoa('abc')}`); expect(b.type).toBe('image/jpeg'); expect(await b.text()).toBe('abc');
    const y = ciftYerlesim({ w: 480, h: 300 }, { w: 384, h: 480 });
    expect(y.yer[0].w).toBe(768); expect(y.yer[1].x).toBeGreaterThan(y.yer[0].x + y.yer[0].w); expect(y.yer[1].x + y.yer[1].w).toBeLessThan(y.en);
  });
});
