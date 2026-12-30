import { Tile } from '../sim/terrain';
import { Ray } from '../data/raylar';
import type { World } from '../sim/world';
import { OKUL_TATIL } from '../data/zaman';
import { SUS_SIRASI } from '../data/suslar';
import { AracTuru } from '../data/araclar';
import type { SirenTuru } from './sound';

/**
 * Ortam sesi (Not 67): kameranın baktığı yerde ne var? Her şey 0..1.
 * Saf hesap: yalnızca dünyayı okur, ses motoru bundan katman düzeylerini çıkarır.
 */
export interface Ortam {
  /** Görülen alanın ne kadarı su. */
  su: number;
  /** Karaların ne kadarı orman ya da park. */
  doga: number;
  /** Yer üstü tren ya da tramvay ne kadar yakın (1 tam ortada). */
  ray: number;
  /** SORULAR 299: giden tren ne kadar yakın (takırtı); duran tren takırdamaz, tramvay daha hafif. */
  takirti: number;
  /** Görülen alanda vapur iskelesi var mı, ne kadar yakın. */
  vapur: number;
  /** Yükseklik ve uzaklıktan rüzgâr. */
  ruzgar: number;
  /** Not 98: okul bahçesi, park ya da oyun alanında çocuk cıvıltısı (saate ve aya göre; yalnızca yakından). */
  cocuk: number;
  /** Not 98: okul ne kadar yakın (teneffüs zili için; yalnızca yakından, okulun açık olduğu aylarda). */
  okul: number;
}

export const ORTAM_YOK: Ortam = { su: 0, doga: 0, ray: 0, takirti: 0, vapur: 0, ruzgar: 0, cocuk: 0, okul: 0 };

/** Ayarlar: katman tavanları ve aynı anda duyulan sürekli katman sayısı. */
export const ORTAM = {
  /** Aynı anda tam düzeyde en çok kaç sürekli katman (ses kalabalığı olmasın). */
  enCok: 3,
  /** Baskın olmayan katmanın kalan payı. */
  kisik: 0.25,
  tavan: { hum: 0.5, deniz: 0.32, ruzgar: 0.22, yaprak: 0.16, cocuk: 0.3, bocek: 0.5, yagmur: 0.34, takirti: 0.32 },
  /** Tramvay takırtısının trene oranı. */
  tramvayPay: 0.4,
  /** SORULAR 184: ağustos böceği, aylara göre pay (Mart = 0): yazın tam, ilkbahar ve sonbaharda az, kışın yok. */
  bocekAy: [0, 0.2, 0.5, 1, 1, 1, 0.6, 0.2, 0, 0, 0, 0],
  /** Not 98: çocuk sesleri. Saatler oyun saati; aylar AYLAR sırası (Mart = 0). */
  cocuk: {
    okul: ['okul', 'lise'] as string[],
    oyun: ['park', 'basketbol'] as string[],
    sus: 'oyun',
    /** Okul açık saatler ve yaz tatili (Temmuz, Ağustos). */
    okulSaat: [8, 16] as const,
    tatil: OKUL_TATIL,
    /** Parkta çocuklar bu saatlerde; kışın (Aralık-Şubat) daha az. */
    oyunSaat: [9, 19] as const,
    kis: [9, 10, 11],
    kisPay: 0.5,
    /** Yakınlaştırma eşiği: uzak bu değerin altındaysa duyulmaya başlar (0 en yakın). */
    yakin: 0.55,
    /** Teneffüs zili saatleri. */
    zil: [8.5, 10, 11.5, 13, 14.5, 16],
    zilTavan: 0.6,
  },
  /** Ölçüm her kaç karede bir örnek alır (büyük haritada hızlı kalsın). */
  adimBol: 24,
};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/**
 * cx, cz: görüş merkezi (kare), r: görüş yarıçapı (kare), uzak: 0 yakın .. 1 en uzak yakınlaştırma.
 */
