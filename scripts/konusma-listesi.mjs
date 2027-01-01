// Seslendirme listesi: oyundaki konuşma metinlerini docs/seslendirme/konusmalar.csv dosyasına yazar
// ve src/ses/konusma/ klasöründeki kayıtları denetler (kayıtlı / eksik / eski).
// Çalıştır: npm run konusma
import { createServer } from 'vite';
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';

// Konuşmada okunan metinlerin bulunduğu modüller (araç, bina, harita adları okunmaz)
// 'modül:Ad' yalnızca o dışa aktarımı alır (binalar modülünde yalnızca yoğunluk ipuçları okunur).
const MODULLER = ['binalar:YOGUNLUK', 'metinler', 'gorevler', 'istekler', 'rozetler:ROZETLER', 'rozetler:ROZET_METIN', 'olaylar', 'merkez', 'yatirim', 'ogutler', 'suslar', 'kordon:KORDON_METIN', 'goc', 'mahya:MAHYA_METIN', 'kentMeydani:KENT_MEYDANI_METIN', 'bando:BANDO_METIN', 'firtina:FIRTINA_METIN', 'elektrik:ELEKTRIK_METIN', 'kasaba:KASABA_METIN', 'dugun', 'uzay', 'pazarOtel', 'durakTalep:DURAK_KART_METIN', 'otobuslerim:OTOBUSLERIM_METIN', 'gar:GAR_METIN', 'sefer:SEFER_METIN', 'hizmetler', 'katmanlar', 'su', 'ekonomiUsta:EKONOMI_USTA_METIN', 'karne:KARNE_METIN', 'karne:YARIS_METIN', 'fabrikaEtki:FABRIKA_ETKI_METIN', 'arsa:ARSA_METIN', 'arsa:ARSA_SOZ', 'suYonetim:SU_YONETIM_METIN', 'boru', 'bosBolge', 'vatandas', 'istekYeri:ISTEK_YERI_METIN', 'kargo', 'ogretici', 'menuTanit', 'ogren:TUR_METIN_DURAK', 'ogren:OGREN_METIN', 'ihtiyac', 'ekran', 'refah', 'gemi', 'havalimani', 'mod', 'oyunTuru', 'takvim', 'komsular', 'gunluk', 'takip', 'kisiGun:KISI_GUN_METIN', 'neden', 'mola', 'gise', 'takim', 'tanitim', 'mahalle', 'yollar:TEK_YON_METIN', 'yollar:KATLI_METIN', 'yollar:KAVSAK_PARCA_METIN', 'akademi', 'koy', 'kopruler', 'plan', 'binaKart', 'butceRapor', 'topluTasima', 'organize', 'carsi', 'okulYolu', 'eglenceSemti', 'koruluk', 'otobus', 'yayaUst:YAYA_UST_METIN', 'kredi', 'sehirHaber', 'kaynak', 'foto', 'surus:SURUS_METIN'];
/** Haber spikerinin okuduğu modüller; gerisi rehber (adı .haber ile başlayan alanlar da haber balonunda okunur). */
const HABER = new Set(['olaylar', 'takvim']);
/** Okunmayan alanlar (adlar, renkler, kimlikler). */
const ATLA = /(^|\.)(id|renk|color|tur|tip|model|cls|icon|ikon|kisa|sesler?|dosya|key|hedef)$/i;
/** Okunmayan, yalnızca ekranda duran etiketler (takip kartı başlığı, zincir adımları). */
const EKRANDA = /^ekran\.(HATA|DOSYA)_KART\.|^(fabrikaEtki|arsa)\..*\.ad$|^neden\.NEDEN_KART\.|^suslar\.(TOPLAN|HAZIRLIK)_KART\.|^vatandas\.OYLAMA_KART\.|^suYonetim\.SU_YONETIM_METIN\.gecisKart$|^yatirim\.(YATIRIM|YATIRIM_KART)\.|^metinler\.T\.menu\.(anaEkran$|ayrilan$|dosyaAlt\.)|^metinler\.T\.butce\.gunluk$|^merkez\.(MERKEZ|MERKEZ_KART|YONET|YONET_KART)\.|^uzay\.(ASAMALAR|UZAY|UZAY_KART|FIRLATMA|UYDU_GECIS)\.|^uzay\.UYDU_RENK\..*\.renk$|^uzay\.UZAY_METIN\.renkSec$|^dugun\.DUGUN_METIN\.(gunluk|ikon)$|^boru\.BORU_KART\.|^foto\.FOTO_KART\.|^ogretici\.OGRETICI_METIN\.yeniden$|^menuTanit\.MENU_TANIT_KART\.|^takim\.(SPORLAR|SPOR_SIRASI|TAKIM_KART|GUC_SIRASI|TAKIM_GUC|TAKIM_MAC|TAKIM_DESTEK|TAKIM_KUPA|TAKIM_NESE)\.|^oyunTuru\.(OYUN_TURLERI|OYUN_TURU)\.|^oyunTuru\.TUR_METIN\.(soru|onerilen)$|^mahalle\.MAHALLE_METIN\.(goster|gizle)$|^goc\.GOC_METIN\.gunluk|^mahya\.MAHYA_METIN\.gunluk|^bando\.BANDO_METIN\.gunluk|^kaynak\.KAYNAK_KART\.|^istekler\.(ISTEK_SIRASI|YONETICI)\.|^olaylar\.OLAY_TURLERI\.|^kredi\.KREDI\.|^kredi\.KREDI_METIN\.(dugme|alinan|aylik|toplam|pay|al|ode|taksitSatir|kaldi|nufusKilit)$|^metinler\.T\.gorev\.(istek|yonetici)$|^metinler\.T\.bul\.|^organize\.ORGANIZE_KART\.|^carsi\.(CARSI|CARSI_KART)\.|^okulYolu\.OKUL_YOLU(_KART)?\.|^eglenceSemti\.EGLENCE_SEMTI(_KART)?\.|^koruluk\.KORULUK(_KART)?\.|^koy\.KOY_(KART|IHTIYAC)\.|^binaKart\.BINA_RENK_METIN\.dugme$|\.renk$|^binaKart\.BINA_KART\.(ekran|isaret|koyIsaret)|^topluTasima\.TOPLU_METIN\.(baslik|yeter|goster|gunDugme|gunOnce|gunSuruyor|gunBekle)$|^butceRapor\.(KALEMLER|BAKIM_KALEMI)\.|^butceRapor\.BUTCE_NEDEN\.baslik$|^butceRapor\.RAPOR_METIN\.(dugme|baslik|alt|buAy|enCok|son|eksi|arti)$|^plan\.PLAN_METIN\.(yeniBaslik|yeni|silgi|kendi|kendiYer|tamam|vazgec|renk|kartBaslik|hepsi|gizle|nufus|is|eksik|tamam2|evYok|git|adDegis|sil|bos)$|^rozetler\.ROZETLER\.\w+\.ipucu$|^rozetler\.ROZET_METIN\.(dugme|kilitli|sonraki|enUst)$|^gise\.GISE_METIN\.(baslik|kademe\.\d+)$|^mola\.MOLA_METIN\.(goz|devam|ayarBaslik|ad\.\d+|aciklama|kilitli)$|^refah\.ERISIM_METIN\.(goster|ikon)|^takip\.TAKIP_METIN\.|^neden\.KUMBARA_METIN\.(gelen|giden)$|\.zincir\.adimlar\.\d+$/;

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
try {
  const { Speech } = await server.ssrLoadModule('/src/audio/speech.ts');
  const { konusmaIzi, dosyaIzi } = await server.ssrLoadModule('/src/audio/konusmaKimlik.ts');
  const rows = new Map(); // iz → satır
  const degisken = [];
  const seen = new Set();
  const walk = (v, yer, kim) => {
    if (v === null || v === undefined) return;
    if (typeof v === 'function') { degisken.push(yer); return; }
    if (typeof v === 'string') {
      if ((ATLA.test(yer) && yer !== 'kopruler.KOPRU_METIN.kisa') || EKRANDA.test(yer) || v.startsWith('#') || /^[a-z0-9_.\-/]+$/.test(v) || /^[a-z]+[A-Z][A-Za-z]*$/.test(v)) return;
      // {n} gibi yer tutucular oyunda sayıyla değişir: o cümle kayda uygun değil
      if (/\{\w+\}/.test(v) || v.startsWith(' · ')) { degisken.push(yer); return; }
      if (/\.haber[^.]*$/.test(yer)) kim = 'haber';
      const temiz = Speech.clean(v);
      if (!/\p{L}{2}/u.test(temiz)) return;
      const iz = konusmaIzi(temiz);
      const r = rows.get(iz);
      if (r) { r.yerler.push(yer); return; }
      rows.set(iz, { iz, temiz, yerler: [yer], kim });
      return;
    }
    if (typeof v !== 'object' || seen.has(v)) return;
    seen.add(v);
    // İsimli komşu kendi sesiyle konuşur (sesi: rehber/haber)
    if (v.sesi === 'rehber' || v.sesi === 'haber') kim = v.sesi;
    for (const [k, x] of Object.entries(v)) walk(x, `${yer}.${k}`, kim);
  };
  for (const girdi of MODULLER) {
    const [m, yalniz] = girdi.split(':');
    const mod = await server.ssrLoadModule(`/src/data/${m}.ts`);
    for (const [name, v] of Object.entries(mod)) if (!yalniz || name === yalniz) walk(v, `${m}.${name}`, HABER.has(m) ? 'haber' : 'rehber');
  }

  // Kayıtlar
  let files = [];
  try { files = readdirSync('src/ses/konusma').filter((f) => dosyaIzi(f)); } catch { /* klasör yok */ }
  const kayitli = new Set(files.map((f) => dosyaIzi(f)));
  const eski = files.filter((f) => !rows.has(dosyaIzi(f)));

  const slug = (yer) => yer.replace(/[^A-Za-z0-9.]+/g, '-').slice(0, 60);
  const list = [...rows.values()].sort((a, b) => a.yerler[0].localeCompare(b.yerler[0]));
  const esc = (s) => `"${String(s).replace(/"/g, '""')}"`;
  const csv = ['durum,dosya,metin,konusmaci,yer'];
  for (const r of list) {
    csv.push([kayitli.has(r.iz) ? 'kayitli' : 'eksik', `${slug(r.yerler[0])}_${r.iz}.mp3`, r.temiz, r.kim, r.yerler.join(' ')].map(esc).join(','));
  }
  mkdirSync('docs/seslendirme', { recursive: true });
  writeFileSync('docs/seslendirme/konusmalar.csv', '﻿' + csv.join('\n') + '\n'); // BOM: Excel Türkçe harfleri doğru açsın
  writeFileSync('docs/seslendirme/degisken.txt', [
    '# Sayı ya da ad içeren, kaydı olamayan metinler (tarayıcı sesiyle okunur).',
    '# Kayıtlı olsun isteniyorsa metin sabit cümleye çevrilmeli.',
    ...degisken,
  ].join('\n') + '\n');
  const done = list.filter((r) => kayitli.has(r.iz)).length;
  console.log(`Metin: ${list.length} · kayıtlı: ${done} · eksik: ${list.length - done} · değişken (kayıtsız): ${degisken.length}`);
  if (eski.length) console.log(`Eskimiş kayıt (metni değişmiş, kullanılmıyor): ${eski.length}\n  ${eski.join('\n  ')}`);
} finally {
  await server.close();
}
