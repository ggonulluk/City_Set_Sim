import { afterEach, describe, expect, it } from 'vitest';
import { TICKS_PER_HOUR, World, Zone } from '../src/sim/world';
import { GeriAl } from '../src/sim/undo';
import { buildDemoCity } from '../src/sim/demo';
import { binaKazanc } from '../src/sim/binaBilgi';
import { dalga, dalgaDurum, dalgaHaber, dalgaHedef, devletPayi, dunyaFiyat, ekoOgut, ticaretOgut, hibeAy, hibeIyi, hibeTutar, issizCeza, issizSayisi, kiralikDukkanlar, yeniGelenler, tesvikDene, tesvikOgut, krediTeklif, yeniHibe, yenilemePayi } from '../src/sim/ekonomiUsta';
import { ekmekUretim, kaynakBilgi } from '../src/sim/kaynak';
import { kalanAna, krediYukle } from '../src/sim/kredi';
import { HIZMET_FIYAT } from '../src/data/ekonomi';
import { TESVIK, BIRIKIM, DESTEK, EKONOMI_USTA, EKONOMI_USTA_METIN as M, TICARET } from '../src/data/ekonomiUsta';

const AY = 24 * TICKS_PER_HOUR;
const net = (w: World) => { const b = w.budgetPerDay(); return b.gelir - b.gider; };
const saat = (w: World) => (w as unknown as { economyHour: () => void }).economyHour();
const demo = () => { const w = buildDemoCity(); w.mode = 'simulasyon'; w.missions.index = 999; return w; };
/** Ekonominin havası `h` olan ilk aya götür, geçiş yılı bitmiş. */
const git = (w: World, h: number) => { let ay = 1; while (Math.abs(dalga(w.seed, ay) - h) > 1e-9) ay++; w.tick = ay * AY; w.ekoBas = -1e9; };
afterEach(() => { EKONOMI_USTA.acik = true; });

describe('gerçek ekonomi (SORULAR 255): dalga', () => {
  it('aynı tohum aynı dönemleri verir; ilk aylar olağandır, geçiş yumuşaktır', () => {
    for (let s = 1; s <= 40; s++) {
      for (let a = 0; a < 6; a++) expect(dalga(s, a)).toBe(0);
      let durgun = 0, canli = 0;
      for (let a = 1; a < 240; a++) {
        expect(Math.abs(dalga(s, a) - dalga(s, a - 1))).toBeLessThanOrEqual(1 / EKONOMI_USTA.dalga.yumusak + 1e-9);
        if (dalgaHedef(s, a) < 0) durgun++; else if (dalgaHedef(s, a) > 0) canli++;
      }
      expect(durgun).toBeGreaterThan(20); expect(canli).toBeGreaterThan(20);
    }
    const a = Array.from({ length: 60 }, (_, k) => dalga(7, k));
    expect(Array.from({ length: 60 }, (_, k) => dalga(7, k))).toEqual(a);
  });

  it('durgunluk iki ay önce haber verilir', () => {
    for (let s = 1; s <= 20; s++) for (let a = 3; a < 200; a++) if (dalgaHedef(s, a) < 0 && dalgaHedef(s, a - 1) >= 0) {
      expect(dalgaHaber(s, a)).toBe('haberDurgun');
      expect(dalgaHaber(s, a - 2)).toBe('haberYavas');
    }
    expect(dalgaDurum(1, 0)).toBe('olagan');
  });

  it('devlet payı nüfusla artar, az gelişmişe biraz çok verir; yenileme küçük şehirde yok', () => {
    expect(devletPayi(2000, 0.5)).toBeCloseTo(2 * devletPayi(1000, 0.5));
    expect(devletPayi(1000, 0.2)).toBeGreaterThan(devletPayi(1000, 0.8));
    expect(yenilemePayi(1000, 100, 300)).toBe(0);
    expect(yenilemePayi(1000, 100, 9000)).toBeCloseTo(1100 * EKONOMI_USTA.yenileme.oran);
  });

  it('öğüt duruma göre', () => {
    expect(ekoOgut('durgun', 5, -10)).toBe('gecici');
    expect(ekoOgut('canli', 1, 10)).toBe('yedekAz');
    expect(ekoOgut('yavasliyor', 3, 10)).toBe('yavasliyor');
    expect(ekoOgut('olagan', 3, 10)).toBe('iyi');
  });
});