export function ortamOlc(w: World, cx: number, cz: number, r: number, uzak: number): Ortam {
  const N = w.size, t = w.terrain.tiles;
  const adim = Math.max(1, Math.floor((2 * r) / ORTAM.adimBol));
  let su = 0, kara = 0, yesil = 0, yuksek = 0, top = 0;
  const r2 = r * r;
  for (let j = Math.max(0, Math.floor(cz - r)); j < Math.min(N, cz + r); j += adim)
    for (let i = Math.max(0, Math.floor(cx - r)); i < Math.min(N, cx + r); i += adim) {
      const dx = i + 0.5 - cx, dz = j + 0.5 - cz;
      if (dx * dx + dz * dz > r2) continue;
      top++;
      const g = t[j * N + i];
      if (g === Tile.Water) { su++; continue; }
      kara++;
      if (g === Tile.Forest) yesil++;
      else if (g === Tile.Rock || g === Tile.Snow) yuksek++;
      else if (w.buildingAt(i, j)?.service === 'park') yesil++;
    }
  // Tren ve tramvay (metro yer altında, duyulmaz): en yakın baş
  let ray = 0, takirti = 0;
  for (const tr of w.railNet.trains) {
    if (tr.kind === Ray.Metro || tr.gizli) continue;
    const [x, z] = w.railNet.pose(tr, 0, 1);
    const y = 1 - Math.hypot(x - cx, z - cz) / r;
    ray = Math.max(ray, y);
    if (tr.wait <= 0) takirti = Math.max(takirti, y * (tr.kind === Ray.Tramvay ? ORTAM.tramvayPay : 1));
  }
  let vapur = 0;
  for (const [a, b] of w.vapurlar)
    for (const k of [a, b]) vapur = Math.max(vapur, 1 - Math.hypot((k % N) + 0.5 - cx, Math.floor(k / N) + 0.5 - cz) / (r * 1.3));
  // Not 98: en yakın okul ve oyun yeri (bina merkezi ya da oyun alanı süsü)
  const C = ORTAM.cocuk;
  let okulY = 0, oyunY = 0;
  const yakinOf = (x: number, z: number) => clamp01(1 - Math.hypot(x - cx, z - cz) / (r * 0.8));
  for (const b of w.buildings.values()) {
    if (!b.service) continue;
    const okul = C.okul.includes(b.service), oyun = C.oyun.includes(b.service);
    if (!okul && !oyun) continue;
    const y = yakinOf(b.i + (b.w ?? 1) / 2, b.j + (b.d ?? b.w ?? 1) / 2);
    if (okul) okulY = Math.max(okulY, y); else oyunY = Math.max(oyunY, y);
  }
  const oyunK = SUS_SIRASI.indexOf(C.sus as never) + 1;
  for (let j = Math.max(0, Math.floor(cz - r)); j < Math.min(N, cz + r); j++)
    for (let i = Math.max(0, Math.floor(cx - r)); i < Math.min(N, cx + r); i++)
      if (w.decor[j * N + i] === oyunK) oyunY = Math.max(oyunY, yakinOf(i + 0.5, j + 0.5));
  const yakin = clamp01((C.yakin - uzak) / C.yakin);
  const saat = w.hour, ay = w.ay;
  const okulAcik = !C.tatil.includes(ay);
  const okulVakti = okulAcik && saat >= C.okulSaat[0] && saat < C.okulSaat[1];
  const oyunVakti = saat >= C.oyunSaat[0] && saat < C.oyunSaat[1] ? (C.kis.includes(ay) ? C.kisPay : 1) : 0;
  const cocuk = Math.max(okulVakti ? okulY : 0, oyunY * oyunVakti) * yakin;
  return {
    cocuk,
    okul: okulAcik ? okulY * yakin : 0,
    su: top ? su / top : 0,
    doga: kara ? yesil / kara : 0,
    // Uzaktan bakınca tren takırtısı duyulmaz, vapur düdüğü kısık duyulur
    ray: clamp01(ray) * (1 - uzak),
    takirti: clamp01(takirti) * (1 - uzak),
    vapur: clamp01(vapur) * (1 - 0.6 * uzak),
    ruzgar: clamp01(Math.pow(uzak, 1.5) + (kara ? (yuksek / kara) * 0.6 : 0)),
  };
}

/** Sürekli katmanların düzeyleri. */
export interface Karisim { hum: number; deniz: number; ruzgar: number; yaprak: number; cocuk: number; bocek: number; yagmur: number; takirti: number }

/**
 * Ortamdan sürekli katman düzeyleri. Yalnızca en baskın `ORTAM.enCok` katman tam duyulur,
 * gerisi kısılır: kalabalık olmasın.
 */
