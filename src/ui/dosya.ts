import { World } from '../sim/world';
import { SAVE_VERSION, type SaveData } from '../sim/save';
import { HARITALAR } from '../data/haritalar';
import { DOSYA_KART, DOSYA_OGRET } from '../data/ekran';

/**
 * Şehir dosyası (Not 49): kayıt tarayıcı deposundan ayrı, cihazda dosya olarak saklanabilsin
 * (iPad'de Dosyalar uygulaması, bilgisayarda İndirilenler). Başka cihaza taşınabilir.
 * Biçim: { oyun: 'minik-sehir', dosya: 1, ad?, kayit: SaveData }. Hata ayıklamada K ile indirilen ham kayıt da açılır.
 */
export const DOSYA_SURUM = 1;
const OYUN = 'minik-sehir';

export interface SehirDosyasi {
  oyun: typeof OYUN;
  dosya: number;
  ad?: string;
  kayit: SaveData;
}

export function dosyaYap(kayit: SaveData, ad?: string): string {
  const d: SehirDosyasi = { oyun: OYUN, dosya: DOSYA_SURUM, ...(ad ? { ad } : {}), kayit };
  return JSON.stringify(d);
}

/** Dosya sisteminde sorun çıkarmayan harfler. */
function temizAd(ad: string | undefined): string {
  const tr: Record<string, string> = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', Ç: 'C', Ğ: 'G', İ: 'I', Ö: 'O', Ş: 'S', Ü: 'U' };
  return (ad ?? '').replace(/[çğıöşüÇĞİÖŞÜ]/g, (c) => tr[c]).replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30);
}

/** Dosya adı: şehrin adı (ya da "sehrim") + gün. */
export function dosyaAdi(ad: string | undefined, gun: number): string {
  return `minik-sehir-${temizAd(ad) || 'sehrim'}-gun${gun}.json`;
}

/** Fotoğraf dosyasının adı (SORULAR 206, 3. adım): şehir + ay ve yıl; çiftte iki yıl. */
export function fotoDosyaAdi(ad: string, ...tarih: (string | number)[]): string {
  const a = temizAd(ad).toLowerCase().replace(/^minik-sehir-?/, ''); // şehrin adı değişmemişse iki kez yazmasın
  return ['minik-sehir', a, ...tarih.map((t) => temizAd(String(t)).toLowerCase())].filter(Boolean).join('-') + '.jpg';
}

/** JPEG veri adresi → dosya içeriği (saf). */
export function veriBlob(veri: string): Blob {
  const b = atob(veri.slice(veri.indexOf(',') + 1)), d = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) d[i] = b.charCodeAt(i);
  return new Blob([d], { type: 'image/jpeg' });
}

/** En büyük şehir dosyası (bayt). En kalabalık şehir 1 MB'yi geçmiyor. */
export const DOSYA_SINIR = 20_000_000;

/**
 * Dosyadaki şehri oyuna vermeden önce ayrı bir kopyada kısa süre çalıştır: açılıp hemen sonra
 * hata veren dosya, oyuncunun şehrinin yerine geçmeden reddedilir. Bozuksa hata atar.
 */
export function dosyaProva(k: SaveData): void {
  const w = World.fromSave(JSON.parse(JSON.stringify(k)) as SaveData);
  for (let i = 0; i < 160; i++) w.step(); // bir oyun saati: para hesabı da geçsin
  const s = w.toSave();
  if (!Number.isFinite(s.tick) || !Number.isFinite(s.money ?? 0)) throw new Error('Şehir çalışmadı');
}

const HATIRLA = 'minik-sehir:dosya-hatirla';
let sonAn = 0; // depo kapalıysa bu oturum için
/** Dosyaya kaydedildi ya da hatırlatma gösterildi: sayaç baştan. */
export function dosyaHatirlandi(simdi: number): void {
  sonAn = simdi;
  try { localStorage.setItem(HATIRLA, String(simdi)); } catch { /* depo kapalı ya da dolu */ }
}
/** Şehri dosyada saklamayı hatırlatma zamanı mı (SORULAR 326). */
export function dosyaHatirlat(nufus: number, simdi: number): boolean {
  if (!DOSYA_OGRET.acik || nufus < DOSYA_OGRET.nufus) return false;
  let son = sonAn;
  try { son = Math.max(son, Number(localStorage.getItem(HATIRLA)) || 0); } catch { /* depo kapalı */ }
  if (son > simdi) son = 0; // cihazın saati geri alınmış
  return simdi - son >= DOSYA_OGRET.gun * 86_400_000;
}
/** Kaydet → dosya → aç: üç adım (menüde ve hatırlatma kartında aynı çizim). */
export const dosyaAdimlari = (): string => `<ol class="dosyaadim">${DOSYA_KART.adimlar.map(([ikon, ad]) => `<li><span>${ikon}</span><b>${ad}</b></li>`).join('')}</ol>`;