describe('gerçek ekonomi: denge ve seçim', () => {
  it('büyük şehirde fazla gelirin %5-15 kadarı; durgunlukta hafif eksi, canlıda artı', () => {
    const w = demo(), eski = w.budgetPerDay();
    w.yardimSec('sim');
    git(w, 0);
    const b = w.budgetPerDay(), pay = 1 - b.gider / b.gelir;
    expect(pay).toBeGreaterThan(0.05); expect(pay).toBeLessThan(0.15);
    expect(Math.abs(b.gelir / eski.gelir - 1)).toBeLessThan(0.05); // devlet payı bedava para değil
    git(w, 1); expect(net(w)).toBeGreaterThan(2000);
    git(w, -1);
    expect(net(w)).toBeLessThan(0); expect(net(w)).toBeGreaterThan(-1500);
    expect(w.budgetPerDay().neden).toBe('durgunluk');
    w.tax = 2; expect(net(w)).toBeGreaterThan(0); // çıkış yolu var
  }, 60000);

  it('bina kartının kazancı bütçeyle aynı kalır', () => {
    const w = demo(); w.yardimSec('sim'); git(w, -1);
    let t = 0;
    for (const x of w.buildings.values()) if (x.zone === Zone.Commercial || x.zone === Zone.Industrial) t += binaKazanc(w, x)?.isyeri ?? 0;
    const b = w.budgetPerDay(); expect(t / (b.isyeri + b.disSatis)).toBeCloseTo(1, 2);
  }, 60000);

  it('basit ekonomi, Şehir Başkanı ve kapalı anahtar eskisiyle aynı', () => {
    const w = demo(), eski = w.budgetPerDay();
    w.yardimSec('sim'); git(w, 0); w.tick = 0;
    const kayipsiz = () => { const { turizm: _t, ...b } = w.budgetPerDay(); return b; };
    const { turizm: _e, ...e } = eski;
    w.ekoBas = -1e9; expect(w.budgetPerDay().yenileme).toBeGreaterThan(0);
    expect(w.ekonomiSec(true)).toBe(true); expect(kayipsiz()).toEqual(e);
    expect(w.ekonomiSec(false)).toBe(true); w.ekoBas = -1e9;
    w.yardimSec('arcade'); expect(kayipsiz()).toEqual(e);
    expect(w.ekonomiSec(true)).toBe(false);
    w.yardimSec('sim'); EKONOMI_USTA.acik = false; expect(kayipsiz()).toEqual(e);
  }, 60000);

  it('var olan şehirde bir yılda yavaş yavaş gelir ve haberi çıkar; küçük şehirde hemen', () => {
    const w = demo(); w.yardimSec('sim');
    expect(w.ekoGuc).toBe(0);
    saat(w);
    expect(w.events.news.some((n) => n.text === M.haberGecis)).toBe(true);
    expect(w.ekoGuc).toBe(0);
    w.tick += 6 * AY; expect(w.ekoGuc).toBeCloseTo(0.5);
    w.tick += 7 * AY; expect(w.ekoGuc).toBe(1);
    const k = new World(5, 64, { flat: true }); k.mode = 'simulasyon'; k.yardimSec('sim'); saat(k);
    expect(k.ekoGuc).toBe(1);
    expect(k.events.news.some((n) => n.text === M.haberGecis)).toBe(false);
  }, 60000);

  it('seçim kayda yazılır, geri alma onu değiştirmez', () => {
    const w = new World(5, 64, { flat: true }); w.mode = 'simulasyon'; w.yardimSec('sim'); saat(w);
    expect(World.fromSave(JSON.parse(JSON.stringify(w.toSave()))).ekoBas).toBe(w.ekoBas);
    const g = new GeriAl(); g.before(w); w.placeRoads([[10, 10], [11, 10]], 1); g.commit(w);
    w.ekonomiSec(true);
    const d = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    expect([d.ekoBasit, d.ekoBas]).toEqual([true, null]);
    expect(g.undo(w)?.ekoBasit).toBe(true);
  });

  it('gerçek ekonomide yılda bir hediye destek, sonra kredi; zorlanınca basit ekonomi anlatılır', () => {
    const w = new World(5, 64, { flat: true }); w.mode = 'simulasyon'; w.yardimSec('sim');
    w.money = -10; saat(w);
    expect(w.money).toBeGreaterThan(0); expect(w.kredi).toBeNull();
    expect(w.events.news.some((n) => n.text === M.haberZor)).toBe(true);
    w.tick += AY; w.money = -10; saat(w);
    expect(w.kredi).not.toBeNull();
  });
});