export function ortamKarisim(o: Ortam, s: { cars: number; yakinlik: number; night: boolean; ay?: number; yagmur?: number; firtina?: number }): Karisim {
  const T = ORTAM.tavan, y = s.yakinlik, yag = s.yagmur ?? 0, fir = s.firtina ?? 0;
  const k: Karisim = {
    hum: Math.min(1, s.cars / 150) * T.hum * (0.35 + 0.65 * y),
    deniz: Math.pow(o.su, 0.7) * T.deniz * (0.55 + 0.45 * y) * (1 + 0.5 * fir),
    // Fırtınada (SORULAR 262) rüzgâr her yerde uğuldar
    ruzgar: Math.max(o.ruzgar, 0.9 * fir) * T.ruzgar * (1 + 0.4 * fir),
    yaprak: o.doga * T.yaprak * (0.3 + 0.7 * y) * (s.night ? 0.5 : 1),
    cocuk: Math.pow(o.cocuk, 0.8) * T.cocuk * (s.night ? 0 : 1) * (1 - 0.7 * yag),
    // Yalnızca yaz gecesi; yeşile yaklaşınca artar, açık denizde susar
    bocek: s.night ? (ORTAM.bocekAy[s.ay ?? 0] ?? 0) * T.bocek * (0.35 + 0.65 * o.doga) * (1 - o.su) * (0.3 + 0.7 * y) * (1 - yag) : 0,
    takirti: o.takirti * T.takirti * (0.4 + 0.6 * y),
    yagmur: Math.pow(yag, 0.8) * T.yagmur * (0.55 + 0.45 * y),
  };
  const sira = (Object.keys(k) as (keyof Karisim)[]).sort((a, b) => k[b] - k[a]);
  for (let n = ORTAM.enCok; n < sira.length; n++) k[sira[n]] *= ORTAM.kisik;
  return k;
}

/** Bir ötüşün notası: `t` başlama (sn), `f` → `son` perde kayması, `sure`, `guc` 0..1. */
export interface KusNota { t: number; f: number; son: number; sure: number; guc: number }

/**
 * Kuş ötüşü (SORULAR 182). Eskiden eşit aralıklı, hep aynı perdede kısa bip'lerdi; telefon zili gibi duyuluyordu.
 * Şimdi 2-4 ıslık: perdesi, süresi ve arası her notada değişir, sonuncusu en yumuşak.
 */
export function kusOtus(rand: () => number): KusNota[] {
  const n = 2 + Math.floor(rand() * 3), taban = 1900 + rand() * 900, l: KusNota[] = [];
  let t = 0, yukari = rand() < 0.5;
  for (let k = 0; k < n; k++) {
    const f = taban * (1 + (yukari ? 1 : -1) * (0.12 + rand() * 0.2)), sure = 0.1 + rand() * 0.16;
    l.push({ t, f, son: f * (yukari ? 0.78 + rand() * 0.1 : 1.12 + rand() * 0.16), sure, guc: 1 - (k / n) * 0.5 });
    t += sure + 0.05 + rand() * 0.22;
    yukari = !yukari;
  }
  return l;
}

/** Korna (Not 17, SORULAR 183): görülen yolun tıkanıklığı × yakınlık bu eşiği geçince. */
export const KORNA = { esik: 0.12, enAz: 0.06, ek: 0.07, geceAra: 2.5 };
/** Saf: korna çalacak mı, ne kadar güçlü ve sonraki için en az kaç saniye. Uzaktan bakınca ve açık yolda null. */
export function kornaAyar(sikisiklik: number, yakinlik: number, night: boolean): { guc: number; ara: number } | null {
  const jam = sikisiklik * yakinlik;
  if (jam <= KORNA.esik) return null;
  return { guc: KORNA.enAz + KORNA.ek * jam, ara: (night ? KORNA.geceAra : 1) / Math.min(1, jam * 1.5) };
}

const SIRENLI: [AracTuru, SirenTuru][] = [[AracTuru.Itfaiye, 'itfaiye'], [AracTuru.Ambulans, 'ambulans'], [AracTuru.Polis, 'polis']];
/** SORULAR 299: göreve giden araçların sirenleri, her tür bir kez. 1900'de elektrikli siren yok: çan çalar. Tamir ekibinin sireni yok. */
export function sirenleri(w: World): SirenTuru[] {
  const yolda = new Set<AracTuru>();
  for (const c of w.traffic.cars) if (c.task !== undefined) yolda.add(c.kind);
  const l = SIRENLI.filter(([k]) => yolda.has(k)).map(([, s]) => s);
  return l.length && w.cag === '1900' ? ['zil'] : l;
}