/** Dosyayı oku ve denetle. Bozuk, başka oyunun ya da yeni sürümün dosyasıysa nedenini döndürür. */
export function dosyaOku(metin: string): { kayit: SaveData } | { hata: 'bozuk' | 'yabanci' | 'yeni' } {
  if (metin.length > DOSYA_SINIR) return { hata: 'bozuk' };
  let d: unknown;
  try { d = JSON.parse(metin); } catch { return { hata: 'bozuk' }; }
  if (!d || typeof d !== 'object') return { hata: 'bozuk' };
  const o = d as Partial<SehirDosyasi> & Partial<SaveData>;
  // Sarmalı dosya ya da ham kayıt (K tuşu)
  const k = (o.oyun === OYUN ? o.kayit : o.oyun === undefined && 'heights' in o ? o : null) as Partial<SaveData> | null | undefined;
  if (!k) return { hata: o.oyun !== undefined && o.oyun !== OYUN ? 'yabanci' : 'bozuk' };
  if (typeof o.dosya === 'number' && o.dosya > DOSYA_SURUM) return { hata: 'yeni' };
  if (typeof k.v !== 'number' || typeof k.seed !== 'number' || typeof k.size !== 'number' || typeof k.heights !== 'string' || typeof k.tiles !== 'string' || !(k.map && k.map in HARITALAR)) return { hata: 'bozuk' };
  if (k.v > SAVE_VERSION) return { hata: 'yeni' };
  if (k.v < 1) return { hata: 'bozuk' };
  return { kayit: k as SaveData };
}

/** Metni ya da hazır içeriği dosya olarak cihaza ver (tarayıcı indirmesi; iPad'de "Dosyalar'a kaydet" sorar). */
export function dosyaIndir(metin: string | Blob, ad: string): void {
  const blob = metin instanceof Blob ? metin : new Blob([metin], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = ad;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

/** Dosya seçtir ve metnini ver (vazgeçilirse çağrılmaz). */
export function dosyaSec(cb: (metin: string) => void): void {
  // iPad Safari: sayfaya eklenmemiş seçicide "change" olayı bazen hiç gelmez; görünmez olarak eklenir, sonra kaldırılır.
  // Süzgeç (accept) yok: iOS bazı .json dosyalarını gri gösterebiliyor; yanlış dosya seçilirse dosyaOku nedenini söyler.
  const input = document.createElement('input');
  input.type = 'file';
  input.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
  document.body.appendChild(input);
  input.addEventListener('change', () => {
    const f = input.files?.[0];
    input.remove();
    if (!f) return;
    if (f.size > DOSYA_SINIR) { cb(''); return; } // okumadan reddet (telefonun belleği)
    // Eski Safari'de File.text() yok: FileReader ile oku
    const r = new FileReader();
    r.onload = () => cb(typeof r.result === 'string' ? r.result : '');
    r.onerror = () => cb('');
    r.readAsText(f);
  }, { once: true });
  input.click();
}

/**
 * Kayıtların korunma durumu (Not 49):
 * 'kalici': tarayıcı depoyu kendiliğinden silmeyecek; 'anaEkran': iPad/iPhone Safari'de sekmede açık,
 * ana ekrana eklenirse korunur; 'bilinmiyor': izin verilmedi ya da tarayıcı söylemiyor.
 */
export type Koruma = 'kalici' | 'anaEkran' | 'bilinmiyor';

export async function korumaIste(): Promise<Koruma> {
  const nav = navigator as Navigator & { standalone?: boolean };
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const anaEkranda = nav.standalone === true || matchMedia('(display-mode: standalone)').matches;
  let kalici = false;
  try {
    kalici = (await navigator.storage?.persisted?.()) ?? false;
    if (!kalici) kalici = (await navigator.storage?.persist?.()) ?? false;
  } catch { /* desteklenmiyor */ }
  if (ios && !anaEkranda) return 'anaEkran';
  return kalici || anaEkranda ? 'kalici' : 'bilinmiyor';
}