describe('başarı hibesi (SORULAR 255, 1b)', () => {
  it('24 ayın 22 si iyiyse gelir, iki kötü ay emeği silmez, üç kötü ay geciktirir', () => {
    const say = (kotu: number[]) => { const h = yeniHibe(); for (let a = 1; a <= 60; a++) if (hibeAy(h, !kotu.includes(a))) return a; return -1; };
    expect(say([])).toBe(24);
    expect(say([3, 10])).toBe(24);
    expect(say([3, 10, 20])).toBe(27); // 3. ay pencereden çıkınca
    const h = yeniHibe(); for (let a = 0; a < 24; a++) hibeAy(h, true);
    expect([h.n, hibeIyi(h)]).toEqual([0, 0]); // sayaç baştan
    expect(hibeTutar(1000)).toBe(500);
    expect(hibeTutar(1e6)).toBe(EKONOMI_USTA.hibe.enCok);
  });

  /** Koşulları tutan küçük Usta şehri. */
  const iyiSehir = () => {
    const w = new World(5, 64, { flat: true }); w.mode = 'simulasyon'; w.yardimSec('sim'); w.money = 5000; saat(w);
    Object.defineProperty(w, 'refah', { get: () => ({ deger: 70, parcalar: [] }), configurable: true });
    w.tick = 11 * TICKS_PER_HOUR; return w; // 18:00
  };
  it('dünyada: iki yıl sonunda para, defter ve haber; basitte sayaç durur; destek alınan ay sayılmaz', () => {
    const w = iyiSehir(); w.budgetPerDay = () => ({ ...World.prototype.budgetPerDay.call(w), gelir: 4000, gider: 4000 });
    expect(Object.values(w.hibeKosul())).toEqual([true, true, true, true]);
    for (let a = 0; a < 23; a++) { saat(w); w.tick += AY; }
    expect(hibeIyi(w.hibe)).toBe(23);
    const y = World.fromSave(JSON.parse(JSON.stringify(w.toSave()))); expect(y.hibe).toEqual(w.hibe);
    w.ekonomiSec(true); saat(w); expect(w.hibe.n).toBe(23);
    w.ekonomiSec(false);
    const once = w.money; saat(w);
    expect(w.money - once).toBeGreaterThan(1500);
    expect(w.butce.acik.k.hibe).toBe(2000);
    expect(w.events.news.some((n) => n.text === M.haberHibe)).toBe(true);
    expect(w.hibe.n).toBe(0);
    w.hibe.destek = true; saat(w); expect([w.hibe.n, hibeIyi(w.hibe), w.hibe.destek]).toEqual([1, 0, false]);
  });
});

describe('dış ticaret (SORULAR 255, 2. adım)', () => {
  afterEach(() => { TICARET.acik = true; });
  const tam = (w: World, ay: number) => { w.tick = ay * AY; w.ekoBas = -1e9; };
  /** Gerçek ekonomide deneme şehri. */
  const usta = () => { const w = demo(); w.yardimSec('sim'); tam(w, 1); return w; };

  it('dünya fiyatı sınırlar içinde oynar ve olağana döner', () => {
    let t = 0, n = 0, yuksek = 0, dusuk = 0;
    for (let s = 1; s <= 60; s++) for (let a = 1; a <= 200; a++) {
      const p = dunyaFiyat(s, 'mal', a); t += p; n++;
      expect(p).toBeGreaterThanOrEqual(0.7); expect(p).toBeLessThanOrEqual(1.3);
      if (p >= TICARET.yuksek) yuksek++; if (p <= TICARET.dusuk) dusuk++;
    }
    expect(t / n).toBeGreaterThan(0.98); expect(t / n).toBeLessThan(1.02);
    expect(yuksek / n).toBeGreaterThan(0.1); expect(dusuk / n).toBeGreaterThan(0.1);
  });

  it('olağan fiyatta toplam vergi değişmez; pahalıda artar, ucuzda azalır', () => {
    const w = usta(), ay = (f: (p: number) => boolean) => { let a = 1; while (!f(dunyaFiyat(w.seed, 'mal', a))) a++; return a; };
    Object.defineProperty(w, 'ekoHava', { get: () => 0 });
    const g = (a: number) => { tam(w, a); const b = w.budgetPerDay(); return { ihr: b.disSatis, top: b.isyeri + b.disSatis }; };
    const o = g(ay((p) => Math.abs(p - 1) < 0.02)), y = g(ay((p) => p > 1.15)), d = g(ay((p) => p < 0.85));
    TICARET.acik = false; const eski = w.budgetPerDay(); expect(eski.disSatis).toBe(0);
    expect(Math.abs(o.top / eski.isyeri - 1)).toBeLessThan(0.08);
    expect(o.ihr).toBeGreaterThan(300);
    expect(y.top).toBeGreaterThan(o.top); expect(d.top).toBeLessThan(o.top);
  }, 60000);

  it('bekletilen mal birikir, satışa çıkınca parası gelir: fiyat aynıysa kazanç yok', () => {
    const w = usta(); w.step();
    Object.defineProperty(w, 'population', { get: () => 3366, set: () => {} });
    let bekleyen = 0;
    expect(w.ticaretBekle(true)).toBe(true);
    expect(w.budgetPerDay().disSatis).toBe(0); expect(w.disSevk).toBe(0);
    for (let k = 0; k < 48; k++) { bekleyen += w.budgetPerDay().eko.bekleyen / 24; saat(w); }
    expect(w.ticaret.stok).toBeGreaterThan(3000);
    expect(w.ticaret.deger).toBeLessThan(bekleyen); expect(w.ticaret.deger).toBeGreaterThan(bekleyen * 0.93); // yalnızca fire
    const y = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    expect(y.ticaret.bekle).toBe(true); expect(y.ticaret.stok).toBeCloseTo(w.ticaret.stok, -1);
    const deger = w.ticaret.deger; let gelen = 0;
    w.ticaretBekle(false);
    for (let k = 0; k < 24 * 6 && w.ticaret.stok > 0; k++) { gelen += w.budgetPerDay().stokSatis / 24; saat(w); }
    expect(w.ticaret.stok).toBe(0);
    const p = 1 + TICARET.kazanc * (dunyaFiyat(w.seed, 'mal', w.day) - 1) + TICARET.tasima.yol - TICARET.tasima[w.tasima!];
    expect(gelen / (deger * p)).toBeGreaterThan(0.9); expect(gelen / (deger * p)).toBeLessThan(1.02);
  }, 60000);

  it('depo dolunca artan mal yine satılır ve haberi çıkar', () => {
    const w = usta(); w.step(); w.ticaretBekle(true); w.ticaret.stok = w.stokKapasite - 1; saat(w);
    expect(w.events.news.some((n) => n.text === M.ticaret.haberDoldu)).toBe(true);
    w.ticaret.stok = w.stokKapasite + 1;
    expect(w.budgetPerDay().disSatis).toBeGreaterThan(0);
  }, 60000);

  it('eksik ekmek dışarıdan alınır, parası gider; kart ve göstergeler uyuşur; basitte durur', () => {
    const w = usta(); w.step();
    w.gida.ihtiyac = 0; const say = () => (w as unknown as { updateStats: () => void }).updateStats(); say();
    const eksik = w.gida.ihtiyac - w.gida.ekmek; expect(eksik).toBeGreaterThan(0);
    expect(ekmekUretim(w)!.kur).toBeGreaterThan(0);
    const once = w.budgetPerDay().gider;
    expect(w.ticaretAl('ekmek', true)).toBe(true);
    expect(w.gida.ekmek).toBe(w.gida.ihtiyac);
    const b = w.budgetPerDay();
    expect(b.gider - once).toBeCloseTo(b.ithalat); expect(b.ithalat).toBeGreaterThan(eksik * 0.15);
    expect(kaynakBilgi(w, 'ekmek')).toMatchObject({ durum: 'yeter', ithal: eksik, soz: M.ticaret.ekmekGeliyor });
    const g = new GeriAl(); g.before(w); w.placeRoads([[1, 1], [2, 1]], 1); g.commit(w);
    expect(g.undo(w)?.ticaret.al.ekmek).toBe(true);
    w.ekonomiSec(true); expect(w.gida.ithal).toBe(0); expect(w.budgetPerDay().ithalat).toBe(0);
    expect(w.ticaretAl('mal', true)).toBe(false);
  }, 60000);

  it('şehir dışına bağlantı yoksa alınamaz', () => {
    const w = new World(5, 64, { flat: true }); w.mode = 'simulasyon'; w.yardimSec('sim'); saat(w);
    expect(w.tasima).toBeNull(); expect(w.ticaretAl('ekmek', true)).toBe(false);
  });

  it('öğüt', () => {
    const t = { bekle: false, stok: 0, deger: 0, al: { ekmek: false, mal: false } };
    expect(ticaretOgut(0.8, 100, t, false)).toBe('beklet'); expect(ticaretOgut(1, 0, t, false)).toBe('yok');
    expect(ticaretOgut(1.2, 100, { ...t, bekle: true, stok: 50 }, false)).toBe('sat');
    expect(ticaretOgut(1, 100, { ...t, bekle: true, stok: 50 }, true)).toBe('doldu');
  });
});

describe('durgunluğun şehirdeki izleri', () => {
  it('kiralık levhası yalnızca durgun dönemde, az sayıda dükkânda; basitte yok', () => {
    const w = demo(); w.yardimSec('sim'); git(w, -1);
    const dukkan = [...w.buildings.values()].filter((b) => b.zone === Zone.Commercial && !b.service).length, l = kiralikDukkanlar(w, w.ekoHava);
    expect(l.length).toBeGreaterThan(0); expect(l.length).toBeLessThan(dukkan * 0.3);
    expect(kiralikDukkanlar(w, -0.2)).toEqual([]); expect(kiralikDukkanlar(w, 1)).toEqual([]);
    w.ekonomiSec(true); expect(kiralikDukkanlar(w, w.ekoHava)).toEqual([]);
  }, 60000);
});

describe('birikim ve kredi (SORULAR 255, 3. adım)', () => {
  afterEach(() => { BIRIKIM.acik = true; });
  const usta = () => { const w = demo(); w.yardimSec('sim'); w.tick = AY; w.ekoBas = -1e9; w.step(); w.money = 20_000; return w; };
  const gec = (w: World) => { w.tick += TICKS_PER_HOUR; saat(w); };
  const ay = (w: World, n = 1) => { for (let k = 0; k < 24 * n; k++) gec(w); };
  const D = { gelir: 10_000, net: 2000, durgun: false, belediye: true, destek: false, var: false };

  it('teklif: vade uzarsa taksit azalır, toplam artar; büyük borcun ve destek almışın oranı yüksek', () => {
    const a = krediTeklif(10_000, 12, D), b = krediTeklif(10_000, 36, D), c = krediTeklif(30_000, 36, D);
    expect(b.taksit).toBeLessThan(a.taksit); expect(b.toplam).toBeGreaterThan(a.toplam);
    expect(c.oran).toBeGreaterThan(b.oran); expect(krediTeklif(10_000, 12, { ...D, destek: true }).oran).toBeGreaterThan(a.oran);
    expect(krediTeklif(10_000, 12, { ...D, gelir: 100 }).oran).toBe(BIRIKIM.kredi.enCok);
    // Faiz gerçekten kalan borca işler: ay ay hesapla aynı
    let borc = 10_000; for (let k = 0; k < 12; k++) borc = borc * (1 + a.oran) - a.taksit;
    expect(borc).toBeLessThanOrEqual(0); expect(borc).toBeGreaterThan(-13);
  });

  it('verilmeme nedenleri; durgun ayda eksi bütçe tek başına engel değil', () => {
    expect(krediTeklif(3000, 12, D).red).toBeNull();
    expect(krediTeklif(3000, 12, { ...D, var: true }).red).toBe('var');
    expect(krediTeklif(3000, 12, { ...D, belediye: false }).red).toBe('belediye');
    expect(krediTeklif(3000, 12, { ...D, net: -5 }).red).toBe('eksi');
    expect(krediTeklif(3000, 12, { ...D, net: -5, durgun: true }).red).toBeNull();
    expect(krediTeklif(30_000, 12, D).red).toBe('agir');
    expect(krediTeklif(30_000, 36, { ...D, gelir: 2000 }).red).toBe('sinir');
  });

  it('birikim: faiz yalnız bütün ay duran paraya; faiz de faiz kazanır; yatırıp çekmek para kazandırmaz', () => {
    const w = usta();
    expect(w.birikimOyna(50_000)).toBe(false);
    ay(w); w.money = 20_000;
    while (Math.round(w.hour) % 24 !== 0) gec(w); // ay başı
    w.birikimOyna(10_000);
    ay(w); expect(w.birikim.tutar).toBeCloseTo(10_000, 6); // ilk ay yeni yatan
    ay(w); expect(w.birikim.tutar).toBeCloseTo(10_030, 6);
    ay(w); expect(w.birikim.tutar).toBeCloseTo(10_060.09, 6);
    w.birikimOyna(-10_000); w.money = 20_000; w.birikimOyna(10_000);
    ay(w); expect(w.birikim.tutar).toBeCloseTo(10_060.09 + 60.09 * 0.003, 6);
    const p = w.money, b = w.birikim.tutar; expect(w.birikimOyna(-1e12)).toBe(true);
    expect(w.money).toBeCloseTo(p + b, 6); expect(w.birikim.tutar).toBe(0); expect(w.birikimOyna(-1000)).toBe(false);
  }, 60000);

  it('kasa boşalınca eksik birikimden gelir, hediye destek harcanmaz; taksit de oradan ödenir', () => {
    const w = usta(); w.birikimOyna(10_000);
    w.money = -400; const n = w.destekSayi; saat(w);
    expect(w.money).toBeGreaterThanOrEqual(0); expect(w.destekSayi).toBe(n); expect(w.birikim.tutar).toBeLessThan(9500);
    expect(w.events.news.some((x) => x.text === M.birikim.haberEksik)).toBe(true);
    expect(w.ustaKrediAl(1, 1)).toBe(true); w.kredi!.saat = 1; w.money = 0; saat(w);
    expect(w.kredi!.kalan).toBe(23);
  }, 60000);

  it('kredi dünyada: para gelir, tam toplam ödenir, erken ödeme kalan faizi siler; kayıt ve geri al', () => {
    const w = usta(), p = w.money;
    expect(w.ustaKrediAl(1, 0)).toBe(true); expect(w.money).toBe(p + 10_000); expect(w.ustaKrediAl(0, 0)).toBe(false);
    const k = w.kredi!.kosul!; expect(kalanAna(w.kredi!)).toBe(10_000);
    w.birikimOyna(5000);
    const y = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    expect(y.kredi).toEqual(w.kredi); expect(y.birikim).toEqual(w.birikim);
    const g = new GeriAl(); g.before(w); w.placeRoads([[1, 1], [2, 1]], 1); g.commit(w);
    w.birikimOyna(1000); expect(g.undo(w)!.birikim.tutar).toBe(6000);
    for (let n = 0; n < 6; n++) { w.money = 20_000; ay(w); }
    expect(w.kredi!.kalan).toBe(6); expect(kalanAna(w.kredi!)).toBeLessThan(k.taksit * 6); expect(kalanAna(w.kredi!)).toBeGreaterThan(5000);
    w.money = 20_000; expect(w.krediKapat()).toBe(true); expect(w.events.news.some((x) => x.text === M.birikim.haberErken)).toBe(true);
    for (const s of [['usta'], ['usta', 5, 3, 1000, 4, 0.01, 90], ['usta', 5, 3, 1000, 12, NaN, 90]]) expect(krediYukle(s)).toBeNull();
  }, 60000);

  it('basit ekonomide hesap kapanır, para kasaya döner, süren kredi biter; kapatma anahtarı', () => {
    const w = usta(); w.ustaKrediAl(0, 0); w.birikimOyna(5000); const p = w.money;
    w.ekonomiSec(true);
    expect(w.money).toBe(p + 5000); expect(w.birikim.tutar).toBe(0); expect(w.birikimOyna(1000)).toBe(false); expect(w.ustaKrediAl(0, 0)).toBe(false);
    w.money = 20_000; ay(w); expect(w.kredi!.kalan).toBe(11);
    const z = usta(); z.birikimOyna(5000); BIRIKIM.acik = false; saat(z); expect(z.birikim.tutar).toBe(0); expect(z.birikimVar).toBe(false);
  }, 60000);
});

describe('sosyal yardım ve şartlı destek (SORULAR 255, 4. adım)', () => {
  afterEach(() => { DESTEK.acik = true; });
  const usta = (h = 0) => { const w = demo(); w.yardimSec('sim'); w.step(); if (h) git(w, h); else { w.tick = AY; w.ekoBas = -1e9; } return w; };
  const gec = (w: World, n = 1) => { for (let k = 0; k < n; k++) { w.tick += TICKS_PER_HOUR; saat(w); } };

  it('işsiz: durgunlukta artar, iş yeri eksiğinde artar, sınırı var', () => {
    expect(issizSayisi(1000, 1000, 0)).toBe(20); expect(issizSayisi(1000, 1000, 1)).toBe(20);
    expect(issizSayisi(1000, 1000, -1)).toBe(100); expect(issizSayisi(1000, 0, 0)).toBeLessThan(230);
    expect(issizCeza(0.02, 0)).toBe(0); expect(issizCeza(0.1, 0)).toBeGreaterThan(issizCeza(0.1, 1)); expect(issizCeza(0.5, 2)).toBe(0);
  });

  it('yardım gidere yazılır, bir kısmı alışveriş vergisi olur; refahı toparlar', () => {
    const w = usta(-1), a = w.budgetPerDay(), r0 = w.refah.deger;
    expect(w.refah.parcalar.some((p) => p.id === 'issizlik')).toBe(true);
    expect(w.yardimAyar(2)).toBe(true); expect(w.yardimAyar(2)).toBe(false);
    const b = w.budgetPerDay();
    expect(b.yardim).toBeCloseTo(w.issiz * 2.4); expect(b.gider - a.gider).toBeCloseTo(b.yardim);
    expect(b.alisveris - a.alisveris).toBeCloseTo(b.yardimDonus); expect(b.yardimDonus).toBeLessThan(b.yardim * 0.2);
    expect(w.refah.deger).toBeGreaterThan(r0);
    w.ekonomiSec(true); expect(w.issiz).toBe(0); expect(w.budgetPerDay().yardim).toBe(0); expect(w.yardimAyar(0)).toBe(false);
    expect(w.refah.parcalar.some((p) => p.id === 'issizlik')).toBe(false);
  }, 60000);

  it('teklif gelir; söz tutulunca fiyatın yarısı geri gelir; geri alınca söz de para da eski hâline döner', () => {
    const w = usta(); w.money = 30_000;
    for (let k = 0; k < 24 * 4 && !w.destek.teklif; k++) gec(w);
    expect(DESTEK.sartli.yapilar).toContain(w.destek.teklif);
    expect(w.sartliCevap(true)).toBe(true); expect(w.sartliCevap(true)).toBe(false);
    w.destek.teklif = 'kutuphane'; w.money = 30_000;
    const y = World.fromSave(JSON.parse(JSON.stringify(w.toSave()))); expect(y.destek).toEqual(w.destek);
    let yer: [number, number] | null = null;
    for (let j = 0; j < w.size && !yer; j++) for (let i = 0; i < w.size && !yer; i++) if (w.canService(i, j, 'kutuphane')) yer = [i, j];
    const g = new GeriAl(); g.before(w);
    expect(w.placeService(...yer!, 'kutuphane')).toBe(true); g.commit(w);
    expect(w.money).toBe(30_000 - HIZMET_FIYAT.kutuphane.fiyat / 2); expect(w.destek.teklif).toBeNull();
    const z = g.undo(w)!; expect(z.money).toBe(30_000); expect(z.destek).toMatchObject({ teklif: 'kutuphane', kabul: true });
  }, 60000);

  it('söz tutulmazsa ceza yok, sonraki teklif geç gelir; geçilen teklif daha erken', () => {
    const w = usta(), S = DESTEK.sartli; const para = () => { w.money = 30_000; };
    const bekle = () => { for (let k = 0; k < 24 * 14 && !w.destek.teklif; k++) { para(); gec(w); } };
    bekle(); w.sartliCevap(true); const g = w.day; for (let k = 0; k < 24 * 5 && w.destek.teklif; k++) { para(); gec(w); }
    expect(w.day - g).toBe(S.yapim); expect(w.destek.sonraki - w.day).toBe(S.ara.tutulmadi);
    expect(w.events.news.some((n) => n.text === M.destek.haberGecti)).toBe(true);
    bekle(); expect(w.sartliCevap(false)).toBe(true); expect(w.destek.sonraki - w.day).toBe(S.ara.gecti);
    DESTEK.acik = false; expect(w.destekVar).toBe(false); expect(w.issiz).toBe(0);
  }, 60000);
});

describe('teşvik ve sonuç kartı (SORULAR 255, 5. adım)', () => {
  afterEach(() => { TESVIK.acik = true; });
  const usta = () => { const w = demo(); w.yardimSec('sim'); w.step(); w.tick = AY; w.ekoBas = -1e9; return w; };

  it('deneme aynı zarla iki kez okunur; fazladan gelenler tahmini düzeltir', () => {
    expect(tesvikDene(0.1, -0.1, 0.3, 0)).toEqual({ olur: true, olurdu: false });
    expect(tesvikDene(0.1, 0.5, 0.3, 0)).toEqual({ olur: true, olurdu: true });
    expect(tesvikDene(0.1, -0.1, 0.3, 40)).toEqual({ olur: true, olurdu: true });
    expect(tesvikDene(0.1, -0.5, 0.3, 0).olur).toBe(false);
    expect([[0, 0], [4, 4], [4, 2], [4, 1]].map(([gelen, olurdu]) => tesvikOgut({ gelen, olurdu }))).toEqual(['yok', 'hic', 'az', 'cok']);
  });

  it('yalnızca seçilen türün vergisi yarıya iner; bina kartlarının toplamı bütçeyle tutar; aynı anda tek teşvik', () => {
    const w = usta(), a = w.budgetPerDay();
    expect(w.tesvikBasla(3, 7)).toBe(false); expect(w.tesvikBasla(2, 0)).toBe(true); expect(w.tesvikBasla(3, 0)).toBe(false);
    const b = w.budgetPerDay();
    expect(b.tesvik).toBeCloseTo(a.sektor[2] * TESVIK.indirim); expect(b.gider - a.gider).toBeCloseTo(b.tesvik); expect(b.gelir).toBeCloseTo(a.gelir);
    let top = 0; for (const x of w.buildings.values()) if (x.zone === 2 && !x.service) top += binaKazanc(w, x)!.isyeri;
    expect(top).toBeCloseTo(a.sektor[2] - b.tesvik, 0);
    const y = World.fromSave(JSON.parse(JSON.stringify(w.toSave()))); expect(y.tesvik).toEqual(w.tesvik);
    expect(yeniGelenler(w)).toEqual([]);
    const d = [...w.buildings.values()].find((x) => x.zone === 2 && !x.service)!; d.level = 1; d.bornTick = w.tick; expect(yeniGelenler(w)).toEqual([d]);
    w.ekonomiSec(true); expect(yeniGelenler(w)).toEqual([]); expect(w.tesvik).toBeNull(); expect(w.budgetPerDay().tesvik).toBe(0);
  }, 60000);

  it('yalnızca seçilen bölgede geçerli; bölge payları bütünü aşmaz', () => {
    const w = usta(), k = [...w.buildings].filter(([, b]) => b.zone === 2 && !b.service).slice(0, 6).map(([x]) => x);
    const no = w.plan.yeni('Çarşı', 0); w.plan.boya(k.map((x) => [x % w.size, Math.floor(x / w.size)] as [number, number]), no);
    const pay = w.tesvikPay(2, no); expect(pay).toBeGreaterThan(0); expect(pay).toBeLessThan(0.5);
    expect(w.tesvikBasla(2, no)).toBe(true); expect(w.tesvikIndirim(k[0], 2)).toBe(TESVIK.indirim);
    expect([...w.buildings.keys()].filter((x) => w.tesvikIndirim(x, 2) > 0).length).toBe(k.length);
  }, 60000);

  it('bir yılda biter, maliyeti birikir, sonuç kalır; geri al teşviki silmez', () => {
    const w = usta(), g = new GeriAl(); g.before(w); w.money += 1; g.commit(w);
    w.tesvikBasla(2, 0); const z = g.undo(w)!; expect(z.tesvik).toEqual(w.tesvik);
    const ay = w.budgetPerDay().tesvik;
    for (let k = 0; k < 24 * 13 && w.tesvik; k++) { w.money = 30_000; w.tick += TICKS_PER_HOUR; saat(w); }
    expect(w.tesvik).toBeNull(); expect(w.tesvikSon!.son - w.tesvikSon!.bas).toBe(12);
    expect(w.tesvikSon!.maliyet).toBeGreaterThan(ay * 6); expect(w.tesvikSon!.maliyet).toBeLessThan(ay * 20);
    expect(w.events.news.some((n) => n.text === M.tesvik.haberBitti)).toBe(true);
    TESVIK.acik = false; expect(w.tesvikVar).toBe(false); expect(w.tesvikBasla(2, 0)).toBe(false);
  }, 60000);
});
