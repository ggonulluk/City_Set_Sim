import { ekmekUretim, sehirSatis } from './sim/kaynak';
import type { TesvikGorunum, DestekGorunum, BirikimGorunum, TicaretGorunum } from './ui/ekonomiKart';
import type { ButceGun } from './sim/vergi';
import { DURGUN_IZ, BIRIKIM, DESTEK, TESVIK, EKONOMI_USTA_KART, type TesvikSektor, EKONOMI_USTA, EKONOMI_USTA_METIN } from './data/ekonomiUsta';
import { dalga, dalgaDurum, birikimOgut, kiralikDukkanlar, destekOgut, tesvikOgut, yeniGelenler, dunyaFiyat, ekoOgut, hibeIyi, ticaretOgut } from './sim/ekonomiUsta';
import { ANMA } from './data/anma';
import { walkPay } from './render/figures';
import { terasIsabet } from './render/teras';
import { toplanmaAlani } from './sim/toplanma';
import { GAR_METIN } from './data/gar';
import { TAKIM_ADLARI, TAKIM_METIN, TAKIM_NESE } from './data/takim';
import { merkezOf, rampaBilgi, rampaOlan, uzayBasla, uzayBilgi, uzayFirlat, uzayRenk, type RampaBilgi, type UzayBilgi } from './sim/uzay';
import { FIRLATMA, UYDU_RENK, UZAY_KART, UZAY_METIN } from './data/uzay';
import { FirlatmaView } from './render/firlatmaView';
import { UyduView } from './render/uyduView';
import { gucAraci, takimAdi, takimBilgi, takimDestekle, takimListesi } from './sim/takim';
import { GISE_METIN } from './data/gise';
import { YAYA_UST, YAYA_UST_METIN } from './data/yayaUst';
import { asansorOlur, yayaUstBagsiz, yayaZemin } from './sim/yayaUst';
import { enYakinKare, kasabaSonuc, kasabaYap, type KasabaSonuc, koyBilgi, koyYerleri, type KoyBilgi } from './sim/koy';
import { KOPRU_METIN, KOPRU_YOL } from './data/kopruler';
import { KOY, KOY_KART, KOY_METIN, type KoyIhtiyacId } from './data/koy';
import type { Parca } from './sim/roadPieces';
import { SU } from './data/su';
import { SU_YONETIM, SU_YONETIM_KART, SU_YONETIM_METIN } from './data/suYonetim';
import { depoCatilari, depoYeri, type DepoCati } from './sim/depoCati';
import { dereOrani } from './sim/suYonetim';
import { KATLI_METIN, KAVSAK_PARCA_METIN, TEK_YON, TEK_YON_METIN } from './data/yollar';
import { etiketSec, mahalleAdi, mahalleler, type Mahalle } from './sim/mahalle';
import { MAHALLE_OLCUT, MAHALLE_SIRASI } from './data/mahalle';
import { ISTEK, YONETICI, OTOBUSLER } from './data/istekler';
import { GOREV_GEC } from './data/gorevler';
import { durakEylem } from './sim/durak';
import { durakSonuc } from './sim/otobus';
import { OTOBUS, OTOBUS_METIN } from './data/otobus';
import { iskeleNeden } from './sim/iskeleNeden';
import { ISKELE_METIN, TOPLU, TOPLU_METIN } from './data/topluTasima';
import { TekKart } from './ui/tekKart';
import { BOLGE_TAHMIN, CAG_SECIM, sonrakiCag, type Cag } from './data/binalar';
import { ustGecitIsabet } from './sim/ustGecitSec';
import type { Yas } from './data/yas';
import { OYUN_TURU, turOf, turSozu, yasTuru, type OyunTuru } from './data/oyunTuru';
import { eskiYardim, loadGolge, loadGrafik, loadHava, loadMola, loadYas, loadYonet, saveGolge, saveGrafik, saveHava, saveYas, saveYonet } from './ui/ayarlar';
import { type Yardim } from './data/eylem';
import * as THREE from 'three';
import { gorunur, gorusAyarla } from './render/gorus';
import { LOD, lodUzak } from './render/lod';
import { World, Zone, Junction, isikli, TICKS_PER_SECOND, TICKS_PER_HOUR, type Building } from './sim/world';
import { tileAt, tileSlope, isBuildable } from './sim/terrain';
import { Stage } from './render/stage';
import { CameraRig } from './render/camera';
import { InputController } from './render/input';
import { TerrainView } from './render/terrainView';
import { CityView, COL as CITY_COL } from './render/cityView';
import { BuildingView } from './render/buildingView';
import { CarView } from './render/carView';
import { JunctionView } from './render/junctionView';
import { IconView } from './render/iconView';
import { DecorView } from './render/decorView';
import { Highlight } from './render/highlight';
import { GeriAl } from './sim/undo';
import { RailView } from './render/railView';
import { CableView } from './render/cableView';
import { VapurView } from './render/vapurView';
import { BarajView } from './render/barajView';
import { GemiView } from './render/gemiView';
import { UcakView } from './render/ucakView';
import { TarimView } from './render/tarimView';
import { InekView } from './render/inekView';
import { GarajView } from './render/garajView';
import { KuleSaatiView } from './render/kuleSaatiView';
import { ParkView } from './render/parkView';
import { lambaSar } from './render/lambaIsik';
import { OlayView } from './render/olayView';
import { SuView } from './render/suView';
import { SahneView } from './render/sahneView';
import { KediIzView } from './render/kediIzView';
import { MevsimIzView } from './render/mevsimIzView';
import { AcilirView } from './render/acilirView';
import { MacIsikView } from './render/macIsikView';
import { MahyaView } from './render/mahyaView';
import { LevhaView } from './render/kiralikView';
import { MeydanView } from './render/meydanView';
import { BandoView } from './render/bandoView';
import { BANDO_METIN } from './data/bando';
import { bandoCalar, bandoGucu, bandoMeydani } from './sim/bando';
import { KORDON, KORDON_METIN } from './data/kordon';
import { kordonHal } from './sim/kordon';
import { KENT_MEYDANI_METIN } from './data/kentMeydani';
import { kentMeydani } from './sim/kentMeydani';
import { AsmaIsikView } from './render/asmaIsikView';
import { PlanView } from './render/planView';
import { ArsaView } from './render/arsaView';
import { ArsaYapiView, arsaKapi } from './render/arsaYapi';
import { ArsaKart, arsaRedSoz } from './ui/arsaKart';
import { ARSA, ARSA_SOZ, ARSA_YAPI } from './data/arsa';
import { BoruView } from './render/boruView';
import { BORU, BORU_KART, BORU_METIN, suYapisiMi } from './data/boru';
import { damlaSuresi, damlaYolu, yolNokta } from './sim/boru';
import { PLAN, PLAN_HAZIR, PLAN_METIN, PLAN_UYUM } from './data/plan';
import { uyumsuzBolge } from './sim/plan';
import { ORGANIZE, ORGANIZE_KART, ORGANIZE_METIN } from './data/organize';
import { CARSI, CARSI_KART, CARSI_METIN } from './data/carsi';
import { OKUL_YOLU_KART, OKUL_YOLU_METIN } from './data/okulYolu';
import { EGLENCE_SEMTI, EGLENCE_SEMTI_KART, EGLENCE_SEMTI_METIN } from './data/eglenceSemti';
import { KORULUK, KORULUK_KART, KORULUK_METIN } from './data/koruluk';
import { turizm } from './sim/refah';
import { bolgeBilgi, type BolgeBilgi } from './sim/planBilgi';
import { TakvimView } from './render/takvimView';
import { NedenView } from './render/nedenView';
import { RotaView, type RotaCizgi } from './render/rotaView';
import { MerkezKart, kazancSoz, sorSoz, type MerkezIsaret } from './ui/merkezKart';
import { MerkezOda, PencereOlcum, pencereCagri } from './ui/merkezOda';
import { buildMerkezSehir } from './sim/merkezSehir';
import { GorevMerkezi, karneOzet, type Cagri, type Evre } from './sim/merkez';
import { YatirimView } from './render/yatirimView';
import type { KopruYeri, YatirimYeri } from './sim/yatirim';
import { YATIRIM, YATIRIM_METIN } from './data/yatirim';
import { planciKati, yatirimKazanci } from './sim/yatirim';
import { rozetOku, rozetYaz, yatirimOku, yatirimYaz } from './ui/yatirimDepo';
import { CAGRILAR, MERKEZ_KART, MERKEZ_METIN, MERKEZ_ODA, SEHIR_SAHNE, YONET, YONET_METIN } from './data/merkez';
import { SehirYonetim } from './sim/yonetim';
import { nedenAt } from './sim/neden';
import { NEDEN_AYAR, NEDEN_KART, NEDEN_METIN } from './data/neden';
import { ERISIM_METIN, type ErisimOge } from './data/refah';
import { erisimAlani, evEksik } from './sim/refah';
import { EKRAN_MOLA, MOLA_METIN } from './data/mola';
import { molaAdim, yeniMola } from './ui/ekranMola';
import { HaftaDepo } from './ui/haftaDepo';
import { yasananlar, yeniYasanan, type Sayac } from './sim/hafta';
import { MOD_METIN } from './data/mod';
import { AnimalView } from './render/animalView';
import { GocView } from './render/gocView';
import { GOC_METIN } from './data/goc';
import { BikeView } from './render/bikeView';
import { SURUS, SURUS_KART, SURUS_METIN } from './data/surus';
import { okTusu, Surus, surulur, surusSart, turKur } from './sim/surus';
import { SurusView } from './render/surusView';
import { SurusKart, type SurusOk } from './ui/surusKart';
import { BALIK_METIN, KORDON_SUS, SUSLAR, susVar, TERAS_METIN, TOPLAN, TOPLAN_METIN, TOPLANMA, TOPLANMA_METIN, toplanmaKart } from './data/suslar';
import { TANITIM, type TanitimId } from './data/tanitim';
import { cornerHeight, deckHeightAt } from './sim/terrain';
import { DUGUN_METIN } from './data/dugun';
import { TAKIP_AYAR, type TakipAmac } from './data/takip';
import { GUN_AMAC, GUN_IKON, KISI_GUN, KISI_GUN_KART } from './data/kisiGun';
import { KisiGun } from './sim/kisiGun';
import type { AracTuru } from './data/araclar';
import { aracKonum, enYakinAday, ilerlemeOf, takipKart, yayaKonum, type Takip } from './sim/takip';
import type { Car, Pose } from './sim/traffic';
import { AO_AYAR, PostFX } from './render/post';
import { lockMask, smoothSteps } from './render/smoothTerrain';
import { AutoQuality, detectQuality, gfx, gfxFor, GRAFIK_DUZEY, startLevel, type Grafik } from './render/quality';
import { daylight, weatherIcon, withWeather } from './render/daylight';
import { WeatherView } from './render/weatherView';
import { KAPSAM_KAR, mevsimUni } from './render/mevsimBoya';
import { islakUni } from './render/islakYol';
import { islaklikAdim } from './sim/hava';
import { mevsimGorunum } from './data/mevsim';
import type { Hava } from './sim/hava';
import { AYLAR, GUN } from './data/zaman';
import { anmaAni, onemliGun } from './data/takvim';
import { kalanAna, krediBilgi } from './sim/kredi';
import { Hud, toolCursor, type GunlukGorunum, type RaporGorunum } from './ui/hud';
import { KALEMLER, RAPOR, RAPOR_METIN } from './data/butceRapor';
import { gosterilecek, raporOzet } from './sim/butceRapor';
import { gerideKalan, surenYil } from './sim/karne';
import { ayniYaris, yarisOku, yarisYaz, type Rakip } from './sim/yaris';
import { KARNE, YARIS, YARIS_METIN } from './data/karne';
import type { KarneGorunum } from './ui/karneKart';
import { TAKVIM } from './data/takvim';
import { GUNLUK, GUNLUK_METIN, gunlukSelam } from './data/gunluk';
import { ToolController, ZONE_OF, type ToolId } from './ui/tools';
import { EditTool } from './ui/editTool';
import { HIZMET_FIYAT, kilitNufus, type Mod } from './data/ekonomi';
import { T, TASI_ETIKET } from './data/metinler';
import { BOS_BOLGE, BOS_IKON, BOS_METIN } from './data/bosBolge';
import { bosSimgeler } from './sim/bosBolge';
import { ihtiyacAt } from './sim/ihtiyac';
import { BINA_AD } from './data/katmanlar';
import { cetele, ceteleKare } from './sim/cetele';
import { bakimIndirimi, bolgeIster, ogeBilgileri } from './sim/bilgi';
import { digerBilgileri, yolGideri } from './sim/bilgiDiger';
import { CETELE_BOLGE, CETELE_METIN, type CeteleTur } from './data/cetele';
import { OTEL_METIN, PAZAR_METIN } from './data/pazarOtel';
import { CEKIM } from './data/cekim';
import { ELEKTRIK_KART } from './data/elektrik';
import { elektrikPayi } from './sim/elektrik';
import { oteller, pazarMusteri, pazarUrun } from './sim/pazarOtel';
import { IHTIYAC_ACIKLAMA } from './data/ihtiyac';
import { gorunenOy, oylamaAlani, oylamaYeri, oyVer, vergiNereye } from './sim/vatandas';
import { OYLAMA } from './data/vatandas';
import { ISTEK_YERI, ISTEK_YERI_METIN } from './data/istekYeri';
import { istekYeri, yerOrtasi } from './sim/istekYeri';
import { barajAlani, barajYeri, suKarti, type SuKarti } from './sim/suTahmin';
import { OylamaView } from './render/oylamaView';
import { VERGI_KALEM } from './data/vatandas';
import { HARITA_BOYU, haritaBoyu, HARITALAR, HARITA_TURLERI, type MapType } from './data/haritalar';
import { Menu } from './ui/menu';
import { buildDemoCity } from './sim/demo';
import { EKIPLER, EKIP_METIN, KOMSU_METIN, KEDI_METIN, OLAYLAR, YAPRAK_OLAY, olayTanimi } from './data/olaylar';
import type { Olay } from './sim/events';
import { KARGO, KARGO_METIN } from './data/kargo';
import type { SaveData } from './sim/save';
import { Baslangic, type DevamBilgi } from './ui/baslangic';
import { EkranKaybi } from './ui/ekranKaybi';
import { dosyaAdimlari, dosyaHatirlandi, dosyaHatirlat, dosyaAdi, dosyaIndir, dosyaOku, dosyaProva, dosyaSec, dosyaYap, korumaIste } from './ui/dosya';
import { cagaGore, GIDA, TAZE, HIZMETLER, KAPSAM_BILGI, hizmetAd, hizmetIkon, hizmetVar, gercekYerde, IKONIK_METIN, type HizmetId as HizmetIdT, IHTIYAC_BILGI, IHTIYAC_LISTESI, type Ihtiyac, type Kapsam } from './data/hizmetler';
import { RAY, RAYLAR, TELEFERIK, VAPUR, type RayTuru } from './data/raylar';
import type { Train } from './sim/rail';
import { durakKare, durakTuru, ISKELE } from './sim/yolcu';
import { hatNokta, vapurMu } from './sim/vapur';
import { deleteSave, kayitNedeni, kayitVar, otoAyir, readMeta, readSave, writeSave, type KayitNeden, type SlotId } from './ui/storage';
import { HataKoruma, uyariKarti } from './ui/hataKoruma';
import { OLCUM } from './data/olcum';
import { DUZEY_GECIS, DuzeyGecis } from './render/duzeyGecis';
import { DOSYA_KART, DOSYA_METIN, DOSYA_OGRET, HATA_KART, HATA_KORUMA, HATA_METIN } from './data/ekran';
import { SoundEngine, type Efekt } from './audio/sound';
import { ortamOlc, ORTAM_YOK, sirenleri, type Ortam } from './audio/ortam';
import { MenuTanit } from './ui/menuTanit';
import { Tur, bitenTurlar } from './ui/tur';
import { OgrenKart } from './ui/ogrenKart';
import { DurakKart, durakCumle, type DurakKartVeri } from './ui/durakKart';
import { DURAK_TALEP } from './data/durakTalep';
import { OTOBUSLERIM, OTOBUSLERIM_METIN } from './data/otobuslerim';
import { otobusBilgi } from './sim/otobuslerim';
import { OtobusKart } from './ui/otobusKart';
import { onlemEylem } from './sim/suBasan';
import { FirtinaKart, firtinaVeri } from './ui/firtinaKart';
import { KasabaKart, durakSoz } from './ui/kasabaKart';
import { KASABA } from './data/kasaba';
import { FIRTINA_KART, FIRTINA_METIN } from './data/firtina';
import { FOTO, FOTO_METIN } from './data/foto';
import { uyduKamera, FotoAlbum, ciftYeri, fotoKesim, type FotoKamera, type YeniFoto } from './ui/foto';
import { FotoKart } from './ui/fotoKart';
import { OGREN_METIN } from './data/ogren';
import { Ogretici, ogreticiBitti, type OgreticiDurum } from './ui/ogretici';
import { Ders, type DersDurum } from './ui/ders';
import type { AkademiId, DersHedef } from './data/akademi';
import { agacliKare, enSikOrman, ormanYeri } from './sim/orman';
import { kayitliSesler, Speech } from './audio/speech';
import { SES_METIN, type OkuTur } from './data/ses';
import { komsuKartlari } from './sim/komsular';
import { kaynakBilgi } from './sim/kaynak';
import { kurulanlar, siradaki } from './sim/bul';
import { binaBilgi } from './sim/binaBilgi';
import { BINA_RENK, BINA_RENK_METIN, BINA_KART } from './data/binaKart';
import { gercekKareler } from './sim/yerIpucu';
import { ipucuSaydi, loadSoundSettings, secimOkunacak, SoundPanel } from './ui/soundPanel';
import { AdvisorPanel } from './ui/advisorPanel';
import { ogutEylem, trafficAdvice, type Ogut } from './sim/advisor';
import { DANISMAN, DAR_YOL } from './data/ogutler';
import { KILITLER } from './data/ekonomi';

const params = new URLSearchParams(location.search);
let debug = params.has('debug');

/** Yeni harita için tohum. Simülasyonun dışında olduğu için tarayıcının rastgele üreteci kullanılabilir. */
const randomSeed = () => crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000;

const quality = detectQuality();
const stage = new Stage(document.getElementById('game')!, quality);
const rig = new CameraRig();
const input = new InputController(stage.renderer.domElement, rig);
const raycaster = new THREE.Raycaster();
// ?kalite=yuksek otomatik düşürmeyi kapatır (ekran görüntüsü testleri için).
// Grafik ayarı (ayarlar menüsü): düzey 0 düşük, 1 orta, 2 yüksek; yalnızca görüntüyü değiştirir.
function applyQuality(level: number): void {
  // Orta ↔ Yüksek ve gölge aç/kapat: programlar eski düzey çizilirken hazırlanır, sonra geçilir (SORULAR 324: telefonda 4,5 sn donma)
  const yeniGolge = gfxFor(level, quality).shadows && golge;
  if (DUZEY_GECIS.acik && duzeyGecis && ((level >= 2) !== (gfx.level >= 2) || yeniGolge !== stage.sun.castShadow)) {
    duzeyGecis.basla(level >= 2, yeniGolge, performance.now(), () => { duzeyUygula(level); autoQuality.reset(); });
    return;
  }
  duzeyGecis?.birak();
  duzeyUygula(level);
}
/** İlk kare çizilince kurulur: açılışta beklenecek eski görüntü yok. */
let duzeyGecis: DuzeyGecis | null = null;
function duzeyUygula(level: number): void {
  const g = gfxFor(level, quality);
  stage.renderer.setPixelRatio(g.pixelRatio);
  stage.sun.castShadow = g.shadows && golge;
  if (stage.sun.shadow.mapSize.x !== g.shadowMapSize) {
    stage.sun.shadow.mapSize.set(g.shadowMapSize, g.shadowMapSize);
    stage.sun.shadow.map?.dispose();
    stage.sun.shadow.map = null;
  }
  stage.renderer.shadowMap.needsUpdate = true;
  gfx.level = level; gfx.walk = g.walk; gfx.crowd = g.crowd;
}
if (params.get('ao') === 'ana') AO_AYAR.anaDerinlik = true; // Not 65 ölçümü: AO ana çizimin derinliğiyle
const post = new PostFX(stage.renderer, stage.scene, rig.camera);
// Hava olayları (Not 50): yağmur, kar, gökkuşağı; yalnızca görüntü, haritadan bağımsız
const weatherView = new WeatherView();
stage.scene.add(weatherView.group);
// Yaşayan şehir E: mutsuz binanın derdini gösteren ok ve halka (haritadan bağımsız, dokununca kurulur)
const nedenView = new NedenView();
stage.scene.add(nedenView.group);
const rotaView = new RotaView();
stage.scene.add(rotaView.group);
const yatirimView = new YatirimView((b) => buildingView.tepe(b));
stage.scene.add(yatirimView.group);
const havaYap = (z: string | null): Hava | null => {
  if (!z) return null;
  if (z === 'firtina' || z === 'karfirtina') { const kar = z === 'karfirtina'; return { tur: kar ? 'kar' : 'yagmur', bulut: 1, yagmur: kar ? 0 : 1, kar: kar ? 1 : 0, gokkusagi: 0, sis: 0, firtina: 1 }; }
  return { tur: z === 'gokkusagi' || z === 'sis' ? 'acik' : (z as Hava['tur']), bulut: z === 'yagmur' ? 1 : z === 'kar' ? 0.85 : z === 'bulutlu' ? 0.55 : 0, yagmur: z === 'yagmur' ? 1 : 0, kar: z === 'kar' ? 1 : 0, gokkusagi: z === 'gokkusagi' ? 1 : 0, sis: z === 'sis' ? 1 : 0 };
};
const havaZorla = havaYap(params.get('hava'));
/** Cihaz ölçümünün sahnesi (?olcum): oyuncunun hava ayarından önce gelir. */
let olcumHava: Hava | null = null;
const autoQuality = new AutoQuality(applyQuality, 28, params.get('kalite') === 'yuksek');
let havaAyar = loadHava();
const ACIK_HAVA: Hava = { tur: 'acik', bulut: 0, yagmur: 0, kar: 0, gokkusagi: 0, sis: 0 };
/** Hafif hava: yağış seyrek, kararma az (gökkuşağı aynı). */
const hafiflet = (h: Hava, on: boolean): Hava => on ? { ...h, bulut: h.bulut * 0.5, yagmur: h.yagmur * 0.35, kar: h.kar * 0.4, sis: h.sis * 0.5, firtina: (h.firtina ?? 0) * 0.4 } : h;
/** Islak yol (Not 50): yağmur dinince yavaş kurur; hangi saatte kaldığı. Sis: araç seçiliyken çekilir. */
let islakSaat = -1, sisGuc = 0, sisYol = -1, sisY = 1;
let golge = params.get('kalite') === 'yuksek' || loadGolge();
let grafik: Grafik = params.get('kalite') === 'yuksek' ? 'yuksek' : loadGrafik();
function setGrafik(g: Grafik): void {
  grafik = g;
  const level = g === 'oto' ? startLevel(quality) : GRAFIK_DUZEY[g];
  autoQuality.locked = g !== 'oto';
  autoQuality.level = level;
  autoQuality.reset();
  applyQuality(level);
}
setGrafik(grafik);

let world: World;
let terrainView: TerrainView;
let smoothKey = '';
let cityView: CityView;
let buildingView: BuildingView;
let carView: CarView;
let junctionView: JunctionView;
let iconView: IconView;
let decorView: DecorView;
let railView: RailView;
let cableView: CableView;
/** Çizim komutlarını göndermenin süresi (ms, yumuşatılmış; hata ayıklama satırı). GPU süresi değil. */
let cizimMs = 0, sonCizim = 0;
let vapurView: VapurView;
let barajView: BarajView;
let gemiView: GemiView;
let ucakView: UcakView;
let tarimView: TarimView;
let inekView: InekView;
let garajView: GarajView;
let kuleSaatiView: KuleSaatiView;
let parkView: ParkView;
let acilirView: AcilirView;
let olayView: OlayView;
let suView: SuView;
let sahneView: SahneView;
let mevsimIzView: MevsimIzView;
let kediIzView: KediIzView;
let asmaIsikView: AsmaIsikView;
let macIsikView: MacIsikView;
let mahyaView: MahyaView;
let kiralikView: LevhaView;
let yeniView: LevhaView;
let meydanView: MeydanView;
let bandoView: BandoView;
let planView: PlanView;
let arsaView: ArsaView;
let arsaYapiView: ArsaYapiView;
let satildiView: LevhaView;
let oylamaView: OylamaView;
let boruView: BoruView;
const planV = new THREE.Vector3();
let planSeen = '';
let planMerkez: { ad: string; renk: number; x: number; z: number }[] = [];
let takvimView: TakvimView;
let fisekSesi = false;
let highlight: Highlight;
let animalView: AnimalView;
let gocView: GocView;
let firlatmaView: FirlatmaView;
let uyduView: UyduView;
let bikeView: BikeView;
let surusView: SurusView;
/** Bisikletle gezme (SORULAR 222): sürüş varken dolu. */
let surus: Surus | null = null;
let seenNeeds = -1;
/** Simge atlası: eksik hizmetler + ileride altyapı ve olaylar. */
// Olay simgeleri ve altındaki işaretler tanımlardan: yeni olay eklenince atlasa kendiliğinden girer
const ICONS = [...new Set([...IHTIYAC_LISTESI.map((k) => IHTIYAC_BILGI[k].ikon), '🐾', '⚠️', '📍', '🛣️', '❓', '🚨',
  ...[...Object.values(OLAYLAR), YAPRAK_OLAY].flatMap((d) => [d.ikon, d.aracIkon, HIZMETLER[d.hizmet].ikon]), ...Object.values(BOS_IKON), FIRTINA_KART.gul.ikon])];

function pickTile(ndc: THREE.Vector2) {
  raycaster.setFromCamera(ndc, rig.camera);
  let p = terrainView.pick(raycaster);
  if (p) { // SORULAR 278: teras basamağı araziden yüksek, dokunulan basamağın karesi seçilsin
    const { origin: o, direction: d } = raycaster.ray, uz = Math.hypot(p.x - o.x, p.z - o.z) / Math.max(1e-6, Math.hypot(d.x, d.z));
    const h = terasIsabet(world, [o.x, o.y, o.z], [d.x, d.y, d.z], uz);
    if (h) p = { i: Math.floor(h.x), j: Math.floor(h.z), ...h };
  }
  // Not 106: Yık'ta havadaki üst geçit (ve rampası) zeminden önce yakalanır
  if (p && tools.tool === 'yik' && world.viaduct.some((v) => v)) {
    const { origin: o, direction: d } = raycaster.ray;
    const zemin = Math.hypot(p.x - o.x, p.z - o.z) / Math.max(1e-6, Math.hypot(d.x, d.z)); // ışın boyunca zemine uzaklık
    const hit = ustGecitIsabet(world, [o.x, o.y, o.z], [d.x, d.y, d.z], zemin);
    if (hit) return { i: hit[0], j: hit[1], x: hit[0] + 0.5, z: hit[1] + 0.5 };
  }
  // SORULAR 267: kordon kareden kayık çizilir; fenere ya da banka dokununca onun karesi seçilsin
  if (p && (tools.tool === 'gez' || tools.tool === 'yik' || tools.tool === 'tasi' || (tools.tool === 'sus' && !KORDON_SUS(tools.decor)))) {
    const k = decorView.kordon?.kare(p.x, p.z) ?? -1;
    if (k >= 0) return { ...p, i: k % world.size, j: Math.floor(k / world.size) };
  }
  return p;
}

/** Bir yuvaya kaydedilmemiş değişiklik var mı (yeni harita uyarısı için). */
let dirty = false;
/** Kurma aracına göre ses. */
const TOOL_SOUND: Record<ToolId, Efekt | null> = { gez: null, yol: 'yol', patika: 'bolge', kavsak: 'hizmet', ray: 'yol', hizmet: 'hizmet', konut: 'bolge', ticaret: 'bolge', sanayi: 'bolge', arazi: null, sus: 'bolge', tasi: 'bolge', yik: 'yik', plan: 'bolge', arsa: null };
const SEVINC = new Set<string>(['park', 'okul', 'lise', 'universite', 'lunapark', 'oyun', 'plaj']);
const ALKIS = new Set<string>(['hastane', 'itfaiye', 'polis', 'belediye', 'stadyum', 'otogar', 'aritma']);
/** Geri al (Not 38): kurma, silme, arazi, döndürme adımlarından önceki şehir. */
const geriAl = new GeriAl();
/** SORULAR 212: ebeveyn özeti (deneme şehri sayılmaz). */
const hafta = new HaftaDepo();
geriAl.say = (f, yon, gun) => (otoYok ? '' : hafta.say(f, yon, gun));
const tools = new ToolController(() => world, () => cityView, pickTile, (t, n) => {
  if (n) { dirty = true; world.otobusTara(); geriAl.commit(world); } else geriAl.cancel();
  hud.setCityUndo(geriAl.size > 0);
  if (world.refused) sound.play('olmaz');
  else if (n && TOOL_SOUND[t]) {
    sound.play(TOOL_SOUND[t]!);
    // Çocuklar için yapılan yerde çocuk sevinci, büyük hizmet binasında kalabalık alkışı
    const id = t === 'hizmet' ? tools.service : t === 'sus' ? tools.decor : null;
    if (id && SEVINC.has(id)) setTimeout(() => sound.play('sevinc'), 250);
    else if (id && ALKIS.has(id)) setTimeout(() => sound.play('alkis'), 250);
    if (t === 'hizmet') { ikonikHaber(tools.service); pazarOtelHaber(tools.service); }
  }
  if (world.refused === 'para') hud.say(T.butce.yetmez, -1, -1, 'yapim');
  else if (world.refused === 'kilit') hud.say('🔒 Bu henüz kilitli. Şehrin büyüyünce açılacak', -1, -1, 'yapim', undefined, T.butce.kilitliSoz);
  else if (world.refused === 'akademi') hud.say('🎓 ' + KAVSAK_PARCA_METIN.kilit, -1, -1, null);
  else if (t === 'yol' && tools.parcaSigmadi) { hud.say(KAVSAK_PARCA_METIN.yer, -1, -1, 'yapim'); sound.play('olmaz'); tools.parcaSigmadi = false; }
  else if (t === 'yol' && world.kopruRed) { hud.say(KOPRU_METIN[world.kopruRed], -1, -1, 'yapim'); sound.play('olmaz'); }
  else if (t === 'hizmet' && !n && tools.lastRed) { hud.say(tools.lastRed, -1, -1, 'yapim', undefined, tools.lastRedSoz ?? tools.lastRed); sound.play('olmaz'); }
  // SORULAR 315: arsa seçildi ya da satılmış yere kurulmak istendi
  if (t === 'arsa' && tools.sonArsa) arsaSec(tools.sonArsa);
  else if (tools.satilmista && (!n || t === 'yol')) { hud.say(ARSA_SOZ.kilitli, -1, -1, 'yapim'); sound.play('olmaz'); }
  // Not 90: tek yön kimseyi yolsuz bıraktıysa söyle (📍 o bina); düz yol değilse neden olmadığını söyle
  if (t === 'yol' && tools.roadType === TEK_YON.tur) {
    if (n && world.tekYonUyari) { hud.say(TEK_YON_METIN.uyari, world.tekYonUyari.i, world.tekYonUyari.j, null); sound.play('olmaz'); }
    else if (!n && !world.refused) hud.say(TEK_YON_METIN.olmaz, -1, -1, 'yapim');
    world.tekYonUyari = null;
  }
  // SORULAR 169: durak neden konamadı ya da sırada ne var
  if (t === 'yol' && tools.roadType === OTOBUS.tur) {
    const s = n ? durakSonuc(world, tools.sonDurak) : null;
    if (s) hud.say(OTOBUS_METIN.sonuc[s], -1, -1, 'yapim');
    else if (!n && !world.refused && tools.durakRed) { hud.say(OTOBUS_METIN.red[tools.durakRed], -1, -1, 'yapim'); sound.play('olmaz'); }
  }
  // SORULAR 202: gişe neden konamadı
  if (t === 'yol' && tools.roadType === 9 && !n && !world.refused && tools.giseRed) { hud.say(GISE_METIN.red[tools.giseRed], -1, -1, 'yapim'); sound.play('olmaz'); }
  // SORULAR 230: yaya üst geçidi kuruldu ya da neden konamadı
  if (t === 'yol' && tools.roadType === YAYA_UST.tur) {
    const M = YAYA_UST_METIN;
    if (n && world.yayaUst[tools.sonDurak] === 2) { hud.say(M.sonuc.asansor, -1, -1, 'yapim'); sound.play('sevinc'); }
    else if (n) {
      const s = yayaUstBagsiz(world, tools.sonDurak % world.size, Math.floor(tools.sonDurak / world.size)) ? 'patika' : 'hazir';
      hud.say(`${tools.ustYerine ? `${M.yerine}. ` : ''}${s === 'hazir' && asansorOlur(world) ? `${M.sonuc.hazir}. ${M.asansorOner}.` : M.sonuc[s]}`, -1, -1, 'yapim');
    }
    else if (!world.refused && tools.ustRed) { hud.say(YAYA_UST_METIN.red[tools.ustRed], -1, -1, 'yapim'); sound.play('olmaz'); }
  }
  // SORULAR 274: yer altı suyu üç kuleye yeter; geçiş yılında da söylenir ki boşuna kurulmasın
  if (t === 'hizmet' && n && tools.service === 'sukulesi' && world.suUstaMi && world.serviceCount('sukulesi') > SU_YONETIM.kuyu) hud.say(SU_YONETIM_METIN.kuyuDolu, -1, -1, 'yapim');
  // SORULAR 273: balık ekmek teknesi neden konamadı
  if (t === 'sus' && !n && !world.refused && tools.terasDuz) { hud.say(TERAS_METIN.duz, -1, -1, 'yapim'); sound.play('olmaz'); }
  if (t === 'sus' && !n && !world.refused && tools.decor === 'balikEkmek' && tools.tekneNeden) { hud.say(BALIK_METIN.red[tools.tekneNeden], -1, -1, 'yapim'); sound.play('olmaz'); }
  // SORULAR 270: tabelanın yeri uygun mu
  if (t === 'sus' && n && tools.decor === 'toplanma') hud.say(TOPLANMA_METIN[toplanmaAlani(world, tools.sonSus).eksik ?? 'hazir'], -1, -1, 'yapim');
  // SORULAR 267: yeni kordona yürünemiyorsa söyle
  if (t === 'sus' && n && KORDON_SUS(tools.decor) && KORDON.yuru.acik && tools.sonKordon >= 0 && world.population > 0 && kordonHal(world, tools.sonKordon) === 'yolYok') hud.say(KORDON_METIN.yolYok, -1, -1, 'yapim');
  // SORULAR 169: ray durağına yürüyecek yol yoksa söyle
  if (t === 'ray' && n && tools.railMode === 4 && world.traffic.yolcular.yolsuz(tools.sonDurak)) hud.say(TOPLU_METIN.yolsuz, -1, -1, 'yapim');
  // SORULAR 247: yeni vapur hattına yolcu gelemiyorsa nedeni (📍 eksik olan iskele)
  const nd = t === 'ray' && n && tools.railMode === VAPUR.mod ? iskeleNeden(world, tools.sonDurak) : null;
  if (nd) hud.say(ISKELE_METIN[nd.ne], nd.k % world.size, Math.floor(nd.k / world.size), 'yapim');
  // Not 111: yeni katlı kavşakta dönüş yolu yoksa söyle (📍 kavşak)
  if (t === 'kavsak' && n && world.katliUyari) { hud.say(KATLI_METIN.uyari, world.katliUyari.i, world.katliUyari.j, null); sound.play('olmaz'); }
  world.katliUyari = null;
  world.refused = null;
  world.kopruRed = null;
  if (n && ZONE_OF[t]) { bosBolgeUyar(ZONE_OF[t]!); planUyum(ZONE_OF[t]!); }
  // Taşı: bırakılan öğe seçili kalır (↻ döndür, 🗑️ sil)
  if (t === 'tasi') select(tools.lastDrop);
});
/** SORULAR 193: semt pazarı ve otel ne durumda, daha iyisi için ne yapılır. */
function pazarOtelSoz(b: Building): string {
  if (b.service === 'otel') { const d = oteller(world).get(b); return d ? OTEL_METIN[d] : ''; }
  if (b.service !== 'pazar') return '';
  if (!pazarMusteri(world, b)) return PAZAR_METIN.musteriYok;
  const s = world.pazarAcik ? PAZAR_METIN.acik : PAZAR_METIN.kapali;
  return pazarUrun(world) < TAZE.turler.length ? `${s} ${PAZAR_METIN.urun}` : s;
}
/** Kurulunca yalnızca işe yaramıyorsa söylenir. */
function pazarOtelHaber(id: HizmetIdT): void {
  if (id === 'teknoloji' && !world.uzay.asama && world.uzay.pay === null) { hud.say(UZAY_METIN.haber, -1, -1, 'yapim'); return; }
  if (id === 'firlatma') { const g = rampaBilgi(world, rampaOlan(world), gokHava()); if (g && g.engel !== 'yol') hud.say(g.metin, -1, -1, 'yapim'); return; }
  if (id === 'yagmurdeposu') { depoHaber(); return; }
  if (id !== 'otel' && id !== 'pazar') return;
  const b = [...world.buildings.values()].filter((x) => x.service === id).pop();
  if (!b || !world.serviceConnected(b)) return; // yol uyarısı zaten söylenir
  const s = pazarOtelSoz(b);
  if (s === PAZAR_METIN.musteriYok || (id === 'otel' && s !== OTEL_METIN.dolu)) hud.say(s, b.i, b.j, 'yapim');
}
/** Not 63: ikonik yapı gerçek yerine kurulduysa "doğru yer" haberi (değilse gerçek yerini söyler). */
function ikonikHaber(id: HizmetIdT): void {
  if (!HIZMETLER[id].gercekYer) return;
  const b = [...world.buildings.values()].find((x) => x.service === id);
  if (!b) return;
  if (HIZMETLER[id].saygi) { // alkış ve turist cümlesi yok
    const s = `${HIZMETLER[id].ad}. ${gercekYerde(id, b.i, b.j, world.size) ? IKONIK_METIN.saygiDogru : IKONIK_METIN.saygiIpucu}`;
    hud.say(s, b.i, b.j, 'yapim', undefined, s);
    return;
  }
  if (gercekYerde(id, b.i, b.j, world.size)) {
    hud.say(IKONIK_METIN.dogru(HIZMETLER[id].ad), b.i, b.j, 'yapim', undefined, `${HIZMETLER[id].ad}. ${IKONIK_METIN.dogruSoz}`);
    setTimeout(() => sound.play('alkis'), 600);
  } else hud.say(IKONIK_METIN.ipucu(HIZMETLER[id].ad), b.i, b.j, 'yapim', undefined, `${HIZMETLER[id].ad}. ${IKONIK_METIN.ipucuSoz}`);
}
/**
 * Not 59: boyanan bölgede bina çıkmayacaksa nedenini bir cümleyle söyle.
 * Yol uzaksa her iki yardımda da; talep yoksa yalnızca Arcade'de (çubuk da yanıp söner). Aynı neden 90 sn susar.
 */
const bosSoylendi = new Map<string, number>();
function bosBolgeUyar(zone: number): void {
  const neden = tools.lastFar ? 'yolUzak' : world.talepEngel(zone) ?? (zone === 1 && world.ailelerYolda ? 'yolda' : null);
  // SORULAR 294: ailelerin sırayla geldiğini Usta Başkan da bir kez duyar
  if (!neden || (neden !== 'yolUzak' && hud.yardim === 'sim' && (neden !== 'yolda' || bosSoylendi.has(neden)))) return;
  const now = performance.now();
  if (now - (bosSoylendi.get(neden) ?? -1e9) < BOS_BOLGE.susSn * 1000) return;
  bosSoylendi.set(neden, now);
  hud.say(BOS_METIN.neden[neden], -1, -1, 'yapim');
  if (neden !== 'yolUzak' && neden !== 'yolda') hud.flashDemand((zone - 1) as 0 | 1 | 2);
}
tools.onLabel = (text) => hud.setHint(text);
tools.onPlanYeni = () => planYeniKart();
/** Not 112: yeni bölge kartı (sekiz bölge doluysa söyler). */
function planYeniKart(): void {
  if (world.plan.dolu) { tools.planBekleyen = null; hud.say(PLAN_METIN.dolu, -1, -1, 'yapim'); sound.play('olmaz'); return; }
  hud.planKartAc();
}
/** Planla çekmecesini plana göre yeniler (seçili bölge silindiyse seçim düşer). */
function planCekmece(): void {
  if (!world.plan.bolge(tools.planNo)) tools.planNo = 0;
  hud.setPlan(world.plan.numaralar.map((no) => {
    const b = world.plan.bolge(no)!;
    return { no, ad: b.ad, renk: b.renk, ikon: PLAN_HAZIR.find((h) => h.id === b.hazir)?.ikon };
  }), tools.planNo, tools.planSil);
}
/** Bölgelerim kartı (Not 112, 2. adım): açık satır, haritada göster. Kart yalnızca açıkken hesaplanır. */
let bolgeAcikNo = 0;
let planGoster = false;
/** Yıldızlar açılınca kamera bu kadar uzaklaşır (harita boyunun payı): bütün şehir görünür. */
const YILDIZ_BAKIS = 0.75;
let bolgeYenile = 0;
/** Bölge türünün etkisi: karttaki satırlar (organize sanayi, çarşı, yürünen okul, eğlence semti, koruluk). */
function bolgeEtki(b: BolgeBilgi): string | undefined {
  const para = world.mode === 'simulasyon', o = b.organize, c = b.carsi;
  if (o) return (o.oldu ? [ORGANIZE_KART.oldu, ORGANIZE_KART.servis, ...(para ? [ORGANIZE_KART.kazanc(Math.round(ORGANIZE.gelir * 100))] : [])] : [ORGANIZE_KART.sayi(o.fabrika), ...(o.evli ? [ORGANIZE_KART.evli] : [])]).join('<br>');
  if (c) return (c.oldu ? [CARSI_KART.oldu, ...(para ? [c.kazanir ? CARSI_KART.kazanc(Math.round(CARSI.gelir * 100)) : CARSI_KART.ikinci] : [])]
    : [CARSI_KART.sayi(c.dukkan), c.bulusma ? CARSI_KART.bulusmaVar : CARSI_KART.bulusmaYok, ...(c.fabrika ? [CARSI_KART.fabrika] : [])]).join('<br>');
  const k = b.okul, K = OKUL_YOLU_KART;
  if (k) return (k.oldu ? [K.oldu, K.etki] : [...(k.okul ? [K.okulVar, K.sayi(k.ev)] : [K.okulYok]), ...(k.fabrika ? [K.fabrika] : [])]).join('<br>');
  const e = b.eglence, E = EGLENCE_SEMTI_KART, simge = (l: readonly HizmetIdT[]) => l.map((id) => hizmetIkon(id, world.cag)).join(' ');
  if (e?.oldu) { const t = turizm(world); return [E.oldu(simge(e.turler)), E.ziyaret, !t.bagli ? E.yolYok : !t.turist ? E.turistYok : t.tavan ? E.tavan : E.turist].join('<br>'); }
  if (e) return [E.sayi(e.turler.length, simge(e.turler)), E.ornek(simge(EGLENCE_SEMTI.ornek.filter((id) => !e.turler.includes(id) && world.isUnlocked('hizmet', id)).slice(0, 5)))].join('<br>');
  const d = b.doga, D = KORULUK_KART;
  if (d) return (d.oldu ? [D.oldu, D.hava, d.yol ? D.yuruyus : D.yolYok] : [D.sayi(d.agac), ...(d.bina ? [D.bina(d.bina)] : [])]).join('<br>');
  return undefined;
}
function bolgeKartCiz(): void {
  if (!hud.bolgeKartAcik) return;
  const p = world.plan;
  if (!p.bolge(bolgeAcikNo)) bolgeAcikNo = 0;
  const yildiz = new Map(mahalleler(world).flatMap((m) => (m.plan ? [[m.plan, m.yildiz] as const] : [])));
  hud.bolgeKart({
    goster: planGoster,
    satirlar: p.numaralar.map((no) => {
      const b = p.bolge(no)!, bilgi = no === bolgeAcikNo ? bolgeBilgi(world, no) : undefined;
      return {
        no, ad: b.ad, renk: b.renk, yildiz: yildiz.get(no), ikon: PLAN_HAZIR.find((h) => h.id === b.hazir)?.ikon ?? '',
        bilgi: bilgi && { ...bilgi, etki: bolgeEtki(bilgi), eksik: bilgi.eksik.map((k) => `${KAPSAM_BILGI[k].ikon} ${KAPSAM_BILGI[k].ad}`) },
      };
    }),
  });
}
/** Not 112, 3. adım: hazır adlı bölgeye uymayan bölge boyandıysa bir kez yumuşak cümle (engellemez). */
function planUyum(zone: number): void {
  const no = uyumsuzBolge(world.plan, tools.lastZoneTiles, zone, world.zones);
  tools.lastZoneTiles = [];
  if (!no) return;
  const b = world.plan.bolge(no)!;
  b.uyum = true; // kayıtta kalır; geri al da kapsar
  const m = world.plan.merkez(no);
  hud.say(PLAN_UYUM[b.hazir!].metin, m ? Math.floor(m.x) : -1, m ? Math.floor(m.z) : -1, 'yapim'); // kurma eylemine bağlı: yapım sesi gibi okunur
}
/** Okunan bölge adı: hazır ad kayıtlı, çocuğun yazdığı ad okunmaz. */
const bolgeSozu = (no: number) => { const h = PLAN_HAZIR.find((x) => x.id === world.plan.bolge(no)?.hazir); return h ? `${h.ad}.` : PLAN_METIN.senin; };

/** Plan görünümü ve ad etiketleri: Planla aracında, Bölgelerim açıkken ya da 👁️ ile. */
function planKare(): void {
  hud.setBolgeDugme(world.plan.numaralar.length > 0);
  const acik = tools.tool === 'plan' || planGoster || hud.bolgeKartAcik;
  const simdi = performance.now() / 1000;
  planView.update(acik, simdi);
  arsaView.update(tools.tool !== 'gez', arsaKart.secili);
  if (hud.bolgeKartAcik && simdi > bolgeYenile) { bolgeYenile = simdi + 2; bolgeKartCiz(); } // nüfus ve hizmetler zamanla değişir
  if (!acik) { if (planMerkez.length) { planMerkez = []; hud.planEtiketleri([]); } planSeen = ''; return; }
  const key = `${world.plan.surum}`;
  if (key !== planSeen) {
    planSeen = key;
    planMerkez = world.plan.numaralar.flatMap((no) => { const m = world.plan.merkez(no), b = world.plan.bolge(no)!; return m ? [{ ad: b.ad, renk: b.renk, x: m.x, z: m.z }] : []; });
    planCekmece();
    bolgeKartCiz();
  }
  hud.planEtiketleri(planMerkez.map((m) => {
    planV.set(m.x, deckHeightAt(world.terrain, m.x, m.z) + 0.3, m.z).project(rig.camera);
    return { ad: m.ad, renk: m.renk, x: (planV.x + 1) / 2 * innerWidth, y: (1 - planV.y) / 2 * innerHeight };
  }).filter((v) => v.x > -50 && v.x < innerWidth + 50 && v.y > -50 && v.y < innerHeight + 50));
}
/**
 * Mahalle yıldızları haritada (Not 104): albümdeki düğmeyle açılır, bir araç seçilince kapanır.
 * Plan görünümü açıkken gizlenir (ad etiketleriyle üst üste binmesin). Puan 2 saniyede bir tazelenir.
 */
let yildizListe: Mahalle[] = [];
let yildizYenile = 0;
let yildizEkran: { m: Mahalle; ev: number; x: number; y: number }[] = [];
function yildizKare(simdi: number): void {
  if (hud.yildizAcik && tools.tool !== 'gez') hud.yildizAcik = false;
  if (!hud.yildizAcik || planView.group.visible || boru || ders.aktif) { if (yildizEkran.length) { yildizEkran = []; hud.yildizEtiketleri([]); } return; }
  if (simdi > yildizYenile) { yildizYenile = simdi + 2; yildizListe = mahalleler(world); }
  const sec = etiketSec(yildizListe.map((m) => {
    planV.set(m.i + 0.5, deckHeightAt(world.terrain, m.i + 0.5, m.j + 0.5) + 1, m.j + 0.5).project(rig.camera);
    return { m, ev: m.ev + (m.yildiz === 3 ? 1e4 : 0), x: (planV.x + 1) / 2 * innerWidth, y: (1 - planV.y) / 2 * innerHeight };
  }).filter((v) => v.x > -50 && v.x < innerWidth + 50 && v.y > -30 && v.y < innerHeight + 30));
  yildizEkran = sec.list;
  hud.yildizEtiketleri(yildizEkran.map(({ m, x, y }) => {
    const eksik = MAHALLE_SIRASI.find((o) => !m.gecen.includes(o));
    return { yildiz: m.yildiz, eksik: sec.kisa ? undefined : eksik && MAHALLE_OLCUT[eksik].ikon, kisa: sec.kisa, x, y };
  }));
}
/** Dokunulan yıldız etiketi. */
function yildizDokun(x: number, y: number): boolean {
  const v = yildizEkran.find((e) => Math.abs(e.x - x) < 46 && Math.abs(e.y - y) < 20);
  if (v) hud.mahalleAc(v.m);
  return !!v;
}
/** Not 92: bulunan bina kısa süre yeşil parlar; Yık önizlemesi gelirse o öne geçer. */
let bulBitis = 0;
let bulSon: { id: HizmetIdT; i: number; j: number; sira: number } | null = null;
tools.onHighlight = (t, r = 'yik') => {
  if (!t.length && bulBitis) return; // boş önizleme bulunan binayı söndürmesin
  bulBitis = 0;
  if (!t.length) { ceteleYak(); return; }
  yikVurgu = true; highlight.renk(r); highlight.set(t);
};
/** SORULAR 274: deponun su topladığı çatılar kısa süre yeşil parlar. */
function depoCati(b: Building | null | undefined): DepoCati | null {
  if (b?.service !== 'yagmurdeposu' || !SU_YONETIM.depo.cati.acik || !world.suUstaMi) return null;
  return depoCatilari(world).get(world.idx(b.i, b.j)) ?? null;
}
function depoParlat(d: DepoCati): void {
  if (!d.catilar.length) return;
  highlight.renk('bul'); highlight.set(d.catilar.map((k) => [k % world.size, Math.floor(k / world.size)]));
  bulBitis = performance.now() / 1000 + 6;
}
/** Yeni depo: yeri iyi mi, değilse neden. */
function depoHaber(): void {
  const b = [...world.buildings.values()].filter((x) => x.service === 'yagmurdeposu').pop(), d = depoCati(b), C = SU_YONETIM.depo.cati, M = SU_YONETIM_METIN.depo;
  if (!b || !d) return;
  depoParlat(d);
  if (world.serviceConnected(b)) hud.say(!d.catilar.length ? M.yok : d.catilar.length < C.az ? M.az : d.pay < d.catilar.length * 0.6 ? M.ortak : d.oran >= 0.5 ? M.iyi : M.az, b.i, b.j, 'yapim');
}
function bulKare(time: number): void {
  if (bulBitis && time > bulBitis) { bulBitis = 0; ceteleYak(); }
  // Açık "Ne kazandırır?" kartı oyun saatinde bir tazelenir (SORULAR 319)
  const saat = Math.floor(world.tick / 150);
  if (saat !== bilgiSaat) { bilgiSaat = saat; if (hud.bilgiAcik) hud.bilgiCiz(); }
  const v = world.version, durak = tools.tool === 'yol' && tools.roadType === OTOBUS.tur && sonGorev === 'tanit-otobus';
  // Durak görevi "biri dükkânların yanında" der: durak aracı seçiliyken dükkânlar kendiliğinden parlar
  const tur = ceteleTur ?? (durak ? 'z2' : null), surum = `${tur}.${v.buildings}`;
  if (surum === ceteleSurum) return;
  ceteleSurum = surum; ceteleGoster = tur;
  if (!bulBitis && !yikVurgu) ceteleYak();
}
/** SORULAR 195: çetelede seçilen tür (kalıcı parlama). Yık önizlemesi ve 🔍 bulma öne geçer, bitince geri gelir. */
let ceteleTur: CeteleTur | null = null;
let ceteleGoster: CeteleTur | null = null;
let ceteleSurum = '';
let bilgiSaat = -1;
let yikVurgu = false;
let sonGorev = '';
function ceteleYak(): void {
  yikVurgu = false;
  const kare = ceteleGoster ? ceteleKare(world, ceteleGoster) : [];
  if (kare.length) highlight.renk('bul');
  highlight.set(kare);
  hud.ceteleEtiket(kare.length ? ceteleTur : null, ceteleTur ? cetele(world).get(ceteleTur) : 0);
}
function ceteleSec(t: CeteleTur | null): void {
  ceteleTur = t === ceteleTur ? null : t;
  bulBitis = 0; ceteleSurum = '';
  sound.play('tik');
  if (!ceteleTur) return;
  const z = (CETELE_BOLGE as readonly string[]).indexOf(ceteleTur) + 1;
  speech.say(`${z ? BINA_AD[z as 1 | 2 | 3].ad : hizmetAd(ceteleTur as HizmetIdT, world.cag)}.`, true);
  // Hiçbiri ekranda değilse en yakınına git
  const kare = ceteleKare(world, ceteleTur), v = new THREE.Vector3();
  if (!kare.length || kare.some(([i, j]) => { v.set(i + 0.5, cornerHeight(world.terrain, i, j), j + 0.5).project(rig.camera); return Math.abs(v.x) < 0.8 && Math.abs(v.y) < 0.6; })) return;
  const uzak = ([i, j]: [number, number]) => Math.hypot(i - rig.target.x, j - rig.target.z);
  const [i, j] = kare.reduce((a, b) => (uzak(b) < uzak(a) ? b : a));
  rig.odakla(i + 0.5, cornerHeight(world.terrain, i, j), j + 0.5, CETELE_METIN.kamera);
}
/** 🔍 Kurduklarım düğmesi: yalnızca Hizmetler aracında, seçili türden varsa. */
function bulGuncelle(): void {
  const l = tools.tool === 'hizmet' ? kurulanlar(world, tools.service) : [];
  hud.setBul(l.length, bulSon?.id === tools.service && l.some((b) => b.i === bulSon!.i && b.j === bulSon!.j) ? bulSon.sira : 0);
}
/** Not 131: 💡 ile gerçek yeri gösterilen ikonik yapı (başka yapı seçilince söner). */
let gercekId: HizmetIdT | null = null;
let gercekVar = { anahtar: '', var_: false };
function yerGuncelle(): void {
  // Kilitli yapıda ipucu yok: parlayan yere dokununca gerçekten kurulabilmeli
  const id = tools.tool === 'hizmet' && world.isUnlocked('hizmet', tools.service) ? tools.service : null;
  if (gercekId !== id) gercekId = null;
  cityView.setYerView(id, !!gercekId);
  const v = world.version, anahtar = `${id}.${v.buildings}.${v.roads}.${v.paths}.${v.terrain}`;
  if (anahtar !== gercekVar.anahtar) gercekVar = { anahtar, var_: !!id && !!HIZMETLER[id].gercekYer && gercekKareler(world, id).length > 0 };
  hud.setGercek(gercekVar.var_, !!gercekId);
}
/** Aynı türden sıradaki binaya kamerayla git ve parlat. */
function bul(id: HizmetIdT, once: { i: number; j: number } | null): { i: number; j: number } | null {
  const s = siradaki(world, id, once, { x: rig.target.x, z: rig.target.z });
  if (!s) { sound.play('olmaz'); return null; }
  const { b } = s, n = b.w ?? 1, m = b.d ?? n, kare: [number, number][] = [];
  for (let dj = 0; dj < m; dj++) for (let di = 0; di < n; di++) kare.push([b.i + di, b.j + dj]);
  hud.onLocate(b.i + ((n - 1) >> 1), b.j + ((m - 1) >> 1));
  highlight.renk('bul'); highlight.set(kare);
  bulBitis = performance.now() / 1000 + 6; // 📍 ile aynı süre
  bulSon = { id, i: b.i, j: b.j, sira: s.sira };
  sound.play('tik');
  return b;
}

input.tool = tools;
// Arazi fırçasının kendi geri alı var (⛰️ çubuğunda); burada yalnızca kurma ve silme araçları.
let harcananOnce = 0;
const parmak = { x: 0, y: 0 };
for (const ad of ['pointerdown', 'pointermove'] as const) window.addEventListener(ad, (e) => { parmak.x = e.clientX; parmak.y = e.clientY; }, { capture: true, passive: true });
input.onToolBegin = () => { if (gunlukBekle > 0) hud.gunlukKapat(); harcananOnce = world.harcanan; if (input.tool === tools || input.tool === terraTool) geriAl.before(world); if (input.tool === tools) hud.openDrawer(false); }; // Not 126: haritada kurmaya başlayınca çekmece kapanır
input.onToolEnd = () => {
  // SORULAR 191: arazi vuruşu da şehrin ortak geri al listesinde (iki liste sırayı karıştırıyordu)
  if (input.tool === terraTool && terraTool.degisti) { geriAl.commit(world); hud.setCityUndo(true); dirty = true; } else geriAl.cancel();
  const h = world.harcanan - harcananOnce; // Not 119: harcanan para parmağın olduğu yerde uçar
  if (h >= 1) hud.paraUcur(-h, parmak.x, parmak.y);
};

/** Son adımı geri al: şehir o andaki kayıttan yeniden kurulur, kamera yerinde kalır. */
function undoStep(): void {
  if (world.kalkis) { sound.play('olmaz'); return; } // kalkış yarıda kesilmesin
  if (input.kuruyor) return; // parmak hâlâ çizerken geri alınmaz
  const w = geriAl.undo(world);
  if (!w) { sound.play('olmaz'); return; }
  const cam = { x: rig.target.x, y: rig.target.y, z: rig.target.z, h: rig.viewH, yaw: rig.yaw };
  const eksikEv = erisimGoster; // Not 113: geri alınca boyama sürsün
  showWorld(w, true); // açık çekmece ve kamera yerinde kalır
  if (eksikEv) erisimGoster = { ...eksikEv, surum: '' };
  rig.target.set(cam.x, cam.y, cam.z);
  rig.viewH = rig.viewHTarget = cam.h;
  rig.yaw = rig.yawTarget = cam.yaw;
  rig.apply();
  dirty = true;
  sound.play('yik');
  hud.setCityUndo(geriAl.size > 0);
}
let shaking = false;
/** Uzak görünümde sade ağaçlar (performans 2. adım). */
let agacUzak = false;
/** Ayrıntılı bina modellerinin yerine sadesi mi çiziliyor (SORULAR 308). */
let binaUzak = false;
let seenRekor = -1;
let seenRozet = -1;
let eventSpots: { x: number; y: number; z: number; i: number; j: number }[] = [];
/** Not 71: ihtiyaç simgeleri (dokununca açıklama). */
let ihtiyacSpots: { x: number; y: number; z: number; i: number; j: number }[] = [];
/** Ekranda dokunulan noktaya en yakın simge (NDC yakınlık sınırı içinde). */
function yakinSimge<T extends { x: number; y: number; z: number }>(list: T[], ndc: THREE.Vector2, sinir = 0.12): T | null {
  let best = sinir, out: T | null = null;
  for (const sp of list) {
    const v = new THREE.Vector3(sp.x, sp.y, sp.z).project(rig.camera);
    const d = Math.hypot((v.x - ndc.x) * (innerWidth / innerHeight), v.y - ndc.y);
    if (d < best) { best = d; out = sp; }
  }
  return out;
}
// Gez aracıyla olaya dokununca yardım (süre kısalır) ya da ne kurulacağına dair ipucu.
input.onTap = (ndc) => {
  if (gm()) { merkezDokun(ndc); return; }
  if (surus) { surusDokun(ndc); return; }
  if (!tasiyor && yildizDokun((ndc.x + 1) / 2 * innerWidth, (1 - ndc.y) / 2 * innerHeight)) return;
  if (gunlukBekle > 0) hud.gunlukKapat();
  // 🔀 Taşı bekliyor (seçim kartı): dokunulan kareye götür; olmazsa söyle ve beklemeye devam et
  if (tasiyor && selected) {
    const d = pickTile(ndc);
    if (!d || (d.i === selected.i && d.j === selected.j)) return;
    geriAl.before(world);
    if (world.moveAt(selected.i, selected.j, d.i, d.j)) {
      geriAl.commit(world); hud.setCityUndo(true); dirty = true; sound.play('tik');
      select(d);
    } else { geriAl.cancel(); sound.play('olmaz'); hud.say(TASI_ETIKET.olmaz, -1, -1, null); }
    return;
  }
  // Kayıp kedi (SORULAR 208): aranan kediye dokunuş her şeyden önce gelir
  const kedi = yakinSimge(kediIzView.yerler, ndc, 0.08), buldu = kedi && world.events.kediBul(kedi.id);
  if (buldu) { hud.showTeams(null); teamEv = null; takipBitir(); select(null); sound.play('sevinc'); hud.say(buldu, -1, -1, null); return; }
  // Önce ekranda en yakın olay simgesi (çocuk simgeye dokunur), yoksa dokunulan kare.
  let t: { i: number; j: number } | null = pickTile(ndc);
  let best = 0.12; // NDC cinsinden yakınlık sınırı
  for (const sp of eventSpots) {
    const v = new THREE.Vector3(sp.x, sp.y, sp.z).project(rig.camera);
    const d = Math.hypot((v.x - ndc.x) * (innerWidth / innerHeight), v.y - ndc.y);
    if (d < best) { best = d; t = { i: sp.i, j: sp.j }; }
  }
  // Yoldaki su birikintisi (yerin altında kırmızı boru): olay binasına dokunulmuş gibi (SORULAR 94)
  const kacak = t && world.events.sizintiAt(world.idx(t.i, t.j));
  if (kacak) t = { i: kacak.i, j: kacak.j };
  // Çocuğun yönettiği çağrı (Görev Merkezi 4. adım): bekleyen ya da süren işin kartı açılır
  const yc = t && world.yonetim?.cagri;
  if (yc && yc.olay.yonet && world.buildingAt(t!.i, t!.j) === world.buildings.get(yc.olay.key)) { sound.play('tik'); yonetAc(); return; }
  // Ekip bekleyen olay: hangi ekip gitsin? (Not 16)
  const wait = t ? world.events.waitingAt(t.i, t.j) : null;
  if (wait) {
    teamEv = wait;
    const d = OLAYLAR[wait.tur];
    hud.showTeams(`${d.ikon} ${d.ad}`);
    speech.say(`${d.basladi} ${EKIP_METIN.soru}`, true); // dokununca soruldu: hep okunur
    select(null);
    return;
  }
  hud.showTeams(null);
  durakKart.kapat();
  otobusKart.kapat();
  firtinaKart.kapat();
  arsaKart.kapat();
  const msg = t ? world.events.help(t.i, t.j) : null;
  if (msg) {
    // Not 56: komşuya yardım etti
    if ([...Object.values(OLAYLAR), YAPRAK_OLAY].some((d) => d.komsu && d.yolda === msg)) sound.play('sevinc');
    hud.say(msg, -1, -1, null); seenNeeds = -1; select(null); return;
  }
  if (boru) { boruDokun(t); return; }
  // SORULAR 190: gökteki leyleğe dokununca nasıl uçtuğu anlatılır
  if (yakinSimge(uyduView.yerler, ndc, 0.06)) { hud.say(`🛰️ ${UZAY_METIN.gecis}`, -1, -1, null); select(null); return; }
  if (yakinSimge(gocView.yerler, ndc, 0.05)) { hud.say(GOC_METIN.dokun, -1, -1, null); select(null); return; }
  // Takip modu (Yaşayan şehir D): araca ya da yayaya dokununca kamera izler
  // Simgeye ya da derdi olan binaya dokunuş takipten önce gelir (yanından geçen yaya yakalanmasın)
  const simge = yakinSimge(ihtiyacSpots, ndc);
  const dertli = !!simge || (!!t && ihtiyacAt(world, t.i, t.j)?.tur === 'ihtiyac');
  // SORULAR 233: durağa dokununca kart açılsın; yanından geçen araç yalnızca tam üstüne dokununca izlenir
  const garda = t && world.buildingAt(t.i, t.j);
  const durakta = !!t && DURAK_TALEP.acik && (world.traffic.yolcular.durakAt(world.idx(t.i, t.j)) >= 0 || !!(garda && world.garHal(garda)));
  // SORULAR 262: su basan ya da basabilecek yola dokununca uyarı kartı açılır
  const sudaki = !!t && !durakta && world.suBilinen.some((y) => y.kareler.includes(world.idx(t!.i, t!.j)));
  const izle = dertli ? null : takipAday(ndc, durakta || sudaki ? 10 : 28);
  if (izle) { takipBasla(izle); select(null); return; }
  takipBitir();
  if (sudaki && !dertli) { select(null); firtinaKart.ac(); return; }
  const satilan = t && !dertli ? world.arsaAt(t.i, t.j) : null; // SORULAR 315
  if (satilan) { select(null); arsaKart.satilmis(satilan); return; }
  // Olay yoksa: süs ya da hizmet binası seçilir (↻ döndürmek için)
  select(t && world.rotatable(t.i, t.j) ? t : null);
  if (t) binaAc(t.i, t.j, true); // Not 119: ev, dükkân, fabrika kartı
  // Not 127: kartı olmayan öğe (istasyon, iskele, ray, lamba, gişe): kısa tanıtım balonu, dokunulduğu için okunur
  const tan = t && !world.rotatable(t.i, t.j) && !dertli ? tanitimAt(t.i, t.j) : null;
  if (tan) {
    const d = TANITIM[tan], durak = t ? world.traffic.yolcular.durakAt(world.idx(t.i, t.j)) : -1;
    const nd = t ? iskeleNeden(world, world.idx(t.i, t.j)) : null;
    if (t && world.traffic.yolcular.yolsuz(world.idx(t.i, t.j))) hud.say(TOPLU_METIN.yolsuz, -1, -1, null);
    else if (nd?.ne === 'yol') hud.say(ISKELE_METIN.karsiYol, nd.k % world.size, Math.floor(nd.k / world.size), null); // SORULAR 247
    else if (durak >= 0 && DURAK_TALEP.acik) {
      durakAc(durak, tan);
      speech.say(`${d.ad}: ${d.metin}`, true); // dokunuldu: hep okunur
      speech.say(durakCumle(durakVeri(durak, tan)), false);
    } else if (durak >= 0) hud.say(`${d.ikon} ${d.ad}: ${durakSayilari(durak)}`, -1, -1, null, undefined, `${d.ad}: ${d.metin}`);
    else hud.say(`${d.ikon} ${d.ad}: ${d.metin}`, -1, -1, null);
  }
  // SORULAR 252: tamamlanmış kent meydanının taşına dokununca kısa tanıtım
  if (!tan && t && !dertli && !world.rotatable(t.i, t.j) && kentMeydani(world)?.kareler.includes(world.idx(t.i, t.j))) hud.say(bandoView.sayi.bando ? BANDO_METIN.tanitim : KENT_MEYDANI_METIN.tanitim, -1, -1, null);
  // SORULAR 267: kordonun ya da kıyı taşının boş yerine dokununca
  if (!tan && t && !dertli && KORDON.yuru.acik && !world.rotatable(t.i, t.j) && ['kordon', 'kiyi'].includes(world.groundAt(t.i, t.j) ?? '')) hud.say(KORDON_METIN[kordonHal(world, world.idx(t.i, t.j))], -1, -1, null);
  // Not 71: ihtiyaç simgesine ya da binasına dokununca ne istediği (seçim kartının sesinden sonra söylenir)
  const yer = simge ?? t;
  const ih = yer ? ihtiyacAt(world, yer.i, yer.j) : null;
  const ng = yer && ih?.tur === 'ihtiyac' ? nedenAt(world, yer.i, yer.j) : null;
  if (ih) {
    const s = ih.tur === 'bos' ? BOS_METIN.neden[ih.neden] : ih.ne === 'ekmek' ? `🍞 ${KOY_METIN[world.ekmekSoz()]}` : ih.ne === 'su' && world.suUsta ? `💧 ${SU_YONETIM_METIN.yetmiyor}. ${SU_YONETIM_METIN.oner[world.suOner()]}` : ih.ne === 'saglik' ? cagaGore(IHTIYAC_ACIKLAMA.saglik, world.cag) : IHTIYAC_ACIKLAMA[ih.ne];
    // SORULAR 298: halka deponun menzili sanılıyordu; ne olduğu balonda da yazar (sesi aşağıda ayrıca okunur)
    hud.say(ng?.halka ? `${s}. ${NEDEN_KART.halka}` : s, -1, -1, null, undefined, s);
  }
  // Not 114: köyün dışında kalmış tarım yapısı (eski kayıt) yarı ürün verir, nedeni söylenir
  const tb = t ? world.buildingAt(t.i, t.j) : undefined;
  if (tb && !world.koyde(tb)) hud.say(KOY_METIN.disarida, -1, -1, null);
  if (tb && !ih) { const s = pazarOtelSoz(tb); if (s) hud.say(s, -1, -1, null); }
  // SORULAR 236: gara dokununca çalışıp çalışmadığı, çalışmıyorsa ne gerektiği
  const gh = tb && !ih ? world.garHal(tb) : null;
  if (gh) hud.say(GAR_METIN[gh], -1, -1, null);
  // Not 114, 3. aşama: ambara dokununca doluluğu söylenir
  if (tb?.service === 'ambar') hud.say([KOY_METIN.ambarBos, KOY_METIN.ambarYarim, KOY_METIN.ambarDolu][world.ambarDurum()], -1, -1, null);
  // Yaşayan şehir E: derdin nedeni okla (en yakın yapı) ve halkayla (buraya kurarsan yetişir) gösterilir
  nedenView.show(ng, world.terrain, performance.now() / 1000, NEDEN_AYAR.sure, Math.max(1, rig.viewH / 16)); // uzakta kalın çiz, seçilsin
  if (ng) {
    const ek = ng.tur === 'uzak' ? [ng.kaynak ? NEDEN_METIN.uzak : '', ng.halka ? NEDEN_METIN.halka : ''] : [ng.kaynak || ng.tur !== 'paket' ? NEDEN_METIN[ng.tur] : '', ng.halka ? NEDEN_METIN.halka : ''];
    for (const c of ek) if (c) speech.say(c, false);
  }
};

let teamEv: Olay | null = null;

// Takip modu (Yaşayan şehir D): yalnızca kamera ve arayüz
let takip: Takip | null = null;
let takipPan = 0;
/** İzlenen otobüsün ekranda geçen süresi (istek görevi). */
let takipOtobus = 0;
const durakIkon = (tur: number): string => (tur === ISKELE ? '⛴️' : tur ? RAYLAR[tur as RayTuru].ikon : '🚌');
/** Kartı açık durak (SORULAR 233). */
let durakSec: { d: number; tan: TanitimId } | null = null;
function durakAc(d: number, tan: TanitimId): void { durakSec = { d, tan }; durakCiz(); }
function durakVeri(d: number, tan: TanitimId): DurakKartVeri {
  const t = world.traffic, otobus = OTOBUSLERIM.acik && durakTuru(d) === 0 && t.otobusTurlari.length > 0;
  const gar = durakTuru(d) === 1 ? world.garDuraklar.get(durakKare(d))?.service : undefined; // garlı istasyon garın adını taşır
  return { ...t.durakTalep.bilgi(d), ikon: gar ? HIZMETLER[gar].ikon : TANITIM[tan].ikon, ad: gar ? HIZMETLER[gar].ad : TANITIM[tan].ad, arac: durakIkon(durakTuru(d)), ...(otobus ? { otobus: { ekle: (t.otobusSecilen ?? t.otobusKendi) < t.otobusEnCok } } : {}) };
}
function durakCiz(): void {
  const s = durakSec;
  if (!s) return;
  // Durak yıkıldı ya da hattı kapandı
  if (world.traffic.yolcular.durakAt(durakKare(s.d)) !== s.d) { durakSec = null; durakKart.kapat(); return; }
  durakKart.goster(durakVeri(s.d, s.tan));
}
/** Durakta bekleyen ve bugün binen (SORULAR 169), yalnızca ekranda. */
function durakSayilari(d: number): string {
  const y = world.traffic.yolcular, tur = durakTuru(d);
  if (DURAK_TALEP.acik) { const b = world.traffic.durakTalep.bilgi(d); return OTOBUS_METIN.dokun(b.bekleyen, b.binen, durakIkon(tur)); }
  return OTOBUS_METIN.dokun(y.bekleyen(d), y.bugunBinen(d), durakIkon(tur));
}
/** Trendeki yolcunun ineceği durağa yakınlığı (0..1). */
function rayIlerleme(t: Train, k: number): number {
  const r = world.railNet.lines[t.line].route;
  return r.length < 2 ? 1 : 1 - Math.abs(r.indexOf(k) - t.s) / (r.length - 1);
}
const takipPose: Pose = { x: 0, z: 0, dx: 0, dz: 1 };
const takipV = new THREE.Vector3();
/** Son görülen tür ve amaç: araç kaybolunca varış kartı bunlarla yazılır. */
let kartTur: AracTuru | null = null;
let kartAmac: TakipAmac | undefined;
/** Son görülen yaya: varış kartı dururken de günü izlenebilsin (SORULAR 231). */
let kartYaya: import('./sim/traffic').Walker | undefined;
/** Kişi binadayken oyuncu haritayı kaydırdı: kamera o çıkana kadar serbest. */
let gunSerbest = false;
const saatYazi = (h: number) => `${String(Math.floor(h % 24)).padStart(2, '0')}:${String(Math.floor((h % 1) * 60)).padStart(2, '0')}`;
/** Dokunuşa en yakın araç ya da yaya (ekranda en çok `px` piksel uzakta). */
function takipAday(ndc: THREE.Vector2, px = 28): Takip | null {
  const tr = world.traffic, ad: { x: number; y: number; v: Takip }[] = [];
  const ekle = (p: Pose, v: Takip) => {
    takipV.set(p.x, yayaZemin(world.terrain, p), p.z).project(rig.camera);
    if (Math.abs(takipV.x) <= 1 && Math.abs(takipV.y) <= 1) ad.push({ x: takipV.x, y: takipV.y, v });
  };
  for (const c of tr.cars) if (!world.tunnels[c.path[c.k]]) ekle(aracYer(c), { tur: 'arac', id: c.id, vardi: null });
  for (const w of tr.walkers) if (!w.gizli && w.hal !== 'seyir') ekle(yayaKonum(world, w, takipPose), { tur: 'yaya', id: w.id, vardi: null });
  return enYakinAday(ad, ndc.x, ndc.y, innerWidth / innerHeight, px / (innerHeight / 2));
}
function takipBasla(t: Takip): void {
  takip = t;
  takipPan = rig.panSay;
  takipOtobus = 0;
  hud.showTakip(null); // yeni kart: metni yeniden okunsun
  rig.yakinlas(TAKIP_AYAR.yakinlik);
}
function takipBitir(): void {
  if (!takip) return;
  takip = null;
  kartYaya = undefined;
  world.traffic.kisi = null;
  hud.showTakip(null);
  hud.takipIsaret(null);
}
const gunZinciri = (g: KisiGun) => ({ adimlar: [GUN_IKON.ev, ...g.plan.map((d) => GUN_IKON[d.yer])], simdi: g.bitti === 'gun' ? g.plan.length : g.simdi + 1 });
/** İzlenen kişi binada (SORULAR 231): kamera binaya bakar, kart ne yaptığını ve çıkış saatini yazar. */
function gunIceride(g: KisiGun, dt: number, time: number): void {
  const b = g.bina, x = b.i + (b.w ?? 1) / 2, z = b.j + (b.d ?? b.w ?? 1) / 2, y = buildingView.tepe(b);
  if (g.bitti) {
    if (takip!.vardi === null) takip!.vardi = time;
    if (time - takip!.vardi > KISI_GUN.sonBekle) { takipBitir(); return; }
  }
  if (!gunSerbest) {
    const k = 1 - Math.exp(-dt * TAKIP_AYAR.yumusak);
    rig.target.x += (x - rig.target.x) * k;
    rig.target.z += (z - rig.target.z) * k;
    rig.apply();
  }
  takipV.set(x, y + 0.1, z).project(rig.camera);
  hud.takipIsaret((takipV.x + 1) / 2 * innerWidth, (1 - takipV.y) / 2 * innerHeight);
  const kart = takipKart('yaya', null, g.amac, g.bekleyis, false);
  kart.gunlu = true;
  kart.metin = g.soz;
  kart.zincir = gunZinciri(g);
  kart.bitti = !!g.bitti;
  kart.ikon = g.bitti ? '🌙' : GUN_IKON[GUN_AMAC[g.amac] ?? 'gezi'];
  if (g.bitti !== 'yol') kart.not = g.bitti ? KISI_GUN_KART.ozet(g.yer) : KISI_GUN_KART.cikis(saatYazi(g.cikis));
  else kart.ikon = '🚧';
  hud.showTakip(kart);
}
/** Aracın ekranda göründüğü yer (SORULAR 250): kamera, dokunuş ve işaret araçla birlikte gider. */
function aracYer(c: Car): Pose {
  takipPose.kotPay = 0; // aynı nesne yayaya da kullanılır: kordonun yüksekliği araca geçmesin
  return carView.aracYeri(c, takipPose) ? takipPose : aracKonum(world.size, world.roads, c, takipPose, world.tekYon, world.gobekMi(c.path[c.k]));
}
/** Her karede: kamera izlenene kayar, kart güncellenir. Varınca kart biraz kalır, sonra kapanır. */
function takipKare(dt: number, time: number): void {
  if (!takip) return;
  const gun = takip.gun ? world.traffic.kisi : null;
  if (takip.gun && !gun) { takipBitir(); return; } // geri alındı ya da şehir değişti
  if (gun && gun.yaya < 0 && rig.panSay !== takipPan) { takipPan = rig.panSay; gunSerbest = true; } // binadayken gezinmek takibi bitirmez
  if (gun && gun.yaya >= 0) { takip.id = gun.yaya; gunSerbest = false; }
  if (rig.panSay !== takipPan || tools.tool !== 'gez' || editTool !== null) { takipBitir(); return; } // oyuncu kamerayı kaydırdı ya da araç seçti
  const tr = world.traffic;
  // SORULAR 169: otobüse binen yolcu otobüsüyle birlikte izlenir
  const binen = takip.tur === 'yaya' ? tr.yolcular.icinde.find((x) => x.p.id === takip!.id) : undefined;
  const c = takip.tur === 'arac' ? tr.cars.find((x) => x.id === takip!.id) : binen ? tr.cars.find((x) => x.id === binen.arac) : undefined;
  const ray = binen && binen.arac < 0 ? world.railNet.trains.find((x) => x.id === -binen.arac) : undefined;
  const gemi = binen && vapurMu(binen.arac) ? world.vapurSefer.bul(binen.arac, (world.tick + acc / TICK) * TICK) : undefined;
  const w = takip.tur === 'yaya' ? tr.walkers.find((x) => x.id === takip!.id) : undefined;
  if (w) kartYaya = w;
  if (gun && !w) { gunIceride(gun, dt, time); return; }
  if (!c && !w && !ray && !gemi) {
    if (takip.vardi === null) takip.vardi = time;
    if (time - takip.vardi > TAKIP_AYAR.vardiBekle) { takipBitir(); return; }
  }
  if (c) aracYer(c);
  else if (w) yayaKonum(world, w, takipPose);
  else if (ray) [takipPose.x, takipPose.z] = world.railNet.pose(ray, RAY.vagonBoy, 1);
  else if (gemi) [takipPose.x, takipPose.z] = hatNokta(gemi.h, gemi.d);
  if (!w) takipPose.kotPay = 0; // kordondan trene ya da vapura binen kişi
  if (c || w || ray || gemi) {
    const k = 1 - Math.exp(-dt * TAKIP_AYAR.yumusak);
    rig.target.x += (takipPose.x - rig.target.x) * k;
    rig.target.z += (takipPose.z - rig.target.z) * k;
    rig.target.y += (yayaZemin(world.terrain, takipPose) - rig.target.y) * k;
    rig.apply();
    takipV.set(takipPose.x, yayaZemin(world.terrain, takipPose) + 0.25, takipPose.z).project(rig.camera);
    hud.takipIsaret((takipV.x + 1) / 2 * innerWidth, (1 - takipV.y) / 2 * innerHeight);
  } else hud.takipIsaret(null);
  const kart = c && binen ? takipKart('yaya', null, binen.p.amac, ilerlemeOf(c.path.length, c.k, c.t), false)
    : c ? takipKart('arac', c.kind, c.amac, ilerlemeOf(c.path.length, c.k, c.t), false)
    : w ? takipKart('yaya', null, w.amac, ilerlemeOf(w.nodes.length - 1, w.k, w.t), false)
    : ray && binen ? takipKart('yaya', null, binen.p.amac, rayIlerleme(ray, durakKare(binen.iner)), false)
    : gemi && binen ? takipKart('yaya', null, binen.p.amac, gemi.h.a === durakKare(binen.iner) ? 1 - gemi.d / gemi.h.len : gemi.d / gemi.h.len, false)
    : takipKart(takip.tur, kartTur, kartAmac, 1, true);
  // Durakta insan varken dokunuş kişiyi seçer: durağın sayıları da bu kartta (SORULAR 169)
  if (w?.hal === 'bekle' && w.durak !== undefined) kart.ek = durakSayilari(w.durak);
  // Aktarmalı yolcu: bütün yolculuğu gösterilir (SORULAR 236)
  const rota = (w ?? binen?.p)?.rota, adim = (w ?? binen?.p)?.bacak ?? 0;
  if (rota) kart.zincir = { adimlar: [...rota.map((b) => durakIkon(durakTuru(b.bin))), '👋 İn'], simdi: adim };
  if (gun) { kart.zincir = gunZinciri(gun); kart.gunlu = true; }
  else if (takip.tur === 'yaya' && !c && !ray && !gemi && KisiGun.olur(w ?? kartYaya)) kart.gunDugme = true;
  if ((c || ray || gemi) && binen) { kartTur = null; kartAmac = binen.p.amac; } else if (c) { kartTur = c.kind; kartAmac = c.amac; } else if (w) { kartTur = null; kartAmac = w.amac; }
  // Otobüs isteği: bir süre izlendi ya da izlenirken vardı
  if (kartTur !== null && OTOBUSLER.includes(kartTur) && (takipOtobus += dt) >= (c ? ISTEK.izle : 0)) world.missions.isaret('otobus');
  hud.showTakip(kart);
}

// Yerin altı görünümü (SORULAR 94): yalnızca gösterir; metro gibi tek görünüm, Gez aracında
interface Damla { yol: [number, number][]; bas: number; sure: number; vardi: boolean; bina: Building }
let boru: { damla: Damla | null; kacak: boolean } | null = null;
/** Çocuğun bulacağı kaçak (ekip daha yola çıkmamış). */
const acikKacak = () => world.events.list.find((e) => e.boru !== undefined && e.durum === 'bekliyor');
const boruBos = (): [string, string] => (boru?.kacak ? [BORU_KART.kacakBaslik, BORU_METIN.kacak] : [BORU_KART.baslik, BORU_METIN.acilis]);
function boruYaz(baslik: string, metin: string): void { hud.boruKart({ baslik, metin }); speech.say(metin, true); }
function boruAc(): void {
  hud.goGez(); select(null); takipBitir();
  if (trafficMode) { trafficMode = false; cityView.setTrafficVisible(false); hud.setTrafficMode(false); }
  const e = acikKacak();
  boru = { damla: null, kacak: !!e };
  sound.play('tik');
  // Kaçak ekranın dışındaysa o mahalleye git; tam yerini çocuk bulur
  if (e) {
    const x = (e.boru! % world.size) + 0.5, z = Math.floor(e.boru! / world.size) + 0.5;
    planV.set(x, deckHeightAt(world.terrain, x, z), z).project(rig.camera);
    if (Math.abs(planV.x) > 0.6 || planV.y > 0.5 || planV.y < -0.3) rig.odakla(e.i + 0.5, deckHeightAt(world.terrain, e.i + 0.5, e.j + 0.5), e.j + 0.5, 26);
  }
  boruYaz(...boruBos());
}
function boruKapat(): boolean {
  if (!boru) return false;
  boru = null;
  boruView.setDamla(null);
  boruView.update(false, 0, 1);
  hud.boruKart(null); hud.damla(null);
  return true;
}
function boruDokun(t: { i: number; j: number } | null): void {
  const b = t ? world.buildingAt(t.i, t.j) : undefined;
  if (!boru || !b) return;
  boru.damla = null; hud.damla(null); boruView.setDamla(null);
  if (suYapisiMi(b.service)) { boruYaz(BORU_KART.baslik, BORU_METIN.kaynak); return; }
  const d = damlaYolu(world, world.boru, b);
  if (!d) return;
  boruView.setDamla(d.yol);
  // Bütün yol ekrana sığsın: ortasına bak, gerekirse uzaklaş
  const xs = d.yol.map((p) => p[0]), zs = d.yol.map((p) => p[1]), x = (Math.min(...xs) + Math.max(...xs)) / 2, z = (Math.min(...zs) + Math.max(...zs)) / 2;
  const boy = Math.hypot(Math.max(...xs) - Math.min(...xs), Math.max(...zs) - Math.min(...zs));
  rig.odakla(x, deckHeightAt(world.terrain, x, z), z, rig.maxViewH);
  rig.viewHTarget = Math.min(rig.maxViewH, Math.max(rig.viewHTarget, (boy + 6) / Math.min(innerHeight < 460 ? 0.65 : 1, innerWidth / innerHeight)));
  if (!world.hasSupply(b, 'su')) { boruYaz(BORU_KART.baslik, world.suUsta ? SU_YONETIM_METIN.boru : BORU_METIN.yetmiyor); return; }
  boru.damla = { yol: d.yol, bas: performance.now() / 1000, sure: damlaSuresi(d.yol), vardi: false, bina: b };
  boruYaz(BORU_KART.damla, BORU_METIN.cikti[d.kaynak.service as keyof typeof BORU_METIN.cikti]);
}
function boruKare(simdi: number): void {
  if (!boru) return;
  if (tools.tool !== 'gez' || editTool !== null || ders.aktif || tur.aktif || ogretici.aktif) { boruKapat(); return; }
  const d = boru.damla, t = d ? (simdi - d.bas) / d.sure : 1;
  boruView.update(true, simdi, rig.viewH, gfx.level >= 2, t, d?.yol);
  const kacak = !!acikKacak();
  if (kacak !== boru.kacak) { boru.kacak = kacak; if (!d) { const [baslik, metin] = boruBos(); hud.boruKart({ baslik, metin }); } }
  if (!d) return;
  const [x, z] = yolNokta(d.yol, t);
  takipV.set(x, deckHeightAt(world.terrain, x, z) + 0.05, z).project(rig.camera);
  hud.damla((takipV.x + 1) / 2 * innerWidth, (1 - takipV.y) / 2 * innerHeight);
  if (t >= 1 && !d.vardi) { d.vardi = true; sound.play('sevinc'); hud.boruKart({ baslik: BORU_KART.damla, metin: BORU_METIN.vardi }); speech.say(BORU_METIN.vardi, false); }
  if (simdi > d.bas + d.sure + BORU.kal) { boru.damla = null; hud.damla(null); boruView.setDamla(null); const [baslik, metin] = boruBos(); hud.boruKart({ baslik, metin }); }
}

/** Not 127: karedeki tanıtılacak öğe (öncelik: durak, iskele, gişe, ray, geçit, lamba, bisiklet yolu). */
function tanitimAt(i: number, j: number): TanitimId | null {
  if (!world.inBounds(i, j)) return null;
  const k = world.idx(i, j);
  if (world.cableEnd(k) >= 0) return 'teleferik';
  if (world.isIskele(k)) return 'iskele';
  if (world.metroStops[k]) return 'metroDurak';
  if (world.stops[k]) return world.rails[k] === 2 ? 'tramvayDurak' : 'trenDurak';
  if (world.gise[k]) return 'gise';
  if (world.yayaUst[k]) return world.yayaUst[k] === 2 ? 'yayaUstAsansor' : 'yayaUst';
  if (world.otobus[k]) return 'otobusDurak';
  if (world.rails[k]) return world.rails[k] === 2 ? 'tramvayYolu' : 'trenYolu';
  if (world.crossings[k]) return 'gecit';
  if (world.lamps[k]) return 'yolLambasi';
  if (world.setler[k] && world.kiyiKaresi(k)) return 'kiyiSeti';
  if (world.bikes[k]) return 'bisiklet';
  if (tools.tool === 'ray' && world.metro[k]) return 'metroYolu';
  return null;
}

/** Seçili süs ya da hizmet binası (seçim kartı ve vurgu). */
let selected: { i: number; j: number } | null = null;
/** Seçim kartında 🔀 Taşı’ya basıldı: sonraki dokunuş seçili öğeyi oraya götürür. */
let tasiyor = false;
/** Not 119: kartı açık ev, dükkân ya da fabrika. */
/** boya: renk sırası açık; adim: bu kart açıkken boyama için geri al adımı atıldı (art arda denenen renkler tek adım, Not 18). */
let binaSec: { id: number; i: number; j: number; surum: string; boya?: boolean; adim?: boolean } | null = null;
function binaSecKapat(): void { if (binaSec) { binaSec = null; hud.showBina(null); } }
function binaAc(i: number, j: number, oku: boolean): void {
  const b = world.buildingAt(i, j), g = binaBilgi(world, b);
  if (!b || !g) return;
  binaSec = { id: b.id, i: b.i, j: b.j, surum: '' };
  cityView.setPreview([{ i: b.i, j: b.j, ok: true }]);
  binaKare();
  if (!oku) return;
  if (soundSettings.oku.yapim) speech.say(`${g.ad}.`, true);
  if (g.durum !== 'eksik' && soundSettings.oku.yapim) speech.say(BINA_KART.soz[g.durum], false);
  if (g.kazanc?.neden && soundSettings.oku.yapim) speech.say(BINA_KART.kazancSoz[g.kazanc.neden], false);
}
/** Kart açıkken bina büyür, ihtiyacı değişir ya da yıkılırsa kart da değişir. */
function binaKare(): void {
  if (!binaSec) return;
  const v = world.version, surum = `${v.buildings}.${v.needs}.${world.tax}.${world.mode}.${Math.floor(world.tick / 20)}`;
  if (surum === binaSec.surum) return;
  binaSec.surum = surum;
  const b = world.buildingAt(binaSec.i, binaSec.j), g = b?.id === binaSec.id ? binaBilgi(world, b) : null;
  if (g) hud.showBina(g, binaSec.boya); else { binaSecKapat(); cityView.setPreview([]); }
}
/** SORULAR 270: toplanma tabelasının kart satırı. */
function toplanmaSatir(k: number): string {
  const a = toplanmaAlani(world, k);
  return toplanmaKart(a.kareler.length, a.evler.length) + (a.eksik ? ` · ${TOPLANMA_METIN[a.eksik]}` : '');
}
/** Seçim kartında rüzgâr gülü ve güneş panelinin hâli; onarım yüzdesi kart açıkken ilerler (SORULAR 300). */
function elektrikSatir(b: Building | null): string | undefined {
  return b && world.gulAriza.has(world.idx(b.i, b.j)) ? FIRTINA_KART.gul.secimAriza(Math.floor(world.gulOnarim(world.idx(b.i, b.j))! * 100)) : b && world.gulBagli.has(world.idx(b.i, b.j)) ? FIRTINA_KART.gul.secimDurdu : world.elektrikUsta && (b?.service === 'gunes' || b?.service === 'ruzgar') ? ELEKTRIK_KART.secim(Math.round(elektrikPayi(b.service, world.ay) * 100)) : undefined;
}
function select(t: { i: number; j: number } | null, sessiz = false): void {
  tasiyor = false;
  kasabaOnay = null;
  takimAdSec = false;
  binaSecKapat();
  const r = t ? world.rotatable(t.i, t.j) : null;
  selected = r ? t : null;
  if (!r) { hud.showSelection(null); cityView.setPreview([]); return; }
  const b = r.kind === 'hizmet' ? r.b : null;
  const n = b ? b.w ?? 1 : 1, m = b ? b.d ?? n : 1, i0 = b ? b.i : t!.i, j0 = b ? b.j : t!.j;
  const tiles: { i: number; j: number; ok: boolean; su?: boolean }[] = (b?.gol?.g ?? []).map((k) => ({ i: k % world.size, j: Math.floor(k / world.size), ok: true, su: true }));
  for (let dj = 0; dj < m; dj++) for (let di = 0; di < n; di++) tiles.push({ i: i0 + di, j: j0 + dj, ok: true });
  cityView.setPreview(tiles);
  const info = r.kind === 'sus' ? SUSLAR[r.id] : { ikon: hizmetIkon(r.b.service!, world.cag), ad: world.binaAdi(r.b) };
  const kargo = r.kind === 'hizmet' && r.b.service === 'kargo' ? kargoKart(world.idx(r.b.i, r.b.j)) : undefined;
  const ayni = b ? kurulanlar(world, b.service!) : [];
  const cati = depoCati(b);
  const koy = muhtarBilgi(), takim = takimBilgi(world, b ?? undefined), uzay = uzayKartBilgi(b);
  hud.showSelection({ sabit: !!b?.gol, tatbikat: r.kind === 'sus' && r.id === 'toplanma' && TOPLAN.acik && !toplanmaAlani(world, world.idx(t!.i, t!.j)).eksik, ikon: info.ikon, ad: info.ad, koy, takim, uzay, kargo, depo: cati ? SU_YONETIM_KART.cati(cati.catilar.length, cati.ortak) + (cati.catilar.length ? SU_YONETIM_KART.oran(Math.round(cati.oran * 100)) : '') : r.kind === 'sus' && r.id === 'toplanma' ? toplanmaSatir(world.idx(t!.i, t!.j)) : elektrikSatir(b), calisan: b ? world.hizmetIsi.get(b) ?? HIZMETLER[b.service!].calisan : 0, bul: b ? { sira: ayni.indexOf(b) + 1, adet: ayni.length } : undefined });
  if (cati && !sessiz) depoParlat(cati);
  if (sessiz) return; // 🔍 ile gezerken aynı ad her adımda yeniden okunmasın
  // Not 83: ad 🏗️ Yapım ile, ipucu 💡 İpuçları ile; ipucu ilk birkaç kez okunur, sonra kendiliğinden susar
  const s = secimOkunacak(soundSettings, info.ad, T.secim.ipucu, kargo?.soz || undefined);
  if (s.metin) speech.say(s.metin, true);
  if (s.ipucuOkundu) { ipucuSaydi(soundSettings); sesPanel.kaydet(); }
  if (koy && soundSettings.oku.yapim) speech.say(koy.tamam ? KOY_METIN.muhtarTamam : KOY_METIN.muhtarEksik, false);
  if (uzay && uzay.engel !== 'yol' && soundSettings.oku.yapim) { speech.say(uzay.metin, false); if ('kurak' in uzay && uzay.kurak) speech.say(UZAY_METIN.kurak, false); }
  // Yolu yoksa nedeni zaten ihtiyaç balonu söyler
  if (takim && takim.engel !== 'yol' && soundSettings.oku.yapim) speech.say(takim.ad ? `${TAKIM_METIN.var} ${takim.ad}. ${takim.ogut}` : takim.engel ? TAKIM_METIN.engel[takim.engel] : TAKIM_METIN.calisiyor, false);
}
/** SORULAR 203: ad listesi açık mı; seçim değişince kapanır. */
let takimAdSec = false;
/** Takım kartı: eksik şart için doğru araç, ad listesi, ad seçimi. */
function takimDugme(ne: 'git' | 'ad' | 'destek', no?: number): void {
  const b = selected && world.buildingAt(selected.i, selected.j), g = takimBilgi(world, b || undefined);
  if (!b || !g) return;
  if (ne === 'destek') {
    const s = takimDestekle(world, g.spor);
    if (s === 'verildi') { dirty = true; sound.play('alkis'); }
    hud.say(TAKIM_METIN.destek[s], -1, -1, null);
    hud.takimKart(takimBilgi(world, b), takimAdSec);
    return;
  }
  if (ne === 'ad') {
    if (no === undefined) { takimAdSec = true; speech.say(TAKIM_METIN.adSec, true); }
    else {
      takimAdSec = false;
      if (takimAdi(world, g.spor, no)) { dirty = true; sound.play('sevinc'); }
      speech.say(`${TAKIM_ADLARI[no - 1]}.`, true);
    }
    hud.takimKart(takimBilgi(world, b), takimAdSec);
    return;
  }
  // Kurulmuş takım: gücün ilk eksiği bir hizmetse onu aç
  if (g.ad) {
    const id = gucAraci(g);
    if (!id) return;
    if (!world.isUnlocked('hizmet', id)) { hud.say(T.butce.kilitli(kilitNufus('hizmet', id)), -1, -1, null, 'haber', T.butce.kilitliSoz); return; }
    select(null);
    hud.goTo({ arac: 'hizmet', hizmet: id, yer: [b.i, b.j] });
    if (hudRoot.classList.contains('alt-cubuk')) hud.openDrawer(false);
    hud.say(g.ogut, -1, -1, null);
    return;
  }
  if (!g.engel || g.engel === 'kis') return;
  const yer: [number, number] = [b.i, b.j], okul = g.engel === 'lise' ? 'lise' : 'okul';
  if ((g.engel === 'lise' || g.engel === 'okul') && !world.isUnlocked('hizmet', okul)) { hud.say(T.butce.kilitli(kilitNufus('hizmet', okul)), -1, -1, null, 'haber', T.butce.kilitliSoz); return; }
  const engel = g.engel;
  select(null);
  hud.goTo(engel === 'yol' ? { arac: 'yol', yol: 1, yer } : engel === 'sporcu' ? { arac: 'konut', yog: 0, yer } : { arac: 'hizmet', hizmet: okul, yer });
  if (hudRoot.classList.contains('alt-cubuk')) hud.openDrawer(false);
  hud.say(TAKIM_METIN.engel[engel], -1, -1, null);
}
/** Ekranda görünen hava: oyuncu havayı kapattıysa açık. */
const gokHava = (): Hava => olcumHava ?? (havaAyar === 'kapali' ? ACIK_HAVA : hafiflet(havaZorla ?? world.hava, havaAyar === 'hafif'));
/** Teknoloji merkezi ya da fırlatma rampası seçiliyse kartı. */
const uzayKartBilgi = (b?: Building | null): UzayBilgi | RampaBilgi | null => uzayBilgi(world, b ?? undefined, havaAyar === 'kapali') ?? rampaBilgi(world, b ?? undefined, gokHava());
/** Rampa kartı: eksik şarta götür ya da geri sayımı başlat. */
function rampaDugme(b: Building, g: RampaBilgi, ne: string): void {
  if (ne === 'firlat') {
    if (!uzayFirlat(world, gokHava())) { hud.uzayKart(uzayKartBilgi(b)); return; } // hava bu arada değişmiş olabilir
    dirty = true;
    world.gunlugeYaz('🚀', UZAY_KART.gokteGunluk);
    hud.goGez(); select(null); takipBitir(); tekKart.kapat();
    if (hudRoot.classList.contains('alt-cubuk')) hud.openDrawer(false);
    firlatmaView.basla();
    world.kalkis = true;
    kalkisAn = -1; kalkisPan = rig.panSay;
    rig.odakla(b.i + (b.w ?? 1) / 2, firlatmaView.yer.y, b.j + (b.d ?? 1) / 2, FIRLATMA.yakin);
    speech.say(UZAY_METIN.sayim, true);
    return;
  }
  if (g.gokte || g.engel === 'uydu') {
    const m = merkezOf(world);
    if (m) { rig.odakla(m.i + 1.5, cornerHeight(world.terrain, m.i, m.j), m.j + 1.5, 14); select({ i: m.i, j: m.j }); return; }
    select(null); hud.goTo({ arac: 'hizmet', hizmet: 'teknoloji', yer: [b.i, b.j] });
  } else if (g.engel === 'yol') { select(null); hud.goTo({ arac: 'yol', yol: 1, yer: [b.i, b.j] }); } else return;
  if (!g.engel) return;
  if (hudRoot.classList.contains('alt-cubuk')) hud.openDrawer(false);
  hud.say(UZAY_METIN.rampa[g.engel], -1, -1, null);
}
let kalkisAn = -1, kalkisPan = 0;
/** Kalkışın gerçek saniyeyle akışı: rakam, ses, uzaklaşan kamera (çocuk kaydırınca kamera bırakılır), kutlama. */
function kalkisKare(dt: number): void {
  firlatmaView.update(dt, gfx.level);
  const t = firlatmaView.t;
  if (t === null) return;
  const an = Math.floor(t), S = FIRLATMA.sayim;
  if (an !== kalkisAn) {
    kalkisAn = an;
    if (an < S) { hud.geriSayim(String(S - an)); sound.play('sayim'); }
    else hud.geriSayim(an < S + 2 ? UZAY_KART.kalkis : null);
    if (an === FIRLATMA.atesle) sound.play('roket');
  }
  if (rig.panSay === kalkisPan && t > S) rig.viewHTarget = Math.max(rig.viewHTarget, Math.min(FIRLATMA.uzak, FIRLATMA.yakin + (t - S) * 2.4));
  if (t < FIRLATMA.sure) return;
  firlatmaView.bitir();
  world.kalkis = false;
  hud.geriSayim(null);
  const y = firlatmaView.yer;
  if (!world.takvimOlay) takvimView.kutla(new THREE.Vector3(y.x, y.y - 1.6, y.z), TAKIM_NESE.kutlamaSn);
  hud.say(`🛰️ ${UZAY_METIN.yolda}`, Math.floor(y.x), Math.floor(y.z), null, 'rehber', UZAY_METIN.yolda); // yeri olan balon daha uzun kalır
}
/** SORULAR 207: uydunun sıradaki aşaması, rengi ve eksik şarta götürme. */
function uzayDugme(ne: 'basla' | 'renk' | 'git' | 'firlat' | 'foto', no = 0): void {
  const b = selected && world.buildingAt(selected.i, selected.j), g = uzayKartBilgi(b || null);
  if (!b || !g) return;
  if ('rampa' in g) { rampaDugme(b, g, ne); return; }
  if (ne === 'foto') { if (g.gokte) uyduFoto(); return; }
  if (ne === 'git') {
    if (g.rampaGerek) {
      select(null); hud.goTo({ arac: 'hizmet', hizmet: 'firlatma', yer: [b.i, b.j] });
      if (hudRoot.classList.contains('alt-cubuk')) hud.openDrawer(false);
      hud.say(UZAY_METIN.hazir, -1, -1, null);
      return;
    }
    if (!g.engel) return;
    const engel = g.engel, id = engel === 'universite' ? 'universite' : 'ruzgar', yer: [number, number] = [b.i, b.j];
    select(null);
    hud.goTo(engel === 'yol' ? { arac: 'yol', yol: 1, yer } : { arac: 'hizmet', hizmet: id, yer });
    if (hudRoot.classList.contains('alt-cubuk')) hud.openDrawer(false);
    hud.say(UZAY_METIN.engel[engel], -1, -1, null);
    return;
  }
  if (ne === 'renk') {
    if (uzayRenk(world, no)) { dirty = true; sound.play('tik'); }
    if (soundSettings.oku.yapim) speech.say(`${UYDU_RENK[no].ad}.`, true);
  } else {
    const s = uzayBasla(world);
    if (s === 'basladi') { dirty = true; sound.play('sevinc'); hud.setMoney(world.money, world.tax, world.budgetPerDay()); if (soundSettings.oku.yapim) speech.say(UZAY_METIN.suruyor[g.simdi!], true); }
    else if (s === 'para') { sound.play('olmaz'); hud.say(UZAY_METIN.para, -1, -1, null); }
  }
  hud.uzayKart(uzayKartBilgi(b));
}
/** SORULAR 167: seçili bina muhtarlıksa köyünün bilgisi. */
function muhtarBilgi(): KoyBilgi | null {
  const b = selected && world.buildingAt(selected.i, selected.j);
  return b?.service === 'belediye' && world.koyHizmeti(b) ? koyBilgi(world, b) : null;
}
let muhtarSurum = '';
/** Açık "Köyü kasaba yap" sorusunun sonucu; seçim değişince kapanır. */
let kasabaOnay: KasabaSonuc | null = null;
/** Kart açıkken köy değişirse kart da değişir. */
function muhtarKare(): void {
  if (!selected || tasiyor) return;
  const v = world.version, surum = `${selected.i}.${selected.j}.${v.buildings}.${v.zones}.${v.roads}.${v.paths}.${Math.floor(world.tick / 20)}`;
  if (surum === muhtarSurum) return;
  muhtarSurum = surum;
  const g = muhtarBilgi(), b = world.buildingAt(selected.i, selected.j);
  if (kasabaOnay && g && b && !surum.startsWith(kasabaSurum)) { kasabaOnay = kasabaSor(b); } // şehir değişti: sonuç da değişmiş olabilir
  hud.koyKart(g, kasabaOnay);
  hud.takimKart(takimBilgi(world, b), takimAdSec);
  hud.uzayKart(uzayKartBilgi(b));
  if (b?.service === 'ruzgar') hud.secimSatir(elektrikSatir(b));
}
let kasabaSurum = '';
function kasabaSor(b: Building): KasabaSonuc | null {
  const v = world.version;
  kasabaSurum = `${selected!.i}.${selected!.j}.${v.buildings}.${v.zones}.${v.roads}.${v.paths}.`;
  return kasabaSonuc(world, b, World.fromSave(JSON.parse(JSON.stringify(world.toSave()))));
}
/** Muhtarlık kartındaki "Köyü kasaba yap": önce sonuç kartı, onaylanırsa yapılır (geri alınabilir). */
function kasaba(ne: 'sor' | 'yap' | 'kalsin'): void {
  const g = muhtarBilgi(), b = selected && world.buildingAt(selected.i, selected.j);
  if (!g || !b) return;
  if (ne === 'sor') {
    kasabaOnay = kasabaSor(b);
    if (!kasabaOnay) return;
    hud.koyKart(g, kasabaOnay);
    speech.say([KOY_METIN.kasabaSor, ...(kasabaOnay.tarim.length ? [KOY_METIN.kasabaTarim] : []), ...(kasabaOnay.kopuk.length ? [KOY_METIN.kasabaKopuk] : [])].join(' '), true);
    return;
  }
  if (ne === 'kalsin') { kasabaOnay = null; hud.koyKart(g); sound.play('tik'); return; }
  geriAl.before(world);
  if (!kasabaYap(world, g.koy)) { geriAl.cancel(); return; }
  geriAl.commit(world); hud.setCityUndo(true); dirty = true;
  koyGosterBitir();
  select(null);
  sound.play('sevinc');
  hud.say(KOY_METIN.kasabaOldu, b.i, b.j, null);
}
/** Köyün kendisi ya da bir eksiğin konacağı yerler parlar. `adet`: bakılırken köydeki sayı (artınca iş bitti). */
let koyGoster: { m: { i: number; j: number }; id: KoyIhtiyacId | null; adet: number; surum: string; bitis: number } | null = null;
/** Danışmanın gösterdiği dar yol (SORULAR 234); aynı örtüyü kullanır, ikisi birlikte yanmaz. */
let darGoster: { kareler: number[]; tur: number; surum: number; bitis: number } | null = null;
/** İstek kartının gösterdiği yerler (SORULAR 277); aynı örtü. `son`: düğmeye yeniden basınca sıradaki yer. */
let istekGoster: { arac: ToolId; kareler: number[]; surum: string; bitis: number } | null = null;
/** Su kartının tahmini saatte bir ve şehir değişince yenilenir. */
let suKartSon: { anahtar: string; kart: SuKarti } | null = null;
function suKartiAl(): SuKarti {
  const anahtar = [Math.floor(world.tick / TICKS_PER_HOUR), world.version.buildings, world.version.zones, world.version.roads, world.suKisinti, world.kampanya, world.sizintiSayisi, world.seed].join();
  if (suKartSon?.anahtar !== anahtar) suKartSon = { anahtar, kart: suKarti(world) };
  return suKartSon.kart;
}
let istekSon = { bolge: '', imza: '', sira: 0 };
const ISTEK_ARAC = { r: 'konut', c: 'ticaret', i: 'sanayi' } as const;
function koyGosterBitir(): void { if (koyGoster || darGoster || istekGoster) { koyGoster = darGoster = istekGoster = null; cityView.setKoyYer(null); } }
function darGosterKare(time: number): void {
  const g = darGoster;
  if (!g) return;
  if (tools.tool === 'yol' && !editTool) g.bitis = Math.max(g.bitis, time + 4); // yol aracı eldeyken sönmesin
  if (time > g.bitis) { koyGosterBitir(); return; }
  if (world.version.roads !== g.surum) {
    g.surum = world.version.roads;
    const kalan = g.kareler.filter((k) => world.roads[k] === g.tur); // genişleyen kare söner
    if (!kalan.length) { koyGosterBitir(); return; }
    cityView.setKoyYer(kalan, CITY_COL.darYol);
  }
  cityView.koyNabiz(time, g.bitis - time);
}
function istekKare(time: number): void {
  const g = istekGoster;
  if (!g) return;
  if (tools.tool === g.arac && !editTool) g.bitis = Math.max(g.bitis, time + 4); // bölge aracı eldeyken sönmesin
  if (time > g.bitis || editTool || boru) { koyGosterBitir(); return; }
  const surum = `${world.version.zones}.${world.version.buildings}.${world.version.roads}`;
  if (surum !== g.surum) {
    g.surum = surum;
    const kalan = g.kareler.filter((k) => !world.buildingAt(k % world.size, Math.floor(k / world.size)) && !world.roads[k] && world.zones[k] === istekBoya); // boyanan ya da dolan kare söner
    if (!kalan.length) { koyGosterBitir(); return; }
    cityView.setKoyYer(kalan, CITY_COL.istek);
  }
  cityView.koyNabiz(time, g.bitis - time);
}
/** Gösterilen karelerin bugünkü bölgesi: 0 boş; dolmayı bekleyenlerde bölgenin kendisi. */
let istekBoya = 0;
function koyGosterKare(time: number): void {
  const g = koyGoster;
  if (!g) return;
  if (g.id && tools.tool === 'hizmet' && tools.service === g.id && !editTool) g.bitis = Math.max(g.bitis, time + KOY_KART.koySure); // araç eldeyken sönmesin
  if (time > g.bitis) { koyGosterBitir(); return; }
  const v = world.version, surum = `${v.buildings}.${v.zones}.${v.roads}.${v.paths}.${v.terrain}.${v.rails}`;
  if (surum !== g.surum) {
    g.surum = surum;
    const b = world.buildingAt(g.m.i, g.m.j), bilgi = b?.service === 'belediye' ? koyBilgi(world, b) : null;
    if (!bilgi || (g.id && world.serviceCount(g.id) > g.adet)) { koyGosterBitir(); return; } // kuruldu ya da köy kalmadı
    cityView.setKoyYer(g.id ? koyYerleri(world, bilgi.koy, g.id) : bilgi.koy.kareler);
  }
  cityView.koyNabiz(time, g.bitis - time);
}
function koyParlat(m: { i: number; j: number }, id: KoyIhtiyacId | null): void {
  erisimBitir();
  koyGosterBitir();
  koyGoster = { m, id, adet: id ? world.serviceCount(id) : 0, surum: '', bitis: performance.now() / 1000 + (id ? KOY_KART.sure : KOY_KART.koySure) };
}
/** Muhtarlık kartında ihtiyaca dokunuldu: varsa binaya gider; yoksa yerleri parlar, Arcade'da yapı da seçilir. */
function koyEksik(id: KoyIhtiyacId): void {
  const g = muhtarBilgi(), m = selected, x = g?.ihtiyac.find((y) => y.id === id);
  if (!g || !m || !x) return;
  if (x.durum === 'kilitli') { hud.say(T.butce.kilitli(kilitNufus('hizmet', id)), -1, -1, null, 'haber', T.butce.kilitliSoz); return; }
  if (x.bina) { // köyde var: göster; yola bağlı değilse nedenini söyle
    hud.onLocate(x.bina.i, x.bina.j);
    select({ i: x.bina.i, j: x.bina.j });
    if (x.durum === 'yolsuz') hud.say(KOY_METIN.muhtarYolsuz, -1, -1, null);
    return;
  }
  if (x.durum === 'var') { hud.say(KOY_METIN.muhtarYetisir, -1, -1, null); return; }
  const yer = enYakinKare(koyYerleri(world, g.koy, id), world.size, [m.i, m.j]);
  select(null);
  if (yer) koyParlat(m, id); else koyParlat(m, null);
  const git = yer ?? g.koy.merkez;
  if (hud.yardim === 'arcade') hud.goTo(yer ? { arac: 'hizmet', hizmet: id, yer: git } : { arac: 'konut', yog: 2, yer: git });
  else hud.onLocate(...git);
  if (hudRoot.classList.contains('alt-cubuk')) hud.openDrawer(false); // telefonda çekmece parlayan yerleri örterdi; araç kurma etiketinde görünür
  hud.say(yer ? KOY_METIN.muhtarYer : KOY_METIN.muhtarYerYok, -1, -1, null);
}

/** Not 142: aylık raporun kart görünümü (son kapanan ay; yoksa açık ay). Açılınca 📊 noktası söner. */
function krediSonra(oldu: boolean): void {
  sound.play(oldu ? 'sevinc' : 'olmaz');
  if (oldu) { dirty = true; hud.setMoney(world.money, world.tax, world.budgetPerDay()); }
}
/** SORULAR 255, 2. adım: seçim değişince kasa ve söz yenilenir. */
function ticaretSonra(soz: string): void { dirty = true; sound.play('tik'); hud.setMoney(world.money, world.tax, world.budgetPerDay()); hud.onSpeak(soz, true); }
function tesvikGorunum(b: ButceGun): TesvikGorunum {
  const t = world.tesvik, s = world.tesvikSon, P = world.plan, ad = (no: number) => (no ? P.bolge(no)?.ad ?? '—' : EKONOMI_USTA_KART.destek.sehir);
  const liste = (z: TesvikSektor) => {
    const say = new Map<number, number>();
    world.zones.forEach((x, k) => { if (x === z && P.kare[k]) say.set(P.kare[k], (say.get(P.kare[k]) ?? 0) + 1); });
    const nolar = [...say].filter(([no]) => P.bolge(no)).sort((x, y) => y[1] - x[1]).slice(0, TESVIK.bolge).map(([no]) => no);
    return [0, ...nolar].map((no) => ({ no, ad: ad(no), aylik: b.sektor[z] * world.tesvikPay(z, no) * TESVIK.indirim, bos: world.tesvikBos(z, no) }));
  };
  return {
    simdi: t && { ...t, kalan: t.son - world.day, yer: ad(t.alan) }, son: s && { ...s, yer: ad(s.alan), ogut: tesvikOgut(s) },
    secenek: t ? { 2: [], 3: [] } : { 2: liste(2), 3: liste(3) },
  };
}
function destekGorunum(b: ButceGun): DestekGorunum {
  const d = world.destek, t = d.teklif, issiz = world.issiz;
  return {
    ...(world.tesvikVar && world.population >= TESVIK.nufus ? { tesvik: tesvikGorunum(b) } : {}), issiz, yardim: d.yardim, tutar: b.yardim, donus: b.yardimDonus, ogut: destekOgut(issiz / Math.max(1, world.population), d.yardim),
    teklif: t ? { ikon: hizmetIkon(t, world.cag), ad: hizmetAd(t, world.cag), fiyat: HIZMET_FIYAT[t].fiyat, pay: HIZMET_FIYAT[t].fiyat * DESTEK.sartli.pay, bakim: HIZMET_FIYAT[t].bakim, ay: d.son - world.day, kabul: d.kabul } : null,
  };
}
function birikimGorunum(b: ButceGun): BirikimGorunum {
  const k = world.kredi, bilgi = k && krediBilgi(k), ana = k ? kalanAna(k) : 0, { tutar, taban } = world.birikim;
  return {
    tutar, faiz: taban * BIRIKIM.faiz, teklif: world.krediTeklifler(b), ogut: birikimOgut({ birikim: tutar, borc: !!k, para: world.money, ayGider: b.gider + (bilgi?.taksit ?? 0) }),
    kredi: k && bilgi ? { ...bilgi, oran: k.kosul?.oran, kalan: k.kalan, ana, yeter: world.money >= ana } : null,
  };
}
function ticaretGorunum(b: ButceGun): TicaretGorunum {
  const t = world.ticaret, g = world.gida, h = world.ham, n = Math.min(12, world.day), dis = sehirSatis(world).dis;
  const fiyat = Array.from({ length: n }, (_, k) => dunyaFiyat(world.seed, 'mal', world.day - n + 1 + k));
  const ekmek = g.ihtiyac - (g.ekmek - g.ithal), mal = h.dukkan - h.mal;
  return {
    fiyat, dis, stok: t.stok, vergi: b.disSatis, bekle: t.bekle, tasima: world.tasima,
    ogut: ticaretOgut(fiyat[n - 1], dis, t, t.stok >= world.stokKapasite),
    alim: {
      ekmek: { eksik: Math.max(0, ekmek), al: t.al.ekmek, tutar: Math.max(0, ekmek) * world.ithalFiyat('ekmek'), uret: ekmekUretim(world) },
      mal: { eksik: Math.max(0, mal), al: t.al.mal, tutar: Math.max(0, mal) * world.ithalFiyat('mal') },
    },
  };
}
/** Karne yarışı (SORULAR 305): iki oyuncu da aynı tohumla, sıfırdan, Usta Başkan'da başlar. */
function yarisKur(seed: number, harita: MapType, boyut: number, sure: number, rakip: Rakip | null, haber: string): void {
  const t = OYUN_TURU.usta;
  newWorld(harita, seed, t.mod, 'gunumuz', boyut, t.yardim);
  world.yaris = { sure, farkli: false, rakip };
  dirty = true;
  hud.say(haber, -1, -1, null); sound.play('sevinc');
}
/** Okunan yarış dosyası: bu yarışınsa karne eklenir, değilse davet gösterilir. */
function yarisDosyasi(metin: string): void {
  const d = yarisOku(metin);
  if (typeof d === 'string') { hud.yarisGeldi(null, d); return; }
  if (!ayniYaris(world, d)) { hud.yarisGeldi(d); return; }
  world.yaris!.rakip = { ad: d.ad, farkli: d.farkli, yillar: d.yillar };
  dirty = true;
  hud.yarisGeldi(null);
}
function karneGorunum(): KarneGorunum | null {
  if (!world.karneVar) return null;
  const k = world.karne, hepsi = mahalleler(world), g = gerideKalan(hepsi);
  // Tutan ölçüt de tam olmayabilir: önce tutmayanlar, hepsi tutuyorsa en düşüğü
  const tut = g && MAHALLE_SIRASI.filter((o) => !g.m.gecen.includes(o)), eksik = g && (tut!.length ? tut! : [[...MAHALLE_SIRASI].sort((a, b) => g.m.pay[a] - g.m.pay[b])[0]]);
  return { yaris: world.yaris, yillar: k.yillar, suren: surenYil(k, world.population), ay: k.ay + 1, geride: g && { ad: mahalleAdi(world, g.m, hepsi), eksik: eksik!.map((o) => `${MAHALLE_OLCUT[o].ikon} ${MAHALLE_OLCUT[o].ad}`) } };
}
function raporGorunum(): RaporGorunum | null {
  if (world.mode !== 'simulasyon') return null;
  const D = world.butce;
  D.yeni = false; // 📊 noktasını hud kendisi söndürür (kart çizilirken yeniden çizim olmasın)
  const { r, acik } = gosterilecek(D), o = raporOzet(r);
  const kalemler = o.kalemler.slice(0, RAPOR.enCokKalem).map((k) => ({ ikon: KALEMLER[k.id].ikon, ad: KALEMLER[k.id].ad, tutar: k.tutar, gider: k.gider }));
  const son = D.gecmis.map((g) => { const x = raporOzet(g); return { ad: AYLAR[g.ay].slice(0, 3), net: x.net }; });
  const M = RAPOR_METIN, parca: string[] = [];
  if (o.enGelir) parca.push(M.gelirSoz[o.enGelir]);
  if (o.enGider) parca.push(M.giderSoz[o.enGider]);
  if (!acik) parca.push(o.net >= 0 ? M.arttiSoz : M.azaldiSoz);
  return { ay: AYLAR[r.ay], acik, kalemler, son, cumle: parca.join(' ') };
}

/** Kargo deposu kartı (Not 37): kamyonet sayısı ve kısa durum. */
/** soz: okunan hâl, sayısız (sayılı cümlenin kaydı olmaz, bütünü tarayıcı sesine düşerdi; Not 133). */
function kargoKart(key: number): { n: number; durum: string; soz: string } {
  const n = world.kamyonetOf(key), d = world.kargo.depolar.get(key);
  const parca: string[] = [], soz: string[] = [];
  if (d) {
    parca.push(KARGO_METIN.durum(Math.min(d.istek, d.kapasite), d.istek));
    parca.push(d.bekleyen ? KARGO_METIN.yetmiyor(d.bekleyen) : KARGO_METIN.yetiyor);
    soz.push(d.bekleyen ? KARGO_METIN.sozBekleyen : `${KARGO_METIN.yetiyor}.`);
  }
  if (world.kargo.uzak) { parca.push(KARGO_METIN.uzak(world.kargo.uzak)); soz.push(KARGO_METIN.sozUzak); }
  if (world.mode === 'simulasyon') parca.push(KARGO_METIN.bakim(n * KARGO.kamyonetBakim));
  return { n, durum: parca.join(' · '), soz: soz.join(' ') };
}

/** Büyümek için bir şey bekleyen binalar, ihtiyaca göre (en çok bekleyen önce, en çok iki tür). */
function waitingNeeds(): { ikon: string; ad: string; n: number }[] {
  const c = new Map<Ihtiyac, number>();
  for (const need of world.blocked.values()) c.set(need, (c.get(need) ?? 0) + 1);
  return [...c.entries()].sort((a, b) => b[1] - a[1]).slice(0, 2).map(([k, n]) => ({ ikon: IHTIYAC_BILGI[k].ikon, ad: IHTIYAC_BILGI[k].ad, n }));
}

// ---------- 10 Kasım (SORULAR 251, 2. adım) ----------
/** Törenin tiki ve kalan gerçek saniyesi. Tike bağlı: başka şehir ya da kayıt açılınca kendiliğinden biter. */
let anmaTik = -1, anmaKalan = 0;
/** Önceki karede bandonun duyulma payı (konser bitince alkış). */
let bandoOnce = 0;
function anmaGunu(): boolean { return !world.merkez && world.takvimOlay?.id === 'anma'; }
function anmaSurer(): boolean { return anmaKalan > 0 && world.tick === anmaTik; }
/** Her adımdan sonra: 09.05'e şimdi mi gelindi. Görev Modu'nda ve açılış ekranının arkasında tören yok. */
function anmaBasla(): boolean {
  if (world.merkez || baslangic.isOpen || !anmaAni(world.ay, world.hour, world.year, TICKS_PER_HOUR)) return false;
  anmaTik = world.tick; anmaKalan = ANMA.sure;
  sound.play('anma');
  return true;
}
function anmaKare(dt: number, gercek: number): void {
  const dur = anmaSurer(), gun = anmaGunu();
  if (dur) anmaKalan -= gercek; // yavaş cihazda da sirenle birlikte biter
  walkPay.value += ((dur ? 0 : 1) - walkPay.value) * Math.min(1, dt * 5);
  buildingView.yarim.value += ((gun ? 1 : 0) - buildingView.yarim.value) * Math.min(1, dt * 1.2);
  hud.anma(gun && world.hour >= ANMA.saat && world.hour < ANMA.yaziBit ? dur : null);
}

/** Gölge anahtarı: showWorld ilk açılışta da yazar, o yüzden ondan önce tanımlı. */
let lastShadowKey = '';
let seenCag = -1;
/** Görünümleri verilen şehre göre yeniden kur. */
function showWorld(w: World, keepCam = false): void {
  if (w !== world) seenCag = -1;
  yonetKapat();
  if (surus) surusBitir();
  w.kalkis = false; // görünüm yenilenince kalkış da biter (uydu zaten gökte sayılır)
  if (typeof hud !== 'undefined') hud.geriSayim(null);
  if (terrainView) {
    for (const v of [terrainView, cityView, buildingView, junctionView, iconView, decorView, animalView, bikeView, railView, cableView, vapurView, barajView, gemiView, ucakView, tarimView, inekView, garajView, kuleSaatiView, parkView, acilirView, olayView, suView, sahneView, mevsimIzView, kediIzView, asmaIsikView, macIsikView, mahyaView, kiralikView, yeniView, meydanView, bandoView, takvimView, gocView, firlatmaView, uyduView, planView, arsaView, arsaYapiView, satildiView, oylamaView, boruView, surusView]) { stage.scene.remove(v.group); v.dispose(); }
    stage.scene.remove(carView.group);
    carView.dispose();
    koyGosterBitir();
    boruKapat();
    if (erisimGoster) { if (keepCam) erisimGoster.surum = ''; else erisimBitir(); } // Not 113: başka şehirde söner
  }
  if (typeof editTool !== 'undefined' && editTool) stopEditing(); // atölyeden başka şehre geçiş
  world = w;
  // Not 32: sim yardımında görevler seyrek ve zor; Not 8: ham madde zinciri yalnızca simde zorunlu
  // SORULAR 200: yardım şehre ait; yazılmamış eski kayıt cihazdaki ayarı alır
  w.yardimSec(w.yardim ?? eskiYardim());
  if (typeof hud !== 'undefined') hud.setYardim(w.yardim!);
  w.events.yas = loadYas() ?? 'kucuk'; // SORULAR 164: seçilmediyse bugünkü liste
  if (!keepCam) hud.openDrawer(false); // Not 119: yeni haritada eski çekmece açık kalmasın
  if (typeof selected !== 'undefined' && selected) { selected = null; hud.showSelection(null); }
  if (typeof binaSec !== 'undefined') binaSecKapat();
  // Şehirde arazi düzenleme fırçası (atölyedekinin kurallı hali)
  const prevTerra = typeof terraTool !== 'undefined' ? terraTool : null;
  terraTool = new EditTool(world, pickTile, true);
  if (prevTerra) { terraTool.brush = prevTerra.brush; terraTool.size = prevTerra.size; }
  terraTool.onRefuse = () => { world.refused = null; hud.say(T.butce.yetmez, -1, -1, 'yapim'); sound.play('olmaz'); };
  if (input.tool === prevTerra) input.tool = terraTool;
  world.traffic.maxCars = quality.isTouch ? 150 : 300;
  world.traffic.maxWalkers = quality.isTouch ? 100 : 200;
  terrainView = new TerrainView(world.terrain);
  smoothKey = ''; // yeni arazi: yumuşak yüzey ilk karede kurulur
  cityView = new CityView(world);
  cityView.setTrafficVisible(trafficMode);
  buildingView = new BuildingView(world);
  carView = new CarView(world, world.traffic.maxCars, world.traffic.maxWalkers + TOPLANMA.enCok);
  junctionView = new JunctionView(world);
  iconView = new IconView(ICONS);
  iconView.group.userData.noAO = true; // son işlemde simge balonları AO almasın (gri hale)
  decorView = new DecorView(world);
  highlight?.tex.dispose();
  highlight = new Highlight(world.size); bulBitis = 0; bulSon = null; ceteleTur = null; ceteleSurum = ''; yikVurgu = false;
  buildingView.highlight = decorView.highlight = terrainView.highlight = highlight;
  railView = new RailView(world);
  cableView = new CableView(world);
  vapurView = new VapurView(world, buildingView.yarim);
  barajView = new BarajView(world, (u) => terrainView.golMalzemesi(u));
  gemiView = new GemiView(world);
  ucakView = new UcakView(world);
  tarimView = new TarimView(world);
  inekView = new InekView(world);
  garajView = new GarajView(world);
  kuleSaatiView = new KuleSaatiView(world);
  parkView = new ParkView(world, decorView);
  acilirView = new AcilirView(world);
  olayView = new OlayView(world, (b) => buildingView.tepe(b));
  suView = new SuView(world);
  sahneView = new SahneView(world, (a) => carView.model(a), (b) => buildingView.tepe(b));
  carView.park = sahneView.park;
  mevsimIzView = new MevsimIzView(world);
  kediIzView = new KediIzView(world);
  asmaIsikView = new AsmaIsikView(world);
  macIsikView = new MacIsikView(world);
  mahyaView = new MahyaView(world);
  kiralikView = new LevhaView(world, { yazi: 'KİRALIK', renk: '#c8452f', yan: 1, enCok: DURGUN_IZ.enCok, uzak: DURGUN_IZ.uzak, anahtar: (w) => (w.ekoHava < -DURGUN_IZ.bas ? w.ekoHava.toFixed(2) : null), liste: (w) => kiralikDukkanlar(w, w.ekoHava) });
  yeniView = new LevhaView(world, { yazi: 'YENİ', renk: '#2f8a55', yan: -1, enCok: TESVIK.levha, uzak: TESVIK.uzak, anahtar: (w) => (w.tesvik && w.tesvikVar ? `${w.tesvik.bas}|${w.tesvik.gelen}` : null), liste: yeniGelenler });
  meydanView = new MeydanView(world);
  bandoView = new BandoView(world);
  planView = new PlanView(world);
  arsaView = new ArsaView(world);
  arsaYapiView = new ArsaYapiView(world);
  satildiView = new LevhaView(world, { ...ARSA_YAPI.levha, yan: 1, enCok: ARSA.enCok * 2, anahtar: (w) => (ARSA_YAPI.acik && w.arsalar.some((a) => !a.kuruldu) ? `${w.arsalar.map((a) => `${a.no}${a.kuruldu ? 'k' : ''}`)}|${w.version.roads}` : null), liste: (w) => w.arsalar.filter((a) => !a.kuruldu).map((a) => arsaKapi(w, a)) });
  oylamaView = new OylamaView(world);
  boruView = new BoruView(world);
  planSeen = '';
  takvimView = new TakvimView(world);
  railView.setUnderground(typeof tools !== 'undefined' && tools.tool === 'ray');
  animalView = new AnimalView(world);
  gocView = new GocView(world);
  firlatmaView = new FirlatmaView(world);
  uyduView = new UyduView(world);
  bikeView = new BikeView(world);
  surusView = new SurusView(world);
  seenNeeds = -1;
  resetSoundWatch();
  if (typeof tools !== 'undefined') syncCoverage();
  if (typeof hud !== 'undefined') { hud.setCag(world.cag, world.map, world.events.yas); if (!hizmetVar(tools.service, world.cag, world.map)) { tools.service = 'park'; hud.setService('park'); } if (!susVar(tools.decor, world.map, world.events.yas, world.cag)) { tools.decor = 'cicek'; hud.setDecor('cicek'); } hud.setEconomy(world.mode === 'simulasyon'); hud.akademiKilit = (id) => !world.akademi.has(id); hud.refreshLocks(); seenRekor = world.rekor; seenRozet = world.rozetToplam; }
  stage.scene.add(terrainView.group, cityView.group, buildingView.group, carView.group, junctionView.group, iconView.group, decorView.group, animalView.group, bikeView.group, railView.group, cableView.group, vapurView.group, barajView.group, gemiView.group, ucakView.group, tarimView.group, inekView.group, garajView.group, kuleSaatiView.group, parkView.group, acilirView.group, olayView.group, suView.group, sahneView.group, mevsimIzView.group, kediIzView.group, asmaIsikView.group, macIsikView.group, mahyaView.group, kiralikView.group, yeniView.group, meydanView.group, bandoView.group, takvimView.group, gocView.group, firlatmaView.group, uyduView.group, planView.group, arsaView.group, arsaYapiView.group, satildiView.group, oylamaView.group, boruView.group, surusView.group);
  lambaSar(stage.scene);
  stage.fitSunToMap(world.terrain.size);
  if (!keepCam) rig.setMapSize(world.terrain.size);
  hud.setMap(HARITALAR[world.map].ad, world.seed);
  hud.setCityName(world.ad);
  autosaveTime = 0;
  lastShadowKey = '';
  autoQuality.reset();
  yonetKur();
}

function newWorld(map: MapType | 'demo', seed = randomSeed(), mode: Mod = 'serbest', cag: Cag = 'gunumuz', size: number = HARITA_BOYU.normal, yardim: Yardim = eskiYardim(), hizli = false): void {
  const w = map === 'demo' ? buildDemoCity(cag) : new World(seed, size, { map });
  if (map !== 'demo') { w.mode = mode; if (!hizli) w.gelis = { hak: 0, ay: 0, geldi: 0 }; }
  w.yardimSec(yardim);
  w.cag = cag;
  geriAl.clear(); hud.setCityUndo(false);
  otoYok = map === 'demo';
  showWorld(w);
  if (map === 'demo') { rig.target.set(32, 1, 32); rig.viewHTarget = 30; }
  dirty = false;
  if (map === 'ozel') startEditing();
}

// ---------- Harita atölyesi ----------
let editTool: EditTool | null = null;
/** Şehirde ⛰️ Arazi aracı. */
let terraTool: EditTool;

function startEditing(): void {
  editTool = new EditTool(world, pickTile);
  input.tool = editTool;
  hud.setEditing(true);
  hud.setBrush(editTool.brush);
  hud.setBrushSize(editTool.size);
  hud.setUndo(false);
  rig.target.set(32, 1, 32);
  rig.viewHTarget = 34;
}

function stopEditing(): void {
  if (!editTool) return;
  editTool = null;
  input.tool = tools.tool === 'arazi' ? terraTool : tools;
  hud.setEditing(false);
}

// ---------- Kayıt ----------
/** Kayıt bir sonraki çizimden hemen sonra yapılır: o anki ekran küçük resim olarak saklanır. */
let pendingSave: SlotId | null = null;
let autosaveTime = 0;
/** Deneme şehri otomatik kayda yazılmaz (çocuğun şehrinin üstüne geçmesin). */
let otoYok = false;
/** SORULAR 322: oyun döngüsünde üst üste hata olursa durdurur ve "Yeniden aç" kartını gösterir. */
const koruma = new HataKoruma(document.getElementById('hud')!, {
  durdu: (soz) => { sound.pause(true); oku('yapim', soz, true); },
  yenile: () => adresle('?devam'),
  yeni: () => adresle('?guvenli'),
  kendiSehri: () => !otoYok && !gm(),
});
const AUTOSAVE_SECONDS = 30;
const thumbCanvas = document.createElement('canvas');
thumbCanvas.width = 192; thumbCanvas.height = 120;

function thumbnail(): string | undefined {
  try {
    const src = stage.renderer.domElement;
    const ctx = thumbCanvas.getContext('2d')!;
    // Ortadan 16:10 kırp
    const ar = 192 / 120;
    let w = src.width, h = src.height;
    if (w / h > ar) w = h * ar; else h = w / ar;
    ctx.fillStyle = '#bfe3f2';
    ctx.fillRect(0, 0, 192, 120);
    ctx.drawImage(src, (src.width - w) / 2, (src.height - h) / 2, w, h, 0, 0, 192, 120);
    return thumbCanvas.toDataURL('image/jpeg', 0.7);
  } catch { return undefined; }
}

/** Fotoğraf (SORULAR 206): bir sonraki kare ihtiyaç simgeleri olmadan çizilir ve hemen ardından alınır. */
let fotoIste = false;
function fotoAl(day: { skyTop: { getHexString(): string }; skyBottom: { getHexString(): string } }): YeniFoto | null {
  try {
    const src = stage.renderer.domElement, k = fotoKesim(src.width, src.height, rig.tepe), c = document.createElement('canvas');
    c.width = k.en; c.height = k.boy;
    const ctx = c.getContext('2d')!, gok = ctx.createLinearGradient(0, 0, 0, k.boy);
    gok.addColorStop(0, `#${day.skyTop.getHexString()}`); gok.addColorStop(1, `#${day.skyBottom.getHexString()}`);
    ctx.fillStyle = gok; ctx.fillRect(0, 0, k.en, k.boy); // tuvalin göğü saydam
    ctx.drawImage(src, k.x, k.y, k.w, k.h, 0, 0, k.en, k.boy);
    return { veri: c.toDataURL('image/jpeg', FOTO.nitelik), ad: world.ad || T.baslik, ay: AYLAR[world.ay], yil: world.year };
  } catch { return null; }
}

/** Çağ geçişi fotoğrafı (SORULAR 206, 2. adım): bir kare başka bir kamerayla ve ek görünümler olmadan çizilir; ekrana çıkmaz. */
let cekim: { f: YeniFoto | null } | null = null;
let sonYil = 0, ciftBak = false;
const ciftAdi = () => `${world.map}-${world.seed}-${world.cag}`;
function gizliCek(kam: FotoKamera): YeniFoto | null {
  const o = { x: rig.target.x, y: rig.target.y, z: rig.target.z, h: rig.viewH, yaw: rig.yaw }, trafik = trafficMode;
  const kur = (c: FotoKamera) => { rig.target.set(c.x, c.y, c.z); rig.viewH = c.h; rig.yaw = c.yaw; rig.tepe = !!c.tepe; rig.apply(); };
  const c: { f: YeniFoto | null } = { f: null };
  cekim = c;
  try {
    cityView.setCoverage(null); buildingView.setCoverage(null); cityView.setLinkView(false); cityView.setKoyView(false); cityView.setYerView(null); cityView.setTrafficVisible(false);
    buildingView.buyumesiz = true;
    kur(kam);
    kare(last);
  } finally {
    cekim = null; buildingView.buyumesiz = false;
    kur(o); syncCoverage(); cityView.setTrafficVisible(trafik);
  }
  return c.f;
}
/** SORULAR 207: uydudan fotoğraf: tam tepeden, bütün şehir. */
function uyduFoto(): void {
  select(null);
  const c = stage.renderer.domElement, f = gizliCek(uyduKamera(world.buildings.values(), world.size, c.width, c.height));
  kare(last); // ekranda oyuncunun kendi görünümü kalsın
  if (f) fotoKart.geldi({ ...f, uydu: true }, UZAY_METIN.foto);
}
/** Çağ değişti ama görünüm henüz eski: "önce" resmi. Albümde iki yer yoksa çekilmez. */
function ciftOnce(): void {
  const cift = ciftAdi(), yeni = world.cag;
  if (!fotoAlbum.ciftOlur(cift)) return;
  const k = ciftYeri(world.buildings.values(), { x: rig.target.x, y: rig.target.y, z: rig.target.z, h: rig.viewH, yaw: rig.yaw });
  if (k.x !== rig.target.x || k.z !== rig.target.z) k.y = deckHeightAt(world.terrain, k.x, k.z);
  const eski = [...world.buildings.values()].find((b) => b.cag && b.cag !== yeni)?.cag;
  if (!eski) return;
  world.cag = eski;
  let f: YeniFoto | null = null;
  try { f = gizliCek(k); } finally { world.cag = yeni; }
  if (f) fotoAlbum.ekle({ ...f, yil: sonYil || f.yil, cift, hal: 'once', kam: k, saat: world.hour });
}
/** Bütün binalar yenilenince, "önce"nin saatinde ve aynı yerden "sonra" resmi. */
function ciftSonra(): void {
  const cift = ciftAdi(), o = fotoAlbum.bekleyen(cift);
  if (!o?.kam || world.eskiBina > 0) return;
  const fark = Math.abs(world.hour - (o.saat ?? 12));
  if (Math.min(fark, 24 - fark) > FOTO.saatPay || buildingView.animating || world.events.shake > 0 || tools.tool !== 'gez' || editTool !== null || ogretici.aktif || ders.aktif || tur.aktif) return;
  const f = fotoAlbum.ciftBitir(cift, fotoAlbum.liste.length < FOTO.enCok ? gizliCek(o.kam) : null);
  if (!f) return;
  kare(last); // ekranda oyuncunun kendi görünümü kalsın
  fotoKart.ciftGeldi(f); hud.say(FOTO_METIN.yenilendi, -1, -1, 'olay');
}

/** Son kaydın yapılamama nedeni. */
let kayitSorun: 'hata' | KayitNeden | null = null;
function saveTo(slot: SlotId, withThumb: boolean): boolean {
  if (slot === 'oto' && otoYok) return false;
  kayitSorun = koruma.sayac.saglam ? null : 'hata';
  if (kayitSorun) return false; // hatalı durum son sağlam kaydın üstüne yazılmasın
  const ok = writeSave(slot, world.toSave(), {
    map: world.map, seed: world.seed, population: world.population, savedAt: Date.now(), ...(world.ad ? { ad: world.ad } : {}),
    thumb: withThumb ? thumbnail() : undefined,
  });
  if (!ok) kayitSorun = kayitNedeni();
  if (slot !== 'oto' && ok) dirty = false;
  if (slot === 'oto' && !ok) kayitUyarisi();
  return ok;
}
/** Otomatik kayıt yapılamıyor (depo dolu ya da kapalı): açılışta bir kez, kaybedilecek bir şehir varken söyle. */
let kayitUyarildi = false;
function kayitUyarisi(): void {
  if (!HATA_KORUMA.acik || kayitUyarildi || document.hidden || baslangic.isOpen || world.mesgul || !(world.buildings.size || world.traffic.roadCount)) return;
  kayitUyarildi = true;
  nedenKarti();
}
/** Kaydın neden yapılamadığını söyleyen kart (SORULAR 326). Oyundaki hata geçicidir: dosya önerilmez, beklenir. */
function nedenKarti(): void {
  const n = kayitSorun ?? 'dolu', tamam: [string, () => void] = [HATA_KART.tamam, () => undefined];
  uyariKarti(hudRoot, HATA_METIN[n], n === 'hata' ? [tamam] : [[HATA_KART.dosya, dosyaKartta], tamam], n === 'hata' ? '' : HATA_KART[`${n}Alt`]);
  oku('yapim', HATA_METIN[n], true);
}
/** Şehri dosya olarak indir. Dosyadaki şehir saklanmış sayılır: "kaydetmedin" uyarısı çıkmaz. */
function menuDosya(): void {
  dosyaIndir(dosyaYap(world.toSave(), world.ad), dosyaAdi(world.ad, world.day));
  dosyaHatirlandi(Date.now());
  dirty = false;
}
function dosyaKartta(): void {
  menuDosya();
  if (menu.isOpen) menu.toast(dosyaHazir(), 6000); else hud.say(T.menu.dosyaKaydedildi, -1, -1, 'yapim');
}
const dosyaHazir = () => `${T.menu.dosyaKaydedildi} ${DOSYA_KART.nerede}`;
/** SORULAR 326: şehir büyüyünce ve sonra arada bir, sakin bir anda şehri dosyada saklamayı öğret. */
function dosyaOgret(t: number): void {
  if (otoYok || t - sonDokunus < DOSYA_OGRET.sessiz || !tekKart.bos || speech.okuyor || document.hidden || hudRoot.querySelector('.hatakart, .news:not([hidden])')) return; // haber balonuyla üst üste binmesin
  if (tools.tool !== 'gez' || menu.isOpen || baslangic.isOpen || editTool !== null || surus || takip || gm() || world.mesgul || world.kalkis || anmaSurer() || ogretici.aktif || ders.aktif || tur.aktif) return;
  if (world.events.bekleyenler().length || !dosyaHatirlat(world.population, Date.now())) return;
  dosyaHatirlandi(Date.now());
  uyariKarti(hudRoot, DOSYA_METIN.hatirla, [[HATA_KART.dosya, dosyaKartta], [HATA_KART.sonra, () => undefined]], loadYas() === 'buyuk' ? '' : DOSYA_KART.buyuk, dosyaAdimlari());
  oku('yapim', DOSYA_METIN.hatirla, true);
}

function loadFrom(slot: SlotId): boolean {
  const d = readSave(slot);
  if (!d) return false;
  try { showWorld(World.fromSave(d)); world.sakinAcilis(); } catch { return false; }
  otoYok = false;
  geriAl.clear(); hud.setCityUndo(false);
  dirty = slot === 'oto'; // otomatik kayıt kalıcı yuva sayılmaz
  return true;
}


const hud = new Hud(document.getElementById('hud')!, {
  // Not 112: Planla aracı
  planSec: (no) => { tools.planNo = no; tools.planSil = false; planCekmece(); },
  planSilgi: () => { tools.planSil = !tools.planSil; planCekmece(); },
  planYeni: () => planYeniKart(),
  planOlustur: (ad, renk, hazir) => {
    geriAl.before(world);
    const no = world.plan.yeni(ad, renk, hazir);
    if (!no) { geriAl.cancel(); return; }
    tools.planNo = no; tools.planSil = false;
    if (tools.planBekleyen) world.plan.boya(tools.planBekleyen, no);
    tools.planBekleyen = null;
    geriAl.commit(world); hud.setCityUndo(true); dirty = true;
    sound.play('bolge');
    planCekmece();
    hud.say(world.plan.koyBolgesi(no) ? PLAN_METIN.olduKoy : world.plan.sanayiBolgesi(no) ? PLAN_METIN.olduSanayi : world.plan.merkezBolgesi(no) ? PLAN_METIN.olduMerkez : world.plan.okulBolgesi(no) ? PLAN_METIN.olduOkul : world.plan.eglenceBolgesi(no) ? PLAN_METIN.olduEglence : world.plan.dogaBolgesi(no) ? PLAN_METIN.olduDoga : PLAN_METIN.oldu, -1, -1, 'yapim');
  },
  planVazgec: () => { tools.planBekleyen = null; },
  cetele: () => { hud.bolgeKart(null); hud.ceteleKart(cetele(world), ceteleTur); },
  ceteleSec,
  bilgi: (t) => ({ ogeler: ogeBilgileri(world, t ? [t] : undefined), sozlu: world.events.yas === 'kucuk', indirim: bakimIndirimi(world), ister: { 1: bolgeIster(world, 1), 2: bolgeIster(world, 2), 3: bolgeIster(world, 3) } }),
  bilgiDiger: (b) => ({ ogeler: digerBilgileri(world, b), sozlu: world.events.yas === 'kucuk', yol: yolGideri(world) }),
  bilgiDigerAd: (ad) => { sound.play('tik'); speech.say(ad, true); },
  bilgiAd: (t) => { const z = (CETELE_BOLGE as readonly string[]).indexOf(t) + 1; sound.play('tik'); speech.say(`${z ? BINA_AD[z as 1 | 2 | 3].ad : hizmetAd(t as HizmetIdT, world.cag)}.`, true); },
  bolgelerim: () => { if (hud.bolgeKartAcik) hud.bolgeKart(null); else { hud.ceteleKapat(); hud.bolgeKart({ satirlar: [], goster: planGoster }); bolgeKartCiz(); } },
  bolgeKapat: () => hud.bolgeKart(null),
  bolgeAc: (no) => {
    bolgeAcikNo = bolgeAcikNo === no ? 0 : no;
    bolgeKartCiz();
    if (!bolgeAcikNo) return;
    const b = bolgeBilgi(world, no);
    if (b.organize) speech.say(b.organize.oldu ? ORGANIZE_METIN.soz : b.organize.evli ? ORGANIZE_METIN.evliSoz : ORGANIZE_METIN.eksikSoz, true);
    else if (b.carsi) speech.say(b.carsi.oldu ? CARSI_METIN.soz : b.carsi.fabrika ? CARSI_METIN.fabrikaSoz : b.carsi.dukkan < CARSI.enAz ? CARSI_METIN.dukkanSoz : CARSI_METIN.bulusmaSoz, true);
    else if (b.okul) speech.say(b.okul.oldu ? OKUL_YOLU_METIN.soz : b.okul.fabrika ? OKUL_YOLU_METIN.fabrikaSoz : !b.okul.okul ? OKUL_YOLU_METIN.okulSoz : OKUL_YOLU_METIN.evSoz, true);
    else if (b.eglence) speech.say(!b.eglence.oldu ? EGLENCE_SEMTI_METIN.eksikSoz : turizm(world).bagli ? EGLENCE_SEMTI_METIN.soz : `${EGLENCE_SEMTI_METIN.soz} ${EGLENCE_SEMTI_METIN.yolSoz}`, true);
    else if (b.doga) speech.say(b.doga.oldu ? KORULUK_METIN.soz + (b.doga.yol ? '' : ` ${KORULUK_METIN.yolSoz}`) : b.doga.agac < KORULUK.enAz ? KORULUK_METIN.agacSoz : KORULUK_METIN.binaSoz, true);
    else if (b.ev) speech.say(b.eksik.length ? PLAN_METIN.eksikSoz : PLAN_METIN.tamamSoz, true);
  },
  bolgeGit: (no) => {
    const m = world.plan.merkez(no);
    if (!m) return;
    rig.odakla(m.x, deckHeightAt(world.terrain, m.x, m.z), m.z, PLAN.kamera);
    planView.vurgula(no, PLAN.parlama, performance.now() / 1000);
    speech.say(bolgeSozu(no), true);
  },
  bolgeAd: (no, ad) => {
    geriAl.before(world);
    if (world.plan.adDegistir(no, ad)) { geriAl.commit(world); hud.setCityUndo(true); dirty = true; } else geriAl.cancel();
    bolgeKartCiz();
  },
  bolgeSil: (no) => {
    geriAl.before(world);
    if (!world.plan.kaldir(no)) { geriAl.cancel(); return; }
    geriAl.commit(world); hud.setCityUndo(true); dirty = true;
    sound.play('yik');
    speech.say(PLAN_METIN.silindi, true);
    bolgeKartCiz();
    if (!world.plan.numaralar.length) hud.bolgeKart(null);
  },
  bolgeGoster: () => { planGoster = !planGoster; bolgeKartCiz(); },
  rotateLeft: () => rig.rotateStep(-1),
  rotateRight: () => rig.rotateStep(1),
  zoomIn: () => rig.zoomBy(0.7),
  zoomOut: () => rig.zoomBy(1.4),
  openMenu: () => menu.open(),
  openAyar: () => menu.open('ayar'),
  // Araç seçilince ipucu sesli okunur (okumayı bilmeyen çocuk için)
  olayaGit: () => {
    // Not 82: sıradaki yardım bekleyen olay; her dokunuşta bir sonrakine geçer, kamera gider ve olay anlatılır.
    const L = world.events.bekleyenler();
    if (!L.length) return;
    const ev = L[olaySira++ % L.length];
    const def = olayTanimi(ev);
    hud.onLocate(ev.i, ev.j);
    hud.say(ev.ara ? KEDI_METIN.ara : `${def.basladi} ${ev.yonet ? YONET_METIN.cagri : def.komsu || ev.iz ? def.yardimYok : EKIP_METIN.dokun}`, ev.i, ev.j, null);
  },
  nereye: (b) => {
    const y = istekYeri(world, b), arcade = hud.yardim === 'arcade';
    erisimBitir(); koyGosterBitir(); takipBitir();
    if (y.durum === 'yok') {
      if (arcade) hud.goTo({ arac: 'yol' });
      hud.say(ISTEK_YERI_METIN.yok, -1, -1, null);
      return;
    }
    const imza = y.yerler.map((l) => l[0]).join();
    istekSon = { bolge: b, imza, sira: istekSon.bolge === b && istekSon.imza === imza ? (istekSon.sira + 1) % y.yerler.length : 0 };
    const kareler = y.yerler.flat();
    istekBoya = world.zones[kareler[0]];
    const yer = yerOrtasi(world.size, y.yerler[istekSon.sira]);
    // Dolmayı bekleyen yerde yapılacak iş yok: araç açılmaz. Usta Başkan'da aracı oyuncu bulur.
    if (arcade && y.durum !== 'dolacak') hud.goTo({ arac: ISTEK_ARAC[b], yer });
    else { hud.goGez(); hud.onLocate(...yer); }
    istekGoster = { arac: ISTEK_ARAC[b], kareler, surum: '', bitis: performance.now() / 1000 + ISTEK_YERI.sure };
    hud.say(ISTEK_YERI_METIN[b][y.durum], ...yer, null);
  },
  oyYer: () => {
    const o = world.oylama, m = o?.mahalle;
    if (!o || !m) return;
    oyCerceve = performance.now() / 1000 + OYLAMA.mahalle.sure;
    if (o.kazanan !== undefined) {
      const id = o.secenek[o.kazanan], yer = oylamaYeri(world, m.kare, id) ?? o.yer;
      if (hud.yardim === 'arcade') hud.goTo({ arac: 'hizmet', hizmet: id, yer });
      else if (yer) hud.onLocate(...yer);
      return;
    }
    // Oylama sürerken mahallenin tamamı görünsün
    const n = world.size, x = m.kare.map((k) => k % n), z = m.kare.map((k) => Math.floor(k / n));
    const [x0, x1, z0, z1] = [Math.min(...x), Math.max(...x) + 1, Math.min(...z), Math.max(...z) + 1], ci = (x0 + x1) / 2, cj = (z0 + z1) / 2;
    takipBitir(); hud.goGez();
    rig.odakla(ci, cornerHeight(world.terrain, Math.floor(ci), Math.floor(cj)), cj, Math.min(rig.maxViewH, Math.max(18, (x1 - x0 + z1 - z0) * 1.1 / Math.min(1, innerWidth / innerHeight))));
  },
  oyVer: (k) => { if (oyVer(world, k)) { sound.play('sevinc'); dirty = true; } },
  butceRapor: () => raporGorunum(),
  karne: () => karneGorunum(),
  yarisBasla: (sure, harita) => yarisKur(randomSeed(), harita, haritaBoyu(harita, 'normal'), sure, null, YARIS_METIN.basladi),
  yarisKatil: (d) => yarisKur(d.seed, d.harita, d.size, d.sure, d.yillar.length || d.ad ? { ad: d.ad, farkli: d.farkli, yillar: d.yillar } : null, YARIS_METIN.katildin),
  yarisGonder: () => {
    const y = world.yaris; if (!y) return;
    dosyaIndir(yarisYaz({ harita: world.map, seed: world.seed, size: world.size, sure: y.sure, ad: world.ad ?? '', farkli: y.farkli, yillar: world.karne.yillar }), dosyaAdi(world.ad, world.day).replace(/^minik-sehir-/, 'minik-sehir-yaris-'));
  },
  yarisDosya: () => dosyaSec((metin) => yarisDosyasi(metin)),
  yarisSakla: () => dosyaIndir(dosyaYap(world.toSave(), world.ad), dosyaAdi(world.ad, world.day)),
  karneGit: () => { const g = gerideKalan(mahalleler(world)); if (g) { hud.goGez(); rig.odakla(g.m.i + 0.5, cornerHeight(world.terrain, g.m.i, g.m.j), g.m.j + 0.5, 20); } },
  kredi: () => {
    const k = world.kredi, ana = k ? kalanAna(k) : 0;
    return { aktif: k ? { ...krediBilgi(k), oran: k.kosul?.oran, kalan: k.kalan, ana, yeter: world.money >= ana } : null, red: { kucuk: world.krediNeden('kucuk'), buyuk: world.krediNeden('buyuk') } };
  },
  krediAl: (id) => { const ok = world.krediAl(id); if (ok && !otoYok) hafta.say({ kredi: 1 }); krediSonra(ok); },
  ekonomi: () => {
    if (!world.ekoUstaMi) return null;
    const b = world.budgetPerDay(), durum = dalgaDurum(world.seed, world.day), taksit = world.kredi ? krediBilgi(world.kredi).taksit : 0;
    const yedekAy = Math.max(0, world.money + world.birikim.tutar) / Math.max(1, b.gider + taksit);
    const seri = Array.from({ length: Math.min(12, world.day) }, (_, k, n = Math.min(12, world.day)) => dalga(world.seed, world.day - n + 1 + k));
    return { ...(world.ticaretVar ? { ticaret: ticaretGorunum(b) } : {}), ...(world.birikimVar ? { birikim: birikimGorunum(b) } : {}), ...(world.destekVar ? { destek: destekGorunum(b) } : {}), basit: world.ekoBasit, durum, ogut: ekoOgut(durum, yedekAy, b.gelir - b.gider - taksit), seri, guc: world.ekoGuc, ...(CEKIM.acik && world.population > CEKIM.bas ? { cekim: world.cekim } : {}), vergi: b.vergi, devlet: b.devlet, oteki: b.gelir - b.vergi - b.devlet, yedekAy, ...(EKONOMI_USTA.hibe.acik ? { hibe: { iyi: hibeIyi(world.hibe), kosul: world.hibeKosul() } } : {}) };
  },
  birikimOyna: (n) => {
    const M = EKONOMI_USTA_METIN.birikim;
    if (world.birikimOyna(n)) ticaretSonra(n > 0 ? M.yatti : M.cekildi); else hud.onSpeak(n > 0 ? M.kasaAz : M.hesapBos, true);
  },
  tesvikBasla: (s, alan) => { const ok = world.tesvikBasla(s, alan); sound.play(ok ? 'sevinc' : 'olmaz'); if (ok) { dirty = true; hud.setMoney(world.money, world.tax, world.budgetPerDay()); } },
  yardimAyar: (d) => { if (world.yardimAyar(d)) ticaretSonra(EKONOMI_USTA_METIN.destek.yardim[d]); },
  sartliCevap: (k) => { if (world.sartliCevap(k)) ticaretSonra(EKONOMI_USTA_METIN.destek[k ? 'kabul' : 'gec']); },
  ustaKrediAl: (t, v) => { const ok = world.ustaKrediAl(t, v); if (ok && !otoYok) hafta.say({ kredi: 1 }); krediSonra(ok); },
  ticaretBekle: (bekle) => { if (world.ticaretBekle(bekle)) ticaretSonra(EKONOMI_USTA_METIN.ticaret[bekle ? 'bekletiliyor' : 'satiliyor']); },
  ticaretAl: (ne, al) => {
    const M = EKONOMI_USTA_METIN.ticaret;
    if (world.ticaretAl(ne, al)) ticaretSonra(al ? M.aliniyor[ne] : M.alinmiyor);
    else if (al && !world.tasima) hud.onSpeak(M.yolYok, true);
  },
  ekonomiSec: (basit) => {
    if (!world.ekonomiSec(basit)) return;
    dirty = true; sound.play('tik');
    hud.setMoney(world.money, world.tax, world.budgetPerDay());
    hud.onSpeak(EKONOMI_USTA_METIN.secildi[basit ? 'basit' : 'gercek'], true);
  },
  krediKapat: () => krediSonra(world.krediKapat()),
  vergiNereye: () => vergiNereye(world).map((v) => ({ ...VERGI_KALEM[v.kalem], pay: v.pay })),
  borular: () => boruAc(),
  suKisinti: (k) => { if (world.suKisintiSec(k)) { sound.play(k ? 'tik' : 'sevinc'); hud.onSpeak(SU_YONETIM_METIN.kisintiSoz[k], true); dirty = true; } },
  suKartiAl: () => (SU_YONETIM.tahmin.acik && world.suUstaMi && world.suGecis !== null ? suKartiAl() : undefined),
  suYer: () => {
    const yer = barajYeri(world);
    if (!yer) return;
    erisimBitir(); koyGosterBitir(); hud.goGez(); hud.onLocate(yer[0] + 1, yer[1] + 1);
    const kareler = barajAlani(world, ...yer);
    istekBoya = 0;
    istekGoster = { arac: 'hizmet', kareler, surum: '', bitis: performance.now() / 1000 + ISTEK_YERI.sure };
    hud.say(SU_YONETIM_METIN.yer, yer[0] + 1, yer[1] + 1, null);
  },
  suKampanya: () => { sound.play(world.suKampanya() === 'basladi' ? 'sevinc' : 'olmaz'); },
  cagIlerle: () => { if (world.cagHazir(false) && world.cagIlerle()) sound.play('sevinc'); },
  sessiz: (f: () => void) => { const once = ipucuSus; ipucuSus = true; try { f(); } finally { ipucuSus = once; } },
  selectTool: (t: ToolId) => { select(null); tools.tool = t; hud.setTool(t); stage.renderer.domElement.style.cursor = toolCursor(t); railView.setUnderground(t === 'ray'); syncCoverage(); speakHint(); if (!editTool) input.tool = t === 'arazi' ? terraTool : tools; },
  selectService: (id) => { tools.service = id; hud.setService(id); bulGuncelle(); syncCoverage(); speakHint(); },
  rotateSel: () => { if (selected && world.rotatable(selected.i, selected.j)) { geriAl.before(world); if (!world.rotateAt(selected.i, selected.j)) { geriAl.cancel(); if (world.buildingAt(selected.i, selected.j)?.service === 'trenGari') hud.say(GAR_METIN.donmez, -1, -1, null); return; } geriAl.commit(world); hud.setCityUndo(true); dirty = true; } else select(null); },
  undoCity: () => undoStep(),
  renameCity: (ad: string) => { world.setAd(ad); hud.setCityName(world.ad); dirty = true; },
  closeSel: () => select(null),
  boyaAc: () => {
    if (!binaSec) return;
    binaSec.boya = !binaSec.boya; binaSec.surum = ''; binaKare(); sound.play('tik');
    if (binaSec?.boya && soundSettings.oku.yapim) speech.say(BINA_RENK_METIN.sor, true);
  },
  boya: (renk) => {
    if (!binaSec) return;
    if (!binaSec.adim) geriAl.before(world);
    if (!world.boyaBina(binaSec.i, binaSec.j, renk)) { if (!binaSec.adim) geriAl.cancel(); return; }
    if (!binaSec.adim) { geriAl.commit(world); hud.setCityUndo(true); binaSec.adim = true; }
    dirty = true; sound.play('tik'); binaKare();
    if (soundSettings.oku.yapim) speech.say(`${renk ? BINA_RENK[renk - 1].ad : BINA_RENK_METIN.kendi}.`, true);
  },
  koyEksik: (id) => koyEksik(id),
  takim: (ne, no) => takimDugme(ne, no),
  uzay: (ne, no) => uzayDugme(ne, no),
  kasaba: (ne) => kasaba(ne),
  koyum: () => {
    const g = muhtarBilgi(), m = selected;
    if (!g || !m) return;
    koyParlat(m, null);
    select(null); // kart köyü örtmesin
    hud.onLocate(...g.koy.merkez);
  },
  bulSel: () => {
    const r = selected && world.rotatable(selected.i, selected.j);
    if (r?.kind !== 'hizmet') { select(null); return; }
    const y = bul(r.b.service!, r.b);
    if (y) select({ i: y.i, j: y.j }, true);
  },
  gercekYer: () => {
    const l = gercekKareler(world, tools.service);
    if (!l.length) { sound.play('olmaz'); return; }
    // Karelerin ortasına en yakın kare
    const n = world.size, x = l.reduce((t, k) => t + (k % n), 0) / l.length, z = l.reduce((t, k) => t + Math.floor(k / n), 0) / l.length;
    const k = l.reduce((en, k) => (Math.hypot(k % n - x, Math.floor(k / n) - z) < Math.hypot(en % n - x, Math.floor(en / n) - z) ? k : en), l[0]);
    gercekId = tools.service;
    yerGuncelle();
    hud.onLocate(k % n, Math.floor(k / n));
    sound.play('tik');
  },
  bulHizmet: () => { bul(tools.service, bulSon?.id === tools.service ? bulSon : null); bulGuncelle(); },
  // SORULAR 270: tatbikat
  tatbikat: () => {
    if (!selected) return;
    const s = world.traffic.toplanma.tatbikat(world.idx(selected.i, selected.j));
    if (s === 'basladi') select(null); // kart alanı örtmesin; haberi oyun söyler
    else hud.say(TOPLAN_METIN[s], -1, -1, null);
  },
  moveSel: () => {
    if (!selected) return;
    const r = world.rotatable(selected.i, selected.j);
    if (!r) { select(null); return; }
    tasiyor = true;
    const info = r.kind === 'sus' ? SUSLAR[r.id] : { ikon: hizmetIkon(r.b.service!, world.cag), ad: world.binaAdi(r.b) };
    hud.showSelection({ ikon: info.ikon, ad: info.ad, tasiyor: true });
    speech.say(T.secim.tasiSoz, true);
  },
  kamyonet: (d: number) => {
    if (!selected) return;
    const b = world.rotatable(selected.i, selected.j);
    if (b?.kind !== 'hizmet' || b.b.service !== 'kargo') return;
    if (world.kamyonetAyarla(world.idx(b.b.i, b.b.j), d)) { dirty = true; sound.play('tik'); } else sound.play('olmaz');
    select(selected);
  },
  deleteSel: () => {
    if (selected) geriAl.before(world);
    if (selected && world.bulldozeTop([[selected.i, selected.j]])) { geriAl.commit(world); hud.setCityUndo(true); dirty = true; sound.play(world.refused ? 'olmaz' : 'yik'); }
    else geriAl.cancel();
    select(null);
  },
  selectYik: (m: number) => { tools.yikMode = m; hud.setYik(m); speakHint(); },
  selectArsaBoy: (n: number) => { tools.arsaBoy = n; hud.setArsaBoy(n); arsaKart.kapat(); },
  selectYogunluk: (k: number) => { tools.zoneDensity = k as 0 | 1 | 2; hud.setYogunluk(k); speakHint(); },
  selectDecor: (id) => { tools.decor = id; hud.setDecor(id); syncCoverage(); speakHint(); },
  selectDecorSize: (k) => { tools.decorSize = k; hud.setDecorSize(k); speakHint(); },
  selectRail: (r: number) => { tools.railMode = r; hud.setRail(r); syncCoverage(); speakHint(); },
  selectRoad: (r: number) => { tools.roadType = r; hud.setRoad(r); if (r > 3) { tools.roadPiece = 0; hud.setParca(0); } speakHint(); },
  selectParca: (k: number) => {
    // Not 107: hazır kavşaklar Ulaşım Akademisi dersinden sonra; kilitliyken neden açılmadığını söyle
    if (k >= 3 && !world.akademi.has('trafik')) { sound.play('kilit'); dersAc(); return; }
    tools.roadPiece = k as Parca; hud.setParca(k);
    if (k && tools.roadType > 3) { tools.roadType = 1; hud.setRoad(1); }
    speakHint();
  },
  selectKopru: (k: number) => {
    tools.kopruTur = k; hud.setKopru(k);
    if (!KOPRU_YOL.includes(tools.roadType)) { tools.roadType = 1; hud.setRoad(1); }
    speakHint();
  },
  akademi: (id) => dersAc(id),
  selectJunction: (r: number) => {
    if (r === Junction.Akilli && !world.akademi.has('sinyal')) { sound.play('kilit'); dersAc('sinyal'); return; }
    tools.junctionType = r; hud.setJunction(r); speakHint(); },
  setSpeed: (v: number) => setSpeed(v),
  selectBrush: (b) => { if (editTool) { editTool.brush = b; hud.setBrush(b); speakHint(); } },
  selectBrushSize: (k) => { if (editTool) { editTool.size = k; hud.setBrushSize(k); } },
  undo: () => { editTool?.undo(); },
  setTax: (k) => { if (k !== world.tax && !otoYok) hafta.say({ vergi: 1 }); world.tax = k; dirty = true; hud.setMoney(world.money, world.tax, world.budgetPerDay()); },
  setGise: (k) => { if (!otoYok) hafta.say({ gise: 1 }); world.giseAyarla(k); dirty = true; hud.setMoney(world.money, world.tax, world.budgetPerDay()); },
  serbestOyna: () => {
    if (!world.serbesteGec()) return;
    hud.setEconomy(false); hud.refreshLocks(); seenRekor = world.rekor; watch.locks = 0;
    hud.say(MOD_METIN.serbestGecti, -1, -1, null); sound.play('sevinc');
    dirty = true;
  },
  butceliOyna: () => {
    if (!world.butceliyeGec()) return;
    watch.locks = lockCount();
    hud.setEconomy(true); hud.refreshLocks(); seenRekor = world.rekor;
    hud.setMoney(world.money, world.tax, world.budgetPerDay());
    hud.say(world.duran ? MOD_METIN.dondu : MOD_METIN.gecti, -1, -1, null); sound.play('sevinc');
    dirty = true;
  },
  finishMap: () => { stopEditing(); hud.say(T.atolye.kuruldu, -1, -1, 'yapim'); dirty = true; },
  toggleTraffic: () => { trafficMode = !trafficMode; cityView.setTrafficVisible(trafficMode); hud.setTrafficMode(trafficMode); if (trafficMode) boruKapat(); },
  selectTerraBrush: (b) => { terraTool.brush = b; hud.setTerra(b, terraTool.size); speakHint(); },
  selectTerraSize: (k) => { terraTool.size = k; hud.setTerra(terraTool.brush ?? 'yukselt', k); },
  toggleXray: () => { xray = !xray; hud.setXray(xray); if (xray) hud.say(T.binaGizlendi, -1, -1, 'yapim'); },
});
// ---------- Ses ----------
const soundSettings = loadSoundSettings();
const sound = new SoundEngine(soundSettings);
const hudRoot = document.getElementById('hud')!;
const speech = new Speech(soundSettings);
/** Kendiliğinden okuma: türü ayarda açıksa (Not 45). Varsayılan yalnızca yapım bilgisi. */
/** Not 141: kendiliğinden gelen bu türler dokunuş keserse dokunuş sesinden sonra baştan okunur. */
const GERI_GELIR = new Set<OkuTur>(['haber', 'komsu', 'olay', 'gorev']);
/** İlk adımlar sürerken görev ve haber sözü rehberi kesmez (balon yine görünür; SORULAR 156). */
let ogretiyor: () => boolean = () => false;
const oku = (tur: OkuTur, text: string, interrupt = false, kim: 'rehber' | 'haber' = 'rehber') => { if (soundSettings.oku[tur] && !((surus || ogretiyor()) && GERI_GELIR.has(tur))) speech.say(text, interrupt, kim, !interrupt && GERI_GELIR.has(tur)); };
/** Not 101: menü açılışında ya da Götür'de oyun seçer; o seçimler ipucunu okutmaz. */
let ipucuSus = false;
const speakHint = () => { if (!ipucuSus) oku('yapim', hud.hintText, true); };
hud.onSpeak = (text, interrupt, kim, tur) => (tur ? oku(tur, text, interrupt, kim) : speech.say(text, interrupt, kim));
hud.onHush = () => speech.stop();
speech.onSpeaking = (on) => hud.setSpeaking(on);
const sesPanel = new SoundPanel(hudRoot, soundSettings, (a, k) => {
  sound.apply(a);
  speech.apply(a);
  if (k === 'konusma') speech.say(T.rehberMerhaba, true);
  if (k === 'arayuz') sound.play('tik');
  else if (k === 'olay') sound.play('cozuldu');
}, () => (!speech.supported ? SES_METIN.desteklenmiyor : speech.turkish ? null : SES_METIN.turkceYok));
// Tarayıcı sesi ancak ilk dokunuştan sonra açar. İlk dokunuşta görev de okunur.
let speechUnlocked = false;
/** Başlangıç ekranında çocuk hâlâ seçim yapıyor: görev, şehir açılınca okunur (SORULAR 200). */
let gorevBekler = false;
const ilkGorevOku = () => {
  const v = world.missions.view(world);
  if (v) oku('gorev', `${T.gorev.oku} ${v.gorev.soz ?? v.gorev.metin}`);
};
for (const ev of ['pointerdown', 'keydown'] as const) window.addEventListener(ev, () => {
  sound.unlock();
  if (speechUnlocked) return;
  speechUnlocked = true;
  speech.unlock();
  setTimeout(() => { if (baslangic.isOpen) gorevBekler = true; else ilkGorevOku(); }, 400);
}, { capture: true });
hudRoot.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('button, .tface')) sound.play('tik'); }, { capture: true });
/** Olayları sese çevirmek için son görülen durum. */
const watch = { event: 0, solved: 0, mission: 0, shake: false, locks: 0 };
const lockCount = () => (world.mode === 'simulasyon' ? KILITLER.filter((k) => k.nufus > 0 && k.nufus <= world.rekor).length : 0);
/** SORULAR 212: son görülen rozet, ders, oylama... Yeni şehir açılınca baştan alınır: eski rozetler bu haftaya yazılmaz. */
let yasanan: Sayac = {}, yasananSn = 0;
function yasananBak(t: number): void {
  if (otoYok || t - yasananSn < 1) return;
  yasananSn = t;
  const y = yasananlar(world), f = yeniYasanan(yasanan, y);
  yasanan = y;
  if (Object.keys(f).length) hafta.say(f);
}
function resetSoundWatch(): void {
  watch.event = world.events.list.reduce((m, e) => Math.max(m, e.id), world.events.nextIdForTest - 1);
  watch.solved = world.events.cozulen;
  watch.mission = world.missions.index;
  watch.shake = world.events.shake > 0;
  watch.locks = lockCount();
  yasanan = yasananlar(world);
}
function soundEvents(): void {
  for (const e of world.events.list) if (e.id > watch.event) { watch.event = e.id; sound.play('olay'); }
  if (world.events.cozulen > watch.solved) { watch.solved = world.events.cozulen; if (!yonetAcik) sound.play('cozuldu'); }
  if (world.missions.index > watch.mission) { watch.mission = world.missions.index; sound.play('gorev'); setTimeout(() => sound.play('alkis'), 700); }
  const sh = world.events.shake > 0;
  if (sh && !watch.shake) sound.play('deprem');
  watch.shake = sh;
  const lc = lockCount();
  if (lc > watch.locks) sound.play('kilit');
  watch.locks = lc;
}

// Olaya ekip seçimi (Not 16)
hud.onTeam = (h) => {
  if (!teamEv || !world.events.list.includes(teamEv) || teamEv.durum !== 'bekliyor') { hud.showTeams(null); return; }
  const r = world.events.choose(teamEv, h);
  hud.say(r.text, teamEv.i, teamEv.j, null, undefined, r.soz); // oyuncunun seçimine yanıt: hep okunur
  sound.play(r.ok ? 'sevinc' : 'olmaz');
  seenNeeds = -1;
  if (r.ok || OLAYLAR[teamEv.tur].hizmet === h) { hud.showTeams(null); teamEv = null; }
  else hud.showTeams(`${OLAYLAR[teamEv.tur].ikon} ${OLAYLAR[teamEv.tur].ad}`, OLAYLAR[teamEv.tur].hizmet);
};

// ---------- Görev Merkezi (SORULAR 160) ----------
// Başlangıç ekranından ya da ?merkez adresiyle, hazır şehirde. Çocuğun şehrine ve kaydına dokunmaz (otoYok).
const TURUNCU = 0xff8c00, MOR = 0xa04fe0, MAVI = 0x2f8df0;
/** Kendi şehrindeki çağrı kartı açık mı (Görev Merkezi 4. adım) ve açılmadan önceki bakış ile hız. */
let yonetAcik = false, yonetOnce = { x: 0, z: 0, h: 0, yaw: 0, hiz: 1, ust: 0 };
/** Kartı görünen yönetim: Görev Merkezi ya da kendi şehrinde açılan çağrı. */
const gm = (): GorevMerkezi | null => world.merkez ?? (yonetAcik ? world.yonetim : null);
let merkezNo = 0, merkezCizim = '', merkezHal = '';
/** Çağrı no → bakılırken anlatılan evre ve bakılmazken duyulan evre. */
const merkezSoylenen = new Map<number, Evre>(), merkezDuyulan = new Map<number, Evre>();
const MERKEZ_REKOR = 'minik-sehir:merkez', merkezRekor = { enIyi: 0, yeni: false, rozet: rozetOku(), rozetYeni: false };
/** Rekor yaş aralığı başına: 12 yaş ve üstünün vardiyası daha uzun. */
const merkezRekorAd = (): string => `${MERKEZ_REKOR}-${world.events.yas}${world.merkez?.yatirimlar.length ? '-yatirim' : ''}`;
/** Yatırımlı şehirde yıldız toplamak daha kolay: rekoru ayrı. */
const merkezRekorlar = new Map<string, number>();
function merkezRekorOku(): void {
  const ad = merkezRekorAd();
  if (!merkezRekorlar.has(ad)) { let n = 0; try { n = Number(localStorage.getItem(ad) ?? (ad.endsWith('-yatirim') ? 0 : localStorage.getItem(MERKEZ_REKOR))) || 0; } catch { /* depo kapalı */ } merkezRekorlar.set(ad, n); }
  merkezRekor.enIyi = merkezRekorlar.get(ad)!;
}
const merkezKucuk = (): boolean => world.events.yas === 'kucuk';
const merkezKart = new MerkezKart(hudRoot, {
  ekip: (h) => {
    if (gm()!.ekipSec(h)) { sound.play('sevinc'); speech.merkezSay(`${MERKEZ_METIN.kacEkip} ${merkezKucuk() ? MERKEZ_METIN.yolSec : MERKEZ_METIN.yolCiz}`); }
    else { sound.play('olmaz'); speech.merkezSay(MERKEZ_METIN.yanlisEkip); }
  },
  sayi: (n) => gm()!.sayiSec(n),
  yol: (k) => gm()!.yolSec(k),
  gonder: () => {
    const m = gm()!, e = m.eksik;
    if (e) { const s = e === 'sayi' ? MERKEZ_METIN.sayiEksik : merkezKucuk() ? MERKEZ_METIN.yolSec : MERKEZ_METIN.yolEksik; sound.play('olmaz'); speech.merkezSay(s); merkezKart.uyar(e, s); return; }
    if (m.gonder()) speech.merkezSay(m.bekleyen ? `${MERKEZ_METIN.yolda} ${MERKEZ_METIN.siradaki}` : MERKEZ_METIN.yolda);
    else { sound.play('olmaz'); speech.merkezSay(MERKEZ_METIN.gidilmez); merkezKart.uyar('yol', MERKEZ_METIN.gidilmez); }
  },
  kamera: () => { sound.play('tik'); const c = gm()!.cagri; if (kamera) { kameraKapat(); if (c) merkezSigdir([c.enHizli, c.rota ?? c.ikinci]); } else if (c) kameraAc(c); },
  cagri: (no) => { if (gm()!.sec(no)) sound.play('tik'); },
  geri: () => gm()!.geri(),
  bastan: () => gm()!.bastan(),
  destek: () => { if (gm()!.destek()) speech.merkezSay(MERKEZ_METIN.destek); },
  devam: () => { sound.play('tik'); gm()!.devam(); },
  hazir: (h) => { const m = gm()!; sound.play('tik'); m.hazirSec(h); if (m.ara?.secili) speech.merkezSay(MERKEZ_METIN.hazirYer); },
  hemen: () => gm()!.hemen(),
  yeni: () => { sound.play('tik'); merkezNo = 0; merkezSoylenen.clear(); merkezDuyulan.clear(); gm()!.vardiyaBasla(); },
  yatirim: () => { sound.play('tik'); gm()!.yatirimAc(); const y = gm()!.yatirim; if (y) speech.merkezSay(sorSoz(y)); },
  yatirimEkip: (h) => { sound.play('tik'); gm()!.yatirimEkip(h); if (h) speech.merkezSay(merkezKucuk() ? YATIRIM_METIN.yerKucuk : YATIRIM_METIN.yer); },
  yatirimKopru: () => { sound.play('tik'); gm()!.yatirimKopru(); speech.merkezSay(YATIRIM_METIN.kopru.yer); },
  yatirimGenis: () => { sound.play('tik'); gm()!.yatirimGenis(); speech.merkezSay(YATIRIM_METIN.genis.yer); },
  yatirimKapat: () => { sound.play('tik'); gm()!.yatirimKapat(); },
  yatirimKur: () => {
    merkezNo = 0; merkezSoylenen.clear(); merkezDuyulan.clear();
    const y = gm()!.yatirim, soz = y?.kopru ? (y.genis ? YATIRIM_METIN.genis : YATIRIM_METIN.kopru) : YATIRIM_METIN;
    if (gm()!.yatirimKur()) { sound.play('sevinc'); yatirimYeni = soz.kuruldu; yatirimYaz(gm()!.yatirimlar); } else sound.play('olmaz');
  },
  bastanSor: () => { sound.play('tik'); gm()!.bastanAc(true); if (gm()!.bastanSor) speech.merkezSay(YATIRIM_METIN.kalici.sor); },
  bastanYok: () => { sound.play('tik'); gm()!.bastanAc(false); },
  bastanEvet: () => { sound.play('yik'); yatirimYaz([]); merkezNo = 0; merkezHal = merkezCizim = ''; merkezSoylenen.clear(); merkezDuyulan.clear(); merkezKart.tazele(); merkezSehirAc(); yatirimYeni = YATIRIM_METIN.kalici.bitti; },
  cik: () => { if (world.merkez) location.reload(); else { sound.play('tik'); yonetKapat(); } }, // başlangıç ekranı, çocuğun şehri kayıttan
  dinle: () => { const c = gm()?.cagri; if (c) speech.merkezSay(c.ihbar); },
});

/** Görev Merkezi'nde hep gündüz (8-16 arası gidip gelir): geniş yol dar yoldan seçilebilsin. */
function gorunenSaat(): number { return world.merkez ? 8 + 8 * Math.abs(world.hour / 12 - 1) : world.hour; }

// ---------- Kendi şehrinde ekipleri yönetmek (Görev Merkezi 4. adım) ----------
let yonet = YONET.acik && loadYonet();
/** Seçenek açıksa bu şehrin yönetimi kurulur. ilk: az önce açıldı, ilk çağrı kısa sürede gelsin. */
function yonetKur(ilk = false): void {
  yonetKapat();
  world.yonetim?.kapat();
  world.yonetim = yonet && !world.merkez ? new SehirYonetim(world, randomSeed(), ilk) : null;
}
/** Çağrının kartını aç: şehrin menüleri gizlenir, oyun normal hızda sürer. */
function yonetAc(): void {
  const y = world.yonetim;
  if (yonetAcik || !y) return;
  hud.showTeams(null); teamEv = null; takipBitir(); select(null); hud.gunlukKapat(); hud.goGez(); boruKapat();
  if (!y.ac()) return; // yol kalmadı: ekip kendisi gidiyor
  yonetAcik = true;
  yonetOnce = { x: rig.target.x, z: rig.target.z, h: rig.viewH, yaw: rig.yaw, hiz: speed, ust: rig.maxViewH };
  rig.maxViewH *= Math.max(1, innerHeight / innerWidth); // dik telefonda uzun yolun iki ucu da sığsın
  setSpeed(1);
  merkezNo = 0; merkezHal = merkezCizim = ''; merkezSoylenen.clear(); merkezDuyulan.clear(); merkezKart.tazele();
  hudRoot.classList.add('merkezde'); speech.yalniz = true; marker = null; seenNeeds = -1;
}
function yonetKapat(): void {
  if (!yonetAcik) return;
  kameraKapat();
  yonetAcik = false;
  if (world.yonetim) world.yonetim.acik = false;
  merkezKart.kapat(); rotaView.temizle();
  hudRoot.classList.remove('merkezde'); speech.stop(); speech.yalniz = false; seenNeeds = -1;
  const o = yonetOnce;
  rig.maxViewH = o.ust;
  rig.yaw = rig.yawTarget = o.yaw; rig.target.set(o.x, 1, o.z); rig.setViewH(o.h); rig.viewHTarget = o.h; rig.apply();
  setSpeed(o.hiz);
}

function merkezBasla(): void {
  saveTo('oto', false); // başlangıçta seçilen tür ve yaş kaybolmasın
  geriAl.clear(); hud.setCityUndo(false);
  otoYok = true;
  merkezSehirAc(yatirimOku());
  if (world.merkez!.yatirimlar.length) yatirimYeni = YATIRIM_METIN.kalici.donus;
  hudRoot.classList.add('merkezde');
  if (MERKEZ_ODA.acik) { hudRoot.classList.add('oda'); oda.el.hidden = false; pRig.setMapSize(world.size); pRig.minViewH = 1.2; }
  speech.yalniz = true;
}
/** Hazır şehri kur, cihazdaki yatırımları yerine koy ve vardiyayı başlat. */
function merkezSehirAc(yatirimlar: unknown = null): void {
  const w = buildMerkezSehir(), m = new GorevMerkezi(w, randomSeed());
  m.yatirimYukle(yatirimlar);
  showWorld(w);
  dirty = false;
  w.yonetim = null;
  w.merkez = m;
  merkezRekorOku();
  setSpeed(1);
  rig.target.set(31, 1, 30); rig.setViewH(34); rig.viewHTarget = 34; rig.apply();
  m.vardiyaBasla();
}

// ---------- Canlı kamera (SORULAR 219) ----------
/** Açıkken önceki bakış; tek kamera iki görünüm arasında geçer, ikinci bir çizim yapılmaz. */
let kamera: { yaw: number; h: number; enAz: number; x: number; z: number; no: number } | null = null;
const kameraCerceve = document.createElement('div');
kameraCerceve.className = 'mkamera'; kameraCerceve.hidden = true;
kameraCerceve.innerHTML = `<b><i></i>${MERKEZ_KART.canli}</b>`;
hudRoot.append(kameraCerceve);

/** Olay yerinin görünmesi gereken noktaları ve önünü bina ya da ağaç kapatmayan bakış açısı. */
function sahneAcisi(c: Cagri, dik: boolean): { nok: THREE.Vector3[]; yaw: number; egim: number } | null {
  const y = sahneView.yer(c);
  if (!y) return null;
  const N = world.size, nok: THREE.Vector3[] = [], say = Math.min(y.dur.length, Math.max(c.siddet, c.varan));
  const [on, arka] = c.olay.tur === 'kedi' ? [0.55, -0.85] : [0.2, -0.62];
  for (const d of y.dur.slice(0, say)) for (const [u, v] of [[on, 0.2], [on, 0.66], [arka, 0.2], [arka, 0.66]]) for (const k of [0, 0.25]) {
    const x = y.x + y.ux * (d + u) + y.vx * v, z = y.z + y.uz * (d + u) + y.vz * v;
    nok.push(new THREE.Vector3(x, deckHeightAt(world.terrain, x, z) + k, z));
  }
  // Yangında çatı da görünsün
  const ev = world.buildings.get(c.olay.key);
  const cati: THREE.Vector3[] = c.olay.tur === 'yangin' && ev ? [-1, 1].map((s) => new THREE.Vector3(ev.i + (ev.w ?? 1) / 2 + y.ux * 0.12 * c.siddet * s, buildingView.tepe(ev) + 0.15 + 0.1 * c.siddet, ev.j + (ev.d ?? ev.w ?? 1) / 2 + y.uz * 0.12 * c.siddet * s)) : [];
  nok.push(...cati);
  const kapali = (dx: number, dz: number, egim: number): number => {
    let n = 0;
    for (const p of nok) for (let s = 0.15; s < 7; s += 0.12) {
      const x = p.x + dx * s, z = p.z + dz * s, i = Math.floor(x), j = Math.floor(z);
      if (i < 0 || j < 0 || i >= N || j >= N) break;
      const h = p.y + s * Math.tan(egim), b = world.buildingAt(i, j);
      if (b === ev && cati.includes(p)) continue;
      if (b ? buildingView.tepe(b) > h : world.agacVar(world.idx(i, j)) && deckHeightAt(world.terrain, x, z) + 0.6 > h) { n++; break; }
    }
    return n / nok.length;
  };
  // Yolun boyuna doğru bakınca önü açıktır; önce yandan dene (daha güzel durur). Dik telefonda birden çok araç yol boyunca sığar
  let en = { yaw: rig.yaw, egim: 0.6, puan: Infinity };
  [0.6, 0.85, 1.1].forEach((egim, e) => (dik && say > 1 ? [75, 60, 40] : [40, 60, 75]).forEach((aci, a) => [1, -1].forEach((yan) => {
    const r = aci * Math.PI / 180, dx = -y.vx * Math.cos(r) + y.ux * Math.sin(r) * yan, dz = -y.vz * Math.cos(r) + y.uz * Math.sin(r) * yan;
    const puan = kapali(dx, dz, egim) + e * 0.12 + a * 0.04 + (yan > 0 ? 0.01 : 0);
    if (puan < en.puan) en = { yaw: Math.atan2(dx, dz), egim, puan };
  })));
  return { nok, yaw: en.yaw, egim: en.egim };
}
/** Olay yerini yakından göster. */
function kameraAc(c: Cagri): boolean {
  const en = kamera ? null : sahneAcisi(c, innerWidth < innerHeight);
  if (!en) return false;
  const nok = en.nok;
  oda.pencere.hidden = true;
  kamera = { yaw: rig.yaw, h: rig.viewH, enAz: rig.minViewH, x: rig.target.x, z: rig.target.z, no: c.no };
  rig.minViewH = 1.2; rig.yaw = rig.yawTarget = en.yaw; rig.egim = en.egim;
  rig.target.copy(nok[0]); rig.setViewH(4); rig.apply();
  merkezKart.kamera = true; merkezKart.guncelle(gm()!, merkezKucuk(), merkezRekor);
  sigdir(nok, 1.5);
  kameraCerceve.hidden = false;
  return true;
}
function kameraKapat(): void {
  if (!kamera) return;
  rig.egim = null; rig.minViewH = kamera.enAz; rig.yaw = rig.yawTarget = kamera.yaw;
  rig.target.set(kamera.x, 1, kamera.z); rig.setViewH(kamera.h); rig.apply();
  kamera = null; kameraCerceve.hidden = true; merkezKart.kamera = false; merkezCizim = '';
}

/** Rota ve olay yeri kartın örtmediği alana sığsın. */
let merkezUst = 0;
/** Görev Modu'nda dik telefonda uzun yol ve bütün şehir sığsın: kamera daha uzağa çekilebilir (kendi şehrinde: yonetAc). */
function merkezUstSinir(): void { if (world.merkez) { merkezUst ||= rig.maxViewH; rig.maxViewH = merkezUst * Math.max(1, innerHeight / innerWidth); } }
function merkezSigdir(yollar: number[][]): void {
  merkezUstSinir();
  const N = world.size;
  sigdir([...new Set(yollar.flat())].map((k) => { const x = (k % N) + 0.5, z = Math.floor(k / N) + 0.5; return new THREE.Vector3(x, deckHeightAt(world.terrain, x, z), z); }), 16);
}
function sigdir(nok: THREE.Vector3[], enAz: number): void {
  const kart = merkezKart.el.getBoundingClientRect(), dik = kart.width > innerWidth * 0.7, pen = oda.pencere.hidden ? null : oda.pencere.getBoundingClientRect();
  // Boş alan, NDC: dikey telefonda kartın üstü, ötekilerde sağı
  const sol = dik ? -0.9 : (kart.right / innerWidth) * 2 - 1 + 0.08, alt = dik ? 1 - (kart.top / innerHeight) * 2 + 0.08 : -0.88, sag = pen ? (pen.left / innerWidth) * 2 - 1 - 0.05 : 0.92;
  const serit = oda.el.hidden ? 0 : oda.el.firstElementChild!.getBoundingClientRect().height; // simge üst şeridin altında kalsın
  alanaSigdir(rig, nok, enAz, sol, sag, alt, serit ? Math.min(0.8, 1 - ((serit + 56) / innerHeight) * 2) : 0.8);
}
/** Noktaları kameranın verilen NDC alanına sığdır. */
function alanaSigdir(rig: CameraRig, nok: THREE.Vector3[], enAz: number, sol: number, sag: number, alt: number, ust: number): void {
  const v = new THREE.Vector3(), sinir = () => {
    const b = [Infinity, -Infinity, Infinity, -Infinity];
    for (const p of nok) { v.copy(p).project(rig.camera); b[0] = Math.min(b[0], v.x); b[1] = Math.max(b[1], v.x); b[2] = Math.min(b[2], v.y); b[3] = Math.max(b[3], v.y); }
    return b;
  };
  for (let tur = 0; tur < 4; tur++) {
    let b = sinir();
    rig.setViewH(Math.max(enAz, rig.viewH * Math.max((b[1] - b[0]) / (sag - sol), (b[3] - b[2]) / (ust - alt)))); rig.apply();
    b = sinir();
    // Kaydırma: zeminde bir birimin ekrandaki karşılığından geri çöz
    const o = v.copy(rig.target).project(rig.camera).clone(), ex = v.copy(rig.target).add({ x: 1, y: 0, z: 0 } as THREE.Vector3).project(rig.camera).clone().sub(o), ez = v.copy(rig.target).add({ x: 0, y: 0, z: 1 } as THREE.Vector3).project(rig.camera).clone().sub(o);
    const dx = (b[0] + b[1]) / 2 - (sol + sag) / 2, dy = (b[2] + b[3]) / 2 - (alt + ust) / 2, det = ex.x * ez.y - ez.x * ex.y;
    rig.target.x += (dx * ez.y - ez.x * dy) / det; rig.target.z += (ex.x * dy - dx * ex.y) / det; rig.apply();
  }
}

// ---------- Kontrol odası (SORULAR 219, 3. adım) ----------
/** Küçük pencerenin kendi kamerası; ana kameraya dokunmaz. */
const pRig = new CameraRig(), pencereOlcum = new PencereOlcum();
const oda = new MerkezOda(hudRoot, () => {
  const m = world.merkez, c = m && pencereCagri(m);
  if (!m || !c || kamera) return;
  sound.play('tik');
  if (c !== m.cagri) m.sec(c.no);
  if (c.evre !== 'is') return;
  merkezNo = c.no; merkezKart.guncelle(m, merkezKucuk(), merkezRekor); // kart bu çağrının olsun, kamera kartın yanına sığsın
  kameraAc(c);
});
let pencereSaat = 0, pencereBakis = '', pencereMs = 0, pencereSay = 0, pencereCizildi = false, pencereZorla = false;

/** Pencere görünür mü: yalnızca bilgisayarda, Orta ve Yüksek grafikte, cihaz yetişiyorsa; büyük kamera açıkken gizli. */
function pencereDurum(gecen: number): void {
  if (!world.merkez || oda.el.hidden) return;
  oda.guncelle(world.merkez);
  const uygun = MERKEZ_ODA.pencere && !quality.isTouch && gfx.level >= 1 && innerWidth >= MERKEZ_ODA.enAzEn && innerHeight >= MERKEZ_ODA.enAzBoy;
  // Pencere yüzünden düşen hız grafik düzeyini de düşürmesin: önce pencere kapanır
  if (uygun && !pencereZorla && pencereOlcum.adim(gecen, pencereCizildi) && pencereOlcum.durum === 'kapali') autoQuality.reset();
  const gizli = !uygun || !!kamera || !!world.merkez.yatirim || !(pencereZorla || pencereOlcum.durum === 'acik');
  if (gizli === oda.pencere.hidden) return;
  oda.pencere.hidden = gizli;
  pencereSaat = 0;
  const c = world.merkez.cagri;
  if (!kamera && c) merkezSigdir([c.enHizli, c.rota ?? c.ikinci]); // boş alan değişti
}

/** Pencereyi saniyede birkaç kez çiz: aynı tuvalin köşesine, oradan pencereye; ardından ana görüntü üstüne çizilir. */
function pencereCiz(dt: number, time: number): void {
  pencereCizildi = false;
  const m = world.merkez;
  if (!m || oda.pencere.hidden || cekim) return;
  const c = pencereCagri(m);
  oda.goster(c ? `${OLAYLAR[c.olay.tur].ikon} ${OLAYLAR[c.olay.tur].ad}` : '', c?.evre === 'is');
  if (!c) { pencereBakis = ''; return; }
  pencereCizildi = true;
  pencereSaat -= dt;
  if (pencereSaat > 0) return;
  pencereSaat = 1 / MERKEZ_ODA.kare;
  const t0 = performance.now(), r = stage.renderer, pr = r.getPixelRatio(), W = Math.min(oda.tuval.clientWidth, sizeW), H = Math.min(oda.tuval.clientHeight, sizeH);
  if (!W || !H) return;
  pRig.setAspect(W / H);
  if (c.evre === 'is') {
    const bak = `${c.no}|${c.varan}|${W}x${H}`;
    if (bak !== pencereBakis) {
      const en = sahneAcisi(c, false);
      if (!en) return;
      pencereBakis = bak;
      pRig.yaw = pRig.yawTarget = en.yaw; pRig.egim = en.egim; pRig.target.copy(en.nok[0]); pRig.setViewH(4); pRig.apply();
      alanaSigdir(pRig, en.nok, 1.5, -0.86, 0.86, -0.8, 0.7);
    }
  } else {
    const a = world.traffic.cars.find((x) => x.task === c.olay.id);
    if (!a) return;
    const p = aracYer(a);
    pencereBakis = '';
    pRig.yaw = pRig.yawTarget = Math.PI / 4; pRig.egim = 0.95; pRig.target.set(p.x, deckHeightAt(world.terrain, p.x, p.z), p.z); pRig.setViewH(5); pRig.apply();
  }
  // Yakın görünümün ayrıntısı; ana görüntü bu karenin devamında kendi ayrıntısını yeniden kurar
  gorusAyarla(pRig.target.x, pRig.target.z, pRig.groundRadius());
  terrainView.setTreeView(false);
  buildingView.setUzak(false);
  buildingView.update(time);
  decorView.setUzak(false);
  decorView.suz();
  sahneView.update(Math.min(acc, TICK), pRig.viewH);
  carView.update(acc / TICK, TICK, 0, pRig.viewH);
  const gizle = [iconView.group, rotaView.group, yatirimView.group].filter((g) => g.visible), golge = r.shadowMap.needsUpdate;
  for (const g of gizle) g.visible = false;
  r.shadowMap.needsUpdate = false;
  r.setViewport(0, 0, W, H); r.setScissor(0, 0, W, H); r.setScissorTest(true);
  r.info.autoReset = false; r.info.reset();
  r.render(stage.scene, pRig.camera);
  r.setScissorTest(false); r.setViewport(0, 0, sizeW, sizeH);
  r.shadowMap.needsUpdate = golge;
  for (const g of gizle) g.visible = true;
  const t = oda.tuval, w = Math.floor(W * pr), h = Math.floor(H * pr), kaynak = r.domElement;
  if (t.width !== w || t.height !== h) { t.width = w; t.height = h; }
  const ctx = t.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(kaynak, 0, kaynak.height - h, w, h, 0, 0, w, h);
  pencereSay++;
  pencereMs += (performance.now() - t0 - pencereMs) * 0.1;
  pencereOzet = `pencere ${r.info.render.calls} çizim ${(r.info.render.triangles / 1000).toFixed(0)}k`;
}
let pencereOzet = '';

/** Dokunulan yere en yakın yol karesi (iki kare pay); yoksa -1. */
function yakinYol(ndc: THREE.Vector2): number {
  const t = pickTile(ndc), N = world.size;
  let k = -1;
  if (t) for (let j = t.j - 2, e = 9; j <= t.j + 2; j++) for (let i = t.i - 2; i <= t.i + 2; i++) {
    if (i < 0 || j < 0 || i >= N || j >= N || !world.roads[world.idx(i, j)]) continue;
    const d = (i - t.i) ** 2 + (j - t.j) ** 2;
    if (d < e) { e = d; k = world.idx(i, j); }
  }
  return k;
}

/** Harita dokunuşu: 9 yaş ve üstünde yol kavşak kavşak uzar. */
function merkezDokun(ndc: THREE.Vector2): void {
  const m = gm()!, c = m.cagri;
  if (m.yatirim) { yatirimDokun(ndc); return; }
  if (m.ara?.secili) { // sakin arada ekibe bekleme yeri
    const k = yakinYol(ndc);
    if (k < 0) return;
    const ok = m.hazirYer(k);
    sound.play(ok ? 'tik' : 'olmaz');
    speech.merkezSay(ok ? MERKEZ_METIN.hazirGidiyor : MERKEZ_METIN.gidilmez);
    return;
  }
  if (!c) return;
  const ciz = c.evre === 'yol' && !merkezKucuk();
  const N = world.size, v = new THREE.Vector3(), piksel = (x: number, y: number, z: number, kalk = 0) => { v.set(x, y, z).project(rig.camera); return Math.hypot((v.x - ndc.x) * innerWidth / 2, (v.y - ndc.y) * innerHeight / 2 + kalk); };
  let k = -1, en = 34; // parmak payı
  // Önce işaretli kavşaklar ve olay simgesi, sonra dokunulan yol
  if (ciz) for (const p of c.secenek) { const q = p[p.length - 1], x = (q % N) + 0.5, z = Math.floor(q / N) + 0.5, d = piksel(x, deckHeightAt(world.terrain, x, z), z); if (d < en) { en = d; k = q; } }
  const ustunde = (x: Cagri) => { const o = world.buildings.get(x.olay.key); return !!o && x.evre !== 'bitti' && piksel(o.i + (o.w ?? 1) / 2, olayUst(o, x), o.j + (o.d ?? o.w ?? 1) / 2, 29) < 34; };
  if (k < 0 && ciz && ustunde(c)) k = c.son;
  // Öteki çağrının simgesi: ona geç
  const oteki = k < 0 ? m.cagrilar.find((x) => x !== c && ustunde(x)) : undefined;
  if (oteki) { m.sec(oteki.no); sound.play('tik'); return; }
  if (!ciz) return;
  if (k < 0) k = yakinYol(ndc);
  if (k < 0) return;
  const once = m.yolTamam, s = m.nokta(k);
  sound.play(s === 'ok' ? 'tik' : 'olmaz');
  if (s !== 'ok') speech.merkezSay(MERKEZ_METIN.gidilmez);
  else if (m.yolTamam && !once) speech.merkezSay(MERKEZ_METIN.yolHazir);
}
// ---------- Yatırım: ikinci istasyon, köprü ve geniş yol (SORULAR 229) ----------
/** Az önce kuruldu (sonraki sakin ara bunu söyler); çizilen sürüm ve açılmadan önceki bakış. */
let yatirimYeni = '', yatirimCizim = '', yatirimOnce: { x: number; z: number; h: number } | null = null;
const yatirimNokta = (y: YatirimYeri | KopruYeri, b: number): THREE.Vector3 => new THREE.Vector3(y.i + b / 2, deckHeightAt(world.terrain, y.i + b / 2, y.j + b / 2), y.j + b / 2);
/** Her karede: noktalar, simgeler ve bütün şehri gösteren kamera. */
function yatirimKare(m: GorevMerkezi): void {
  const y = m.yatirim, h = y?.hizmet;
  if (!y || !(h || y.kopruler)) {
    if (!yatirimOnce) return;
    yatirimView.temizle(); yatirimCizim = '';
    rig.target.set(yatirimOnce.x, 1, yatirimOnce.z); rig.setViewH(yatirimOnce.h); rig.viewHTarget = yatirimOnce.h; rig.apply();
    yatirimOnce = null;
    return;
  }
  const kucuk = merkezKucuk(), boy = h ? HIZMETLER[h].boyut : 1;
  if (!yatirimOnce) {
    yatirimOnce = { x: rig.target.x, z: rig.target.z, h: rig.viewH };
    merkezUstSinir();
    sigdir(y.evler.map(({ b }) => new THREE.Vector3(b.i + 0.5, deckHeightAt(world.terrain, b.i + 0.5, b.j + 0.5), b.j + 0.5)), 16);
    rig.viewHTarget = rig.viewH;
  }
  if (yatirimCizim !== `${m.version}`) { yatirimCizim = `${m.version}`; yatirimView.goster(world, y, !kucuk); }
  yatirimView.update(rig.camera, innerHeight / rig.viewH);
  const list: Parameters<MerkezKart['isaretle']>[0] = [], ikon = EKIPLER.find((e) => e.hizmet === h)?.ikon ?? (y.genis ? '🛣️' : '🌉');
  const ekle = (yazi: string, tur: MerkezIsaret, p: THREE.Vector3) => { p.project(rig.camera); list.push({ ikon: yazi, tur, x: (p.x + 1) / 2 * innerWidth, y: (1 - p.y) / 2 * innerHeight }); };
  if (h) for (const b of world.buildings.values()) if (b.service === h) ekle(ikon, 'merkez', yatirimNokta(b as unknown as YatirimYeri, boy));
  y.yerler.forEach((q, k) => { if (q === y.secili) ekle(ikon, 'yer secili', yatirimNokta(q, boy)); else if (kucuk) ekle('ABC'[k], 'yer', yatirimNokta(q, boy)); });
  y.kopruler?.forEach((q, k) => ekle(q === y.kopru ? ikon : 'ABCDEFGH'[k], q === y.kopru ? 'yer secili' : 'yer', yatirimNokta(q, 1)));
  merkezKart.isaretle(list);
}
function yatirimDokun(ndc: THREE.Vector2): void {
  const m = gm()!, y = m.yatirim!;
  if (y.kopruler) { // simgesine ya da mavi karelerine
    let en = 44, yer: KopruYeri | null = null;
    const bak = (q: KopruYeri, p: THREE.Vector3, kalk: number) => { p.project(rig.camera); const d = Math.hypot((p.x - ndc.x) * innerWidth / 2, (p.y - ndc.y) * innerHeight / 2 + kalk); if (d < en) { en = d; yer = q; } };
    for (const q of y.kopruler) { bak(q, yatirimNokta(q, 1), 29); for (const [i, j] of q.kareler) bak(q, yatirimNokta({ ...q, i, j }, 1), 0); }
    if (!yer || yer === y.kopru) return;
    sound.play('tik'); m.kopruYer(yer); speech.merkezSay((y.genis ? YATIRIM_METIN.genis : YATIRIM_METIN.kopru)[y.sonuc] + (y.kopru?.devam ? ` ${YATIRIM_METIN.genis.kopru}` : ''));
    return;
  }
  if (!y.hizmet) return;
  const kucuk = merkezKucuk(), boy = HIZMETLER[y.hizmet].boyut;
  let en = kucuk ? 44 : 34, yer: YatirimYeri | null = null;
  for (const q of y.yerler) {
    const p = (kucuk ? yatirimNokta(q, boy) : yatirimNokta(q, 1)).project(rig.camera), d = Math.hypot((p.x - ndc.x) * innerWidth / 2, (p.y - ndc.y) * innerHeight / 2 + (kucuk ? 29 : 0));
    if (d < en) { en = d; yer = q; }
  }
  if (!yer || yer === y.secili) return;
  sound.play('tik'); m.yatirimYer(yer);
  speech.merkezSay(YATIRIM_METIN.sonuc[y.sonuc]);
}
/** Olay simgesinin durduğu yükseklik (alevin üstü). */
const olayUst = (b: Building, c: Cagri): number => buildingView.tepe(b) + (c.olay.tur === 'yangin' ? 0.7 : 0.2);

/** Olay, merkez ve yoldaki ekiplerin simgeleri. */
function merkezIsaret(c: Cagri | null): void {
  const N = world.size, list: Parameters<MerkezKart['isaretle']>[0] = [], v = new THREE.Vector3();
  const ekle = (ikon: string, tur: MerkezIsaret, x: number, y: number, z: number) => { v.set(x, y, z).project(rig.camera); list.push({ ikon, tur, x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight }); };
  if (kamera) { merkezKart.isaretle([]); return; } // yakın görünümde simgeler sahneyi örtmesin
  const m = gm()!, h = m.hazir, a = h && h.kalan > 0 ? world.traffic.cars.find((x) => x.id === h.arac) : null;
  if (h && !(c && c.evre !== 'ekip' && c.hizmet === h.hizmet)) {
    const p = a ? aracYer(a) : { x: (h.kare % N) + 0.5, z: Math.floor(h.kare / N) + 0.5 };
    ekle(EKIPLER.find((e) => e.hizmet === h.hizmet)!.ikon, a ? 'arac' : 'hazir', p.x, deckHeightAt(world.terrain, p.x, p.z) + 0.3, p.z);
  }
  if (!c) { merkezKart.isaretle(list); return; }
  for (const x of m.cagrilar) {
    const b = world.buildings.get(x.olay.key), def = OLAYLAR[x.olay.tur];
    if (b && x.evre !== 'bitti') ekle(def.ikon, x === c ? 'olay' : x.evre === 'ekip' || x.evre === 'yol' ? 'oteki bekler' : 'oteki', b.i + (b.w ?? 1) / 2, olayUst(b, x), b.j + (b.d ?? b.w ?? 1) / 2);
    for (const a of world.traffic.cars) if (a.task === x.olay.id) { const p = aracYer(a); ekle(def.aracIkon, 'arac', p.x, deckHeightAt(world.terrain, p.x, p.z) + 0.3, p.z); }
  }
  if (c.evre === 'yol') { const x = (c.bas % N) + 0.5, z = Math.floor(c.bas / N) + 0.5; ekle(OLAYLAR[c.olay.tur].aracIkon, 'merkez', x, deckHeightAt(world.terrain, x, z), z); }
  merkezKart.isaretle(list);
}

/** Her karede: kart, rota çizgisi, evre değişince ses ve kamera. */
function merkezKare(): void {
  const m = gm()!, c = m.cagri;
  if (m.kendi && !c) { yonetKapat(); return; } // sonuç okundu ya da yer yıkıldı
  const hal = c ? 'cagri' : m.karne ? 'karne' : m.ara ? `ara${m.sonuclar.length}` : '';
  if (hal !== merkezHal) {
    merkezHal = hal;
    if (m.ara) speech.merkezSay(`${m.sonuclar.length ? MERKEZ_METIN.ara : yatirimYeni || MERKEZ_METIN.basla} ${CAGRILAR[m.ara.no].haber} ${m.siradakiDalga > 1 ? `${MERKEZ_METIN.coklu} ` : ''}${MERKEZ_METIN.hazirla}`);
    yatirimYeni = '';
    if (m.karne) {
      const o = karneOzet(m.sonuclar);
      merkezRekorOku();
      merkezRekor.yeni = o.toplam > merkezRekor.enIyi;
      if (merkezRekor.yeni) { merkezRekor.enIyi = o.toplam; merkezRekorlar.set(merkezRekorAd(), o.toplam); try { localStorage.setItem(merkezRekorAd(), String(o.toplam)); } catch { /* depo kapalı */ } }
      const kat = YATIRIM.kalici && m.yatirimlar.length ? planciKati(yatirimKazanci(m.sonuclar)) : 0, ilk = !merkezRekor.rozet;
      merkezRekor.rozetYeni = kat > merkezRekor.rozet;
      if (merkezRekor.rozetYeni) { rozetYaz(merkezRekor.rozet = kat); hafta.say({ merkezPlan: 1 }); }
      sound.play('sevinc');
      speech.merkezSay([...(merkezRekor.rozetYeni ? [ilk ? YATIRIM_METIN.rozet : YATIRIM_METIN.rozetKat] : []), MERKEZ_METIN.karne[o.baslik], o.oneri ? (o.guclu ? `${MERKEZ_METIN.guclu[o.guclu]} ` : '') + MERKEZ_METIN.oneri[o.oneri] : MERKEZ_METIN.hepsi].join(' '));
    }
  }
  merkezKart.guncelle(m, merkezKucuk(), merkezRekor);
  yatirimKare(m);
  if (!c) { kameraKapat(); rotaView.temizle(); merkezCizim = ''; if (!m.yatirim?.hizmet && !m.yatirim?.kopruler) merkezIsaret(null); return; }
  for (const x of m.cagrilar) {
    const once = merkezDuyulan.get(x.no);
    if (once === x.evre) continue;
    merkezDuyulan.set(x.no, x.evre);
    if (x === c) continue;
    if (!once) { sound.play('gorev'); speech.merkezSay(MERKEZ_METIN.birDaha, false); } else if (x.evre === 'bitti') sound.play('sevinc');
  }
  if (c.no !== merkezNo || c.evre !== merkezSoylenen.get(c.no)) {
    const gecti = c.no !== merkezNo, yeni = !merkezSoylenen.has(c.no), soyle = c.evre !== merkezSoylenen.get(c.no);
    merkezNo = c.no; merkezSoylenen.set(c.no, c.evre);
    // Ekip varınca kamera açılır; başka çağrı karar bekliyorsa çocuk düğmeyle açar
    if (kamera && (c.no !== kamera.no || c.evre !== 'is')) kameraKapat();
    if (gecti || c.evre === 'yol' || c.evre === 'bitti') merkezSigdir([c.enHizli, c.evre === 'bitti' ? c.rota! : c.ikinci]); // sonuç kartı büyür: yol yine görünsün
    if (yeni && c.evre === 'ekip') { sound.play('gorev'); speech.merkezSay(`${c.ihbar} ${MERKEZ_METIN.ekipSor}`); }
    if (soyle && c.evre === 'is') {
      if (!m.bekleyen) kameraAc(c);
      speech.merkezSay(MERKEZ_METIN.isBasi[c.olay.tur]! + (m.destekOlur() ? ` ${MERKEZ_METIN.bekler[c.olay.tur] ?? MERKEZ_METIN.azEkip}` : ''));
    }
    if (soyle && c.evre === 'bitti' && c.sonuc) {
      const s = c.sonuc;
      sound.play('sevinc');
      speech.merkezSay([MERKEZ_METIN.bitti, s.yol ? MERKEZ_METIN.yolIyi : MERKEZ_METIN.yolUzun, s.ekip ? MERKEZ_METIN.ekipIyi : s.gonderilen < s.gereken ? MERKEZ_METIN.ekipAz : MERKEZ_METIN.ekipCok, s.sure ? MERKEZ_METIN.sureIyi : MERKEZ_METIN.sureGec, ...(s.kazanc >= 1 ? [kazancSoz(s)] : []), ...(m.kendi && s.yildiz === 3 ? [KOMSU_METIN.sevinc] : [])].join(' '));
    }
  }
  merkezIsaret(c);
  const olcek = Math.min(2.2, Math.max(1, rig.viewH / 26)), key = `${!!kamera}|${m.version}|${olcek.toFixed(1)}|${world.version.terrain}`;
  if (key === merkezCizim) return;
  merkezCizim = key;
  const cizgi: RotaCizgi[] = [], kucuk = merkezKucuk(), renk = (y: number[] | null) => (kucuk && y === c.yollar[1] ? MOR : TURUNCU);
  if (c.evre === 'yol' && kucuk) for (const y of [...c.yollar].sort((a) => (a === c.rota ? 1 : -1))) cizgi.push({ yol: y, renk: renk(y), soluk: !!c.rota && y !== c.rota, kay: y === c.yollar[1] ? 0.16 : -0.16 });
  else if (c.evre === 'bitti' && !c.sonuc!.yol) cizgi.push({ yol: c.enHizli, renk: MAVI, kay: 0.16 }, { yol: c.rota!, renk: renk(c.rota), kay: -0.16 });
  else if (c.rota && c.rota.length > 1 && c.evre !== 'ekip') cizgi.push({ yol: c.rota, renk: renk(c.rota) });
  if (c.evre === 'ekip' || kamera) rotaView.temizle();
  else rotaView.goster(world, cizgi, c.evre === 'yol' ? c.secenek.map((p) => p[p.length - 1]) : [], c.bas, olcek);
}

// ---------- Trafik danışmanı ----------
/** Danışmanın gösterdiği yer: kısa süre 📍 simgesi. */
let marker: { i: number; j: number; until: number } | null = null;
hud.mahalleKaynak = () => mahalleler(world);
hud.takimKaynak = () => takimListesi(world);
hud.onYildizlar = (ac) => {
  hud.yildizAcik = ac;
  yildizYenile = 0;
  if (ac) { hud.goGez(); rig.odakla(world.size / 2, 1, world.size / 2, rig.maxViewH); rig.viewHTarget = Math.min(rig.maxViewH, world.size * YILDIZ_BAKIS / Math.min(1, innerWidth / innerHeight)); }
};
hud.mahallePlanAd = (no) => { const b = world.plan.bolge(no); return b ? { ad: b.ad, ikon: PLAN_HAZIR.find((h) => h.id === b.hazir)?.ikon ?? '🧩' } : null; };
hud.onGorevGec = () => { if (world.missions.gec()) hud.say(GOREV_GEC.haber, -1, -1, null); };
let dugunHaber: [number, number] | null = null;
/** Oylanan mahallenin çerçevesi (SORULAR 277) bu ana (sn) kadar yanar; kart açıkken ve kazanan yapı eldeyken hep yanar. */
let oyCerceve = 0;
function oylamaKare(time: number): void {
  const o = world.oylama, m = o?.mahalle;
  const id = o?.kazanan !== undefined ? o.secenek[o.kazanan] : null;
  const acik = !!m && !editTool && !boru && !world.merkez && (hud.oyKartAcik || time < oyCerceve || (!!id && tools.tool === 'hizmet' && tools.service === id));
  oylamaView.update(acik ? () => (id ? oylamaAlani(world, m!.kare) : new Set(m!.kare)) : null, `${o?.bas}.${id ?? ''}`, time);
}
hud.onLocate = (i, j) => {
  takipBitir(); // izlenen araç kamerayı geri çekmesin (Not 115)
  const oyYeri = world.oylama?.mahalle && world.oylama.yer; // oylama haberindeki 📍: mahallenin çerçevesi de yansın
  if (oyYeri && oyYeri[0] === i && oyYeri[1] === j) oyCerceve = performance.now() / 1000 + OYLAMA.mahalle.sure;
  // SORULAR 208: düğün haberinde kamera konvoyun peşine takılır (araba çoktan yola çıktı)
  const gelin = dugunHaber && dugunHaber[0] === i && dugunHaber[1] === j ? world.traffic.dugun.oncu : undefined;
  if (gelin) { hud.goGez(); takipBasla({ tur: 'arac', id: gelin.id, vardi: null }); return; }
  // SORULAR 190: leylek haberinde kamera gökteki sürüye bakar (yerdeki kareye değil)
  const suru = gocView.orta(), haberYer = suru && world.gocYeri();
  if (suru && haberYer && haberYer[0] === i && haberYer[1] === j) {
    const d = rig.camera.getWorldDirection(new THREE.Vector3()), yer = cornerHeight(world.terrain, i, j), n = (yer - suru.y) / d.y;
    rig.odakla(suru.x + d.x * n, yer, suru.z + d.z * n, 12);
    return;
  }
  // SORULAR 221: ekip orada çalışıyor ya da bekleniyorsa olay yerine yaklaş
  const sahne = world.events.sahne.list.find((s) => s.olay.key === world.idx(i, j));
  if (sahne) {
    // Ev önünü kapatmasın: gerekirse yolun olduğu yana dön; büyük iğne de konmaz, olayın kendi simgesi var
    const y = sahne.yer, yon = Math.atan2(-y.vx, -y.vz), don = [0, 1, -1, 2, -2, 3, -3, 4].find((n) => Math.cos(rig.yawTarget + n * Math.PI / 4 - yon) > 0.6) ?? 0;
    rig.yawTarget += don * Math.PI / 4;
    rig.odakla(y.x, deckHeightAt(world.terrain, y.x, y.z), y.z, SEHIR_SAHNE.kamera);
    marker = null; seenNeeds = -1;
    return;
  }
  rig.odakla(i + 0.5, cornerHeight(world.terrain, i, j), j + 0.5, 18);
  marker = { i, j, until: performance.now() / 1000 + 6 };
  seenNeeds = -1;
};
// Not 95, 113: "Eksik evi göster": kamera eve gider, eksikler evin üstünde, konacakları kareler aynı renkte parlar
let erisimGoster: { i: number; j: number; eksik: ErisimOge[]; surum: string; bitis: number } | null = null;
const erisimV = new THREE.Vector3();
hud.onErisim = (h, sessiz = false) => {
  koyGosterBitir();
  hud.onLocate(h.i, h.j);
  rig.yakinlas(ERISIM_METIN.kamera);
  nedenView.show(null, world.terrain, 0, 0);
  erisimGoster = { i: h.i, j: h.j, eksik: h.eksik, surum: '', bitis: performance.now() / 1000 + ERISIM_METIN.sure };
  if (!sessiz) h.eksik.forEach((o, k) => speech.say(ERISIM_METIN.eksik[o], k === 0));
};
function erisimBitir(): void { erisimGoster = null; hud.yerEtiketi(null); cityView.setErisim(null); }
function erisimKare(time: number): void {
  const g = erisimGoster;
  if (!g) return;
  if (time > g.bitis) { erisimBitir(); return; }
  const v = world.version, surum = `${v.decor}.${v.buildings}.${v.roads}.${v.paths}.${v.terrain}.${v.trees}`;
  if (surum !== g.surum) {
    g.surum = surum;
    const ev = world.buildingAt(g.i, g.j);
    g.eksik = ev && ev.zone === 1 ? evEksik(world, g.i, g.j) : [];
    if (!g.eksik.length) { erisimBitir(); return; } // hepsi kondu (ya da ev gitti)
    cityView.setErisim(erisimAlani(world, g.i, g.j, g.eksik));
  }
  cityView.erisimNabiz(time, g.bitis - time);
  erisimV.set(g.i + 0.5, deckHeightAt(world.terrain, g.i + 0.5, g.j + 0.5) + 1.2, g.j + 0.5).project(rig.camera);
  hud.yerEtiketi(g.eksik.map((o) => ({ ikon: ERISIM_METIN.ikon[o], renk: ERISIM_METIN.renk[o] })), (erisimV.x + 1) / 2 * innerWidth, (1 - erisimV.y) / 2 * innerHeight);
}
/** Not 145, 147: gelen bağış ve büyüyen evin nüfusu olduğu yerde uçar; ekran dışındakiler atlanır. */
function ucanYazi(i: number, j: number, yukari: number, yaz: (x: number, y: number) => void): void {
  erisimV.set(i + 0.5, deckHeightAt(world.terrain, i + 0.5, j + 0.5) + yukari, j + 0.5).project(rig.camera);
  if (Math.abs(erisimV.x) < 1 && Math.abs(erisimV.y) < 1) yaz((erisimV.x + 1) / 2 * innerWidth, (1 - erisimV.y) / 2 * innerHeight);
}
function ucanlarKare(): void {
  for (const p of world.paraIzleri.splice(0)) ucanYazi(p.i, p.j, 1.2, (x, y) => hud.paraUcur(p.tutar, x, y));
  for (const p of world.nufusIzleri.splice(0)) ucanYazi(p.i, p.j, 2, (x, y) => hud.ucur(BOLGE_TAHMIN.buyudu(p.kisi), 'kisi', x, y));
}
const advisor = new AdvisorPanel(hudRoot, (o: Ogut) => {
  if (o.i === undefined || o.j === undefined) return;
  danismanCekil();
  takipBitir();
  const yol = o.kareler ?? [];
  if (yol.length) {
    if (advisor.isOpen) advisor.toggle(); // kart yolun ucunu örtmesin
    // Yolun tamamı ekrana sığsın
    const is = yol.map((k) => k % world.size), js = yol.map((k) => Math.floor(k / world.size));
    const [i0, i1, j0, j1] = [Math.min(...is), Math.max(...is), Math.min(...js), Math.max(...js)], mi = Math.round((i0 + i1) / 2), mj = Math.round((j0 + j1) / 2);
    rig.odakla(mi + 0.5, cornerHeight(world.terrain, mi, mj), mj + 0.5, Math.min(rig.maxViewH, Math.max(18, (i1 - i0 + j1 - j0) * Math.max(1.1, 0.9 * innerHeight / innerWidth))));
    erisimBitir();
    koyGosterBitir();
    darGoster = { kareler: yol, tur: world.roads[yol[0]], surum: -1, bitis: performance.now() / 1000 + DAR_YOL.sure };
  } else rig.odakla(o.i + 0.5, cornerHeight(world.terrain, o.i, o.j), o.j + 0.5, 18);
  marker = { i: o.i, j: o.j, until: performance.now() / 1000 + 6 };
  seenNeeds = -1;
  // Arcade yardım (Not 30): öğüdün aracı da açılır
  const e = ogutEylem(o, world);
  if (e && hud.yardim === 'arcade') hud.goTo(e);
  // Yol sorunlarında trafik haritası açılsın: kırmızı yerler görünsün
  if ((o.tur === 'kavsak' || o.tur === 'dar' || o.tur === 'bulvar' || o.tur === 'mac') && !trafficMode) {
    trafficMode = true; cityView.setTrafficVisible(true); hud.setTrafficMode(true);
  }
}, () => updateAdvisor(), (text, interrupt) => speech.say(text, interrupt, 'haber'));
hud.kaynakOku = (id) => kaynakBilgi(world, id);
// Tanıtım 3. adım: 🎓 Öğren kartı (Ayarlar ve albüm), kısa turlar ve bütün dersler tek yerde
const tur = new Tur(hudRoot);
tur.onSpeak = (t) => oku('yapim', t, true);
tur.onStep = () => sound.play('tik');
tur.onDurak = (d) => { hud.turHazirla(d?.hazir ?? null); if (d?.menu) menuTanit.anlatildi(d.menu); };
const durakKart = new DurakKart(hudRoot);
// 🚌 Otobüslerim (SORULAR 233): durak kartından ve trafik danışmanından açılır
let otobusHal = '';
const otobusKart = new OtobusKart(hudRoot, {
  kip: (ben) => { if (ben === (world.otobusSayi !== null)) return; world.otobusYonet(ben); dirty = true; sound.play('tik'); otobusCiz(true); },
  ayar: (d) => { if (world.otobusAyarla(d)) { dirty = true; sound.play('tik'); } else sound.play('olmaz'); otobusCiz(true); },
  goster: () => {
    const d = otobusBilgi(world).kalabalik;
    if (d < 0) return;
    const i = d % world.size, j = Math.floor(d / world.size);
    takipBitir();
    rig.odakla(i + 0.5, cornerHeight(world.terrain, i, j), j + 0.5, 12);
    durakAc(d, 'otobusDurak');
  },
});
function otobusAc(): void { sound.play('tik'); otobusHal = ''; otobusCiz(true); }
/** `oku`: oyuncu dokundu, hâl değiştiyse cümlesi okunur. */
function otobusCiz(oku = false): void {
  const b = otobusBilgi(world);
  otobusKart.goster(b);
  if (oku && b.hal !== otobusHal) speech.say(OTOBUSLERIM_METIN.hal[b.hal], true);
  if (oku) otobusHal = b.hal;
}
durakKart.onOtobus = otobusAc;
// ⛈️ Fırtına uyarısı (SORULAR 262)
const firtinaKart = new FirtinaKart(hudRoot, hudRoot.querySelector<HTMLButtonElement>('.firbtn')!);
firtinaKart.onAc = (c) => { sound.play('tik'); speech.say(c, true); };
firtinaKart.onVapur = (dur) => {
  if (!world.vapurDurdur(dur)) return;
  dirty = true;
  sound.play('tik');
  speech.say(dur ? FIRTINA_METIN.vapur.durdu : FIRTINA_METIN.vapur.vazgecti, true);
  firtinaTazele();
};
const arsaKart = new ArsaKart(hudRoot, () => world);
arsaKart.onSoz = (s) => { sound.play('tik'); speech.say(s, true); };
arsaKart.onSat = (y, bekleten) => {
  if (!world.arsaSat(y.i, y.j, y.n, bekleten)) { sound.play('olmaz'); arsaKart.guncelle(); return; }
  geriAl.clear(); hud.setCityUndo(false); // satıştan önceki adımlara dönülmez
  dirty = true; arsaKart.kapat(); sound.play('sevinc'); hud.say(ARSA_SOZ.satildi, -1, -1, null); arsaTazele();
};
arsaKart.onGeriAl = (a) => {
  if (!world.arsaGeriAl(a)) { sound.play('olmaz'); arsaKart.guncelle(); return; }
  geriAl.clear(); hud.setCityUndo(false); // yıkılan yapı ve ödenen para geri dönmez
  dirty = true; arsaKart.kapat(); sound.play('yik'); hud.say(ARSA_SOZ.geriAlindi, -1, -1, null); arsaTazele();
};
/** Dokunulan yer: satılmışsa durumu, satılabiliyorsa iki alıcı, değilse nedeni. */
function arsaSec(y: { i: number; j: number; n: number }): void {
  const o = Math.floor((y.n - 1) / 2), a = world.arsaAt(y.i + o, y.j + o), red = a ? null : world.arsaNeden(y.i, y.j, y.n);
  if (a) arsaKart.satilmis(a);
  else if (red) { arsaKart.kapat(); hud.say(arsaRedSoz(red), -1, -1, 'yapim'); sound.play('olmaz'); }
  else arsaKart.ac(y);
}
/** Araç düğmesi, neden kapalı olduğu ve açık kart (saniyede birkaç kez). */
function arsaTazele(): void {
  const red = world.arsaVar ? world.arsaSehirNeden() : null;
  hud.setArsa(world.arsaVar && !world.merkez, red ? arsaRedSoz(red) : '');
  arsaKart.guncelle();
  const k = world.arsaKuruldu;
  if (k && !world.merkez) { world.arsaKuruldu = null; hud.say(ARSA_SOZ.kuruldu[k.bolge], k.i + Math.floor(k.n / 2), k.j + Math.floor(k.n / 2), null); }
}
function firtinaTazele(): void { firtinaKart.guncelle(world.merkez ? null : firtinaVeri(world), world.merkez ? null : world.firtinaSonuc); }
firtinaKart.onSu = (no, kapat) => {
  if (!world.suKapat(no, kapat)) return;
  dirty = true;
  sound.play('tik');
  speech.say(kapat ? FIRTINA_METIN.su.kapatti : FIRTINA_METIN.su.acti, true);
  firtinaTazele();
};
firtinaKart.onGul = (dur) => {
  if (!world.gulDurdur(dur)) return;
  dirty = true;
  sound.play('tik');
  speech.say(dur ? FIRTINA_METIN.gul.durdu : FIRTINA_METIN.gul.vazgecti, true);
  firtinaTazele();
};
firtinaKart.onKum = (no) => {
  const s = world.kumDiz(no), M = FIRTINA_METIN.kum;
  if (!s) return;
  if (s !== 'para') dirty = true;
  sound.play(s === 'para' ? 'kilit' : 'tik');
  speech.say(s === 'para' ? M.para : s === 'sirada' ? M.sirada : M.basladi, true);
  firtinaTazele();
};
firtinaKart.onOnlem = () => {
  const y = world.kiyiYerleri.find((x) => world.suOnlem(x).risk > 0);
  if (!y) return;
  sound.play('tik');
  firtinaKart.kapat();
  hud.goTo(onlemEylem(world, y));
};
firtinaKart.onSuGit = (no) => {
  const y = world.suYerleri.find((x) => x.no === no);
  if (!y) return;
  const k = y.kareler[Math.floor(y.kareler.length / 2)];
  sound.play('tik');
  hud.onLocate(k % world.size, Math.floor(k / world.size));
};
const ogrenKart = new OgrenKart(hudRoot, {
  durum: () => ({ turlar: bitenTurlar(), dersler: world.akademi, akilliVar: world.akilliVar, menuSoz: menuTanit.soz }),
  tur: (id) => { sound.play('tik'); if (ogretici.aktif) ogretici.bitir(); ders.kapat(); menuTanit.kapat(); hud.goGez(); tur.baslat(id); },
  ders: (id) => { sound.play('tik'); if (ogretici.aktif) ogretici.bitir(); dersAc(id); },
  dersYok: () => { sound.play('kilit'); oku('yapim', OGREN_METIN.cagYok, true); },
  ilkAdimlar: () => { menuTanit.sifirla(); ogreticiDene(true); },
  menuSoz: (acik) => { sound.play('tik'); menuTanit.ayarla(acik); },
});
function ogrenAc(): void {
  if (hudRoot.classList.contains('editing')) { hud.say('🎓 ' + OGREN_METIN.atolye, -1, -1, null); return; }
  const once = ogretici.aktif;
  baslangicKapat(); // Ayarlar başlangıç ekranından açıldıysa önce oyuna girilir
  if (ogretici.aktif && !once) return; // yeni oyuncu: ilk adımlar şimdi başladı
  ders.kapat(); tur.kapat();
  ogrenKart.ac();
  oku('yapim', OGREN_METIN.soru, true);
}
hud.onOgren = ogrenAc;
/** Depo kapalıysa (gizli sekme) fotoğraf saklanamaz: kart bunu söyler. */
const fotoDepo = { getItem: (k: string) => localStorage.getItem(k), setItem: (k: string, v: string) => localStorage.setItem(k, v), removeItem: (k: string) => localStorage.removeItem(k) };
const fotoAlbum = new FotoAlbum(fotoDepo);
const fotoKart = new FotoKart(hudRoot, fotoAlbum, { cek: () => { fotoIste = true; }, oku: (t) => oku('yapim', t, true), ses: (s) => sound.play(s) });
hud.fotoKaynak = () => fotoAlbum.liste;
hud.onFoto = (id) => { if (id === 'cek') fotoIste = true; else fotoKart.ac(id); };
hud.onGez = (b) => { if (!ogretici.aktif && !ders.aktif && !tur.aktif && editTool === null) { surusDugmeYaz(); fotoKart.secenekAc(b); } };

// ---------- Bisikletle gezme (SORULAR 222, docs/plan-surus.md). SURUS.acik = false: hiçbiri çalışmaz ----------
const surusKart = new SurusKart(hudRoot, {
  sec: (k) => { if (surus?.sec(k)) { surusHedef = null; sound.play('tik'); } },
  geri: () => { if (surus?.geri()) { surusHedef = null; sound.play('tik'); } },
  igne: (n) => { const h = surus?.hedefler[n]; if (h) surusGit(h.kapi); },
  birak: () => { surusBitir(); sound.play('tik'); },
  don: () => surusTut(),
  tekrar: () => { const g = surus?.hedefler.map((h) => h.key); surusBitir(); surusBasla(g); },
  oku: (t) => oku('yapim', t, true),
});
/** Kamera bisikletliyi bırakmış mı (oyuncu haritayı kaydırdı). */
let surusSerbest = false;
let surusPan = 0, surusMetin = '', surusYaw: number | null = null, surusIlk = true;
let surusHedef: [number, number] | null = null;
const surusSoylenen = new Set<string>(), surusKam = new THREE.Vector3();
const surusDugme = document.createElement('button');
surusDugme.dataset.surus = '';
surusDugme.addEventListener('click', () => surusBasla());
if (SURUS.acik) fotoKart.secenek.append(surusDugme);
function surusDugmeYaz(): void {
  if (!SURUS.acik) return;
  const s = surusSart(world);
  surusDugme.classList.toggle('kilitli', !s.tamam);
  surusDugme.innerHTML = `<span>🚲</span><small>${s.tamam ? SURUS_KART.dugme : s.yol < SURUS.bisikletKare ? SURUS_KART.kilitYol(s.yol) : SURUS_KART.kilitYer(s.yer)}</small>`;
}
function surusBasla(gecen: number[] = []): void {
  if (!SURUS.acik || gm() || editTool !== null || ogretiyor() || ders.aktif) return;
  const s = surusSart(world), t = s.tamam ? turKur(world, rig.target.x, rig.target.z, new Set(gecen)) : null;
  if (!t) { sound.play('olmaz'); hud.say(s.yol < SURUS.bisikletKare ? SURUS_METIN.kilitYol : SURUS_METIN.kilitYer, -1, -1, null); return; }
  surusBitir();
  hud.goGez(); takipBitir(); select(null); tekKart.kapat(); boruKapat(); hud.showTeams(null); hud.openDrawer(false);
  surus = new Surus(world, t.bas, t.hedefler);
  surusSoylenen.clear(); surusHedef = null; surusIlk = true;
  if (surusKart.klavye) { // yollar ekranda köşegen durmasın ki hangi ok tuşu olduğu belli olsun
    const tam = Math.PI / 2;
    surusYaw = Math.round((rig.yawTarget - SURUS.bakis) / tam) * tam + SURUS.bakis;
    rig.yawTarget = surusYaw;
  }
  if (!speed) setSpeed(1);
  input.onOk = surusTus; input.cekme = surusCekme;
  surusTut();
  surusSoz(SURUS_METIN.basla);
  sound.play('tik');
}
/** Kamera bisikletliye döner. */
function surusTut(): void {
  if (!surus) return;
  surusSerbest = false; surusPan = rig.panSay;
  rig.yakinlas(innerHeight < 460 ? rig.minViewH : SURUS.kamera); surusKam.copy(rig.target);
}
function surusBitir(): boolean {
  if (!surus) return false;
  surus = null; surusHedef = null; input.onOk = null; input.cekme = null;
  surusKart.goster(null); surusView.update(null, null, 0, 0);
  if (surusYaw !== null && rig.yawTarget === surusYaw) rig.yawTarget = Math.round((surusYaw - Math.PI / 4) / (Math.PI / 2)) * (Math.PI / 2) + Math.PI / 4;
  surusYaw = null;
  return true;
}
/** Kartta yazar; her cümle bir gezide bir kez okunur. */
function surusSoz(m: string): void {
  surusMetin = m;
  if (!surusSoylenen.has(m)) { surusSoylenen.add(m); oku('yapim', m, true); }
}
function surusGit(kareler: ReadonlySet<number>): void {
  if (!surus || surus.bitti) return;
  if (surus.git(kareler)) {
    const son = surus.rota.length ? surus.rota[surus.rota.length - 1] : -1;
    surusHedef = son >= 0 ? [(son % world.size) + 0.5, Math.floor(son / world.size) + 0.5] : null;
    sound.play('tik');
  } else { sound.play('olmaz'); surusSoz(SURUS_METIN.yolYok); }
}
/** Dokunulan yerin yakınındaki sürülebilir kare (gezilecek bina ise kapısı). */
function surusYer(ndc: THREE.Vector2): ReadonlySet<number> | null {
  const t = pickTile(ndc), N = world.size;
  if (!t || !surus) return null;
  const b = world.buildingAt(t.i, t.j), h = b && surus.hedefler.find((x) => x.key === world.idx(b.i, b.j));
  if (h) return h.kapi;
  let k = -1, en = 12;
  for (let j = Math.max(0, t.j - 3); j <= Math.min(N - 1, t.j + 3); j++) for (let i = Math.max(0, t.i - 3); i <= Math.min(N - 1, t.i + 3); i++) {
    const d = (i - t.i) ** 2 + (j - t.j) ** 2;
    if (d < en && surulur(world, world.idx(i, j))) { en = d; k = world.idx(i, j); }
  }
  return k < 0 ? null : new Set([k]);
}
function surusDokun(ndc: THREE.Vector2): void { const y = surusYer(ndc); if (y) surusGit(y); }
/** Yön tuşu: ekranda o tarafa giden çıkış; tam arkası geri döndürür. */
function surusTus(tus: number): void {
  const s = surus;
  if (!s) return;
  const N = world.size, yon = (a: number, b: number) => okTusu((b % N) - (a % N), Math.floor(b / N) - Math.floor(a / N), rig.yaw);
  const c = s.secenekler.find((k) => yon(s.sonra, k) === tus);
  if (c !== undefined) { if (s.sec(c)) surusHedef = null; } else if (s.once >= 0 && yon(s.kare, s.once) === tus && s.geri()) surusHedef = null;
}
const surusV = new THREE.Vector3();
const surusEkran = (x: number, z: number, y = 0): [number, number] => { surusV.set(x, surusView.y(x, z) + y, z).project(rig.camera); return [(surusV.x + 1) / 2 * innerWidth, (1 - surusV.y) / 2 * innerHeight]; };
const surusCekme = {
  basla: (ndc: THREE.Vector2) => {
    if (!surus || surus.bitti) return false;
    const [x, y] = surusEkran(surus.konum.x, surus.konum.z, 0.15);
    return Math.hypot((ndc.x + 1) / 2 * innerWidth - x, (1 - ndc.y) / 2 * innerHeight - y) < 34;
  },
  tasi: (ndc: THREE.Vector2) => { const y = surusYer(ndc); if (y) { const k = [...y][0]; surusHedef = [(k % world.size) + 0.5, Math.floor(k / world.size) + 0.5]; } },
  bitir: (ndc: THREE.Vector2 | null) => { surusHedef = null; if (ndc) surusDokun(ndc); },
};
let surusBak = 0;
function surusKare(dt: number, time: number): void {
  if (!SURUS.acik || cekim) return;
  if (!surus) {
    // Kazanınca cihazda bir kez haber verilir; başka haber ya da iş varken bekler
    if (time < surusBak) return;
    surusBak = time + 5;
    if (otoYok || gm() || world.mesgul || editTool !== null || menu.isOpen || baslangic.isOpen || localStorage.getItem('minik-sehir:surus') || !hudRoot.querySelector<HTMLElement>('.news')!.hidden || !surusSart(world).tamam) return;
    localStorage.setItem('minik-sehir:surus', '1');
    hud.say(`🚲 ${SURUS_METIN.acildi}`, -1, -1, 'haber');
    return;
  }
  if (tools.tool !== 'gez' || editTool !== null || gm() || ogretiyor() || ders.aktif) { surusBitir(); return; }
  const s = surus, durdu = !speed || anmaSurer() || menu.isOpen || baslangic.isOpen;
  for (const o of durdu ? [] : s.adim(dt)) {
    if (o === 'yolBitti') { surusBitir(); hud.say(SURUS_METIN.yolBitti, -1, -1, null); return; }
    if (o === 'vardi') { sound.play('sevinc'); surusHedef = null; surusSoz(s.hedefler.filter((h) => !h.gezildi).length === 2 ? SURUS_METIN.vardinIki : SURUS_METIN.vardinBir); }
    else if (o === 'bitti') {
      surusHedef = null; surusSoz(SURUS_METIN.bitti); sound.play('alkis');
      if (!world.takvimOlay) takvimView.kutla(new THREE.Vector3(s.konum.x, surusView.y(s.konum.x, s.konum.z) - 2.2, s.konum.z), SURUS.kutlama);
    } else { const m = surusMetin; surusSoz(SURUS_METIN[o === 'kapi' ? 'bekle' : o]); surusMetin = m; }
  }
  if (surusHedef && !s.rota.length && input.cekme && Math.hypot(surusHedef[0] - s.konum.x, surusHedef[1] - s.konum.z) < 0.7) surusHedef = null;
  // Kamera: oyuncu kaydırırsa ya da 📍 başka yere götürürse bırakır
  if (rig.panSay !== surusPan || Math.hypot(rig.target.x - surusKam.x, rig.target.z - surusKam.z) > 1.5) surusSerbest = true;
  if (!surusSerbest) {
    const k = 1 - Math.exp(-dt * 4), y = surusView.y(s.konum.x, s.konum.z);
    rig.target.x += (s.konum.x - rig.target.x) * k; rig.target.z += (s.konum.z - rig.target.z) * k; rig.target.y += (y - rig.target.y) * k;
    rig.apply();
    surusKam.copy(rig.target);
  }
  surusView.update(s, surusHedef, time, dt, surusIlk); surusIlk = false;
  // Oklar, iğneler
  const ben = surusEkran(s.konum.x, s.konum.z, 0.15);
  const N = world.size, oklar: SurusOk[] = [], X = (k: number) => (k % N) + 0.5, Z = (k: number) => Math.floor(k / N) + 0.5;
  const ok = (a: number, b: number, uz: number, geri: boolean) => {
    const dx = X(b) - X(a), dz = Z(b) - Z(a), p = surusEkran(X(a) + dx * uz, Z(a) + dz * uz), q = surusEkran(X(a) + dx * (uz + 0.5), Z(a) + dz * (uz + 0.5));
    // Uzaktan bakınca oklar bisikletlinin üstüne binmesin: kendi yönünde ileri it
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, ux = (q[0] - p[0]) / L, uy = (q[1] - p[1]) / L;
    for (let n = 0; n < 20 && Math.hypot(p[0] - ben[0], p[1] - ben[1]) < SURUS.okUzak; n++) { p[0] += ux * 6; p[1] += uy * 6; }
    oklar.push({ kare: b, x: p[0], y: p[1], aci: Math.atan2(uy, ux) * 180 / Math.PI, tus: okTusu(dx, dz, rig.yaw), secili: !geri && s.secili === b, geri });
  };
  if (s.karar) { for (const k of s.secenekler) ok(s.sonra, k, 1.05, false); if (s.bekle === 'yon' && s.geriOlur) ok(s.kare, s.once, 1, true); }
  const kartUst = surusKart.el.getBoundingClientRect().top;
  surusKart.konumla(oklar, s.hedefler.map((h, no) => {
    const b = world.buildings.get(h.key), [x, y] = surusEkran(h.i + (b?.w ?? 1) / 2, h.j + (b?.d ?? b?.w ?? 1) / 2, 1);
    // Ekranda değilse kenarda durup yönü gösterir
    return { ikon: hizmetIkon(h.hizmet, world.cag), ad: hizmetAd(h.hizmet, world.cag), gezildi: h.gezildi, no, x: Math.min(innerWidth - 34, Math.max(34, x)), y: Math.min(Math.max(170, kartUst - 34), Math.max(innerWidth < innerHeight ? 190 : 120, y)) };
  }), surusEkran(s.konum.x, s.konum.z, 0.4));
  const m = s.bekle ? SURUS_METIN[s.bekle === 'kapi' ? 'bekle' : s.bekle] : surusMetin;
  surusKart.goster({ yerler: s.hedefler.map((h) => ({ ikon: hizmetIkon(h.hizmet, world.cag), ad: hizmetAd(h.hizmet, world.cag), gezildi: h.gezildi })), metin: s.bitti ? SURUS_METIN.bitti : m, bitti: s.bitti, serbest: surusSerbest });
}
const kasabaKart = new KasabaKart(hudRoot);
kasabaKart.onButce = () => { sound.play('tik'); hud.butceAc(); };
const tekKart = new TekKart([arsaKart.el, kasabaKart.el, durakKart.el, otobusKart.el, firtinaKart.el, ogrenKart.el, fotoKart.el, ...hud.bilgiKartlari(), ...hudRoot.querySelectorAll<HTMLElement>('.advisor, .soundpanel')]);
/** Durak kartı (SORULAR 294): oyuncu bir şeyle uğraşmıyorken, başka kart ve ders yokken açılır. */
let sonDokunus = 0, durakSon = -Infinity;
for (const ad of ['pointerdown', 'wheel', 'keydown'] as const) window.addEventListener(ad, () => { sonDokunus = performance.now() / 1000; }, { capture: true, passive: true });
function kasabaDurakBak(t: number): void {
  const n = world.kasabaDurak, D = KASABA.durak;
  if (n < 0 || t - sonDokunus < D.sessiz || t - durakSon < D.ara || !tekKart.bos || speech.okuyor) return;
  if (menu.isOpen || baslangic.isOpen || editTool !== null || surus || takip || gm() || world.mesgul || world.kalkis || anmaSurer() || ogretici.aktif || ders.aktif || tur.aktif) return;
  if (world.events.bekleyenler().length) return; // önce yardım bekleyen olay
  const b = world.budgetPerDay();
  durakSon = t; world.durakGoren = n + 1; dirty = true;
  kasabaKart.ac(n, D.nufus[n], b);
  sound.play('sevinc');
  oku('yapim', durakSoz(n, b));
}
/** Telefonda kart gösterilen yeri örter: 📍 basılınca kapanır. */
function danismanCekil(): void {
  if (advisor.isOpen && hudRoot.classList.contains('alt-cubuk')) advisor.toggle();
}
advisor.onDurak = (i, j) => {
  danismanCekil();
  takipBitir();
  rig.odakla(i + 0.5, cornerHeight(world.terrain, i, j), j + 0.5, 18);
  // Halka: buraya konacak durağın yürüme uzaklığı
  nedenView.show({ bina: { x: i + 0.5, z: j + 0.5 }, kaynak: null, halka: { x: i + 0.5, z: j + 0.5, r: TOPLU.yaricap }, tur: 'uzak' }, world.terrain, performance.now() / 1000, NEDEN_AYAR.sure, Math.max(1, rig.viewH / 16), ERISIM_METIN.halkaRenk);
  const e = durakEylem(world);
  if (hud.yardim === 'arcade') hud.goTo({ ...e, soz: undefined });
  if (e.soz) hud.say(e.soz, -1, -1, null); else speech.say(TOPLU_METIN.gosterildi, true, 'haber'); // ray yoksa önce ray
};
advisor.onOtobus = otobusAc;
advisor.onGun = () => {
  const r = world.arabasizGunBasla();
  sound.play(r === 'basladi' ? 'sevinc' : 'olmaz');
  if (r === 'basladi') { dirty = true; updateAdvisor(); return; } // haberi balonda okunur
  if (r !== 'durak') return;
  const u = world.traffic.durakAgi.uzak;
  if (u) advisor.onDurak(u.i, u.j);
  if (!durakEylem(world).soz) speech.say(TOPLU_METIN.gunOnceSoz, true, 'haber'); // ray yoksa “önce ray” cümlesi kesilmesin
};
function updateAdvisor(): void {
  const t = world.traffic, saat = (tik: number) => Math.max(0, Math.ceil((tik - world.tick) / TICKS_PER_HOUR));
  advisor.update({ score: t.score, cars: t.cars.length, walk: t.walkShare, transit: t.transitShare, rail: t.railShare, vapur: t.vapurShare, ogutler: trafficAdvice(world), durak: world.population >= TOPLU.nufus || t.durakAgi.durak ? t.durakAgi : null, otobus: OTOBUSLERIM.acik && t.otobusTurlari.length > 0, gun: { kalan: saat(world.gunBitis), bekle: world.arabasizGun ? 0 : saat(world.gunSonra) } });
}
/** Trafik uzun süre sıkışık kalırsa danışmanı hatırlat (en fazla 3 oyun saatinde bir). */
let jamTime = 0, jamWarnTick = -Infinity;
/** Korna için ekrandaki sıkışıklık. */
let jamClock = 0, jamHere = 0, ortamHere: Ortam = ORTAM_YOK;
/** 0 uzak .. 1 yakın: şehir sesleri yakınlaşınca artar. */
const yakinlikOf = () => 1 - Math.min(1, Math.max(0, (rig.viewH - rig.minViewH) / (rig.maxViewH * 0.7 - rig.minViewH)));

hud.lockOf = (kind, id) => (world.isUnlocked(kind, id) ? 0 : kilitNufus(kind, id));
let trafficMode = false;
/** Bölgedeki binaları gizleme (ekranın ortasında daire). */
let xray = false;
/** Oyun hızı: 0 durdur, 1 normal, 3 hızlı. */
let speed = 1;
/** Not 82: 📍 düğmesinde sıradaki olay. */
let olaySira = 0;
function setSpeed(v: number): void { gunlukBekle = 0; speed = v; hud.setSpeed(v); }
function yardimUygula(y: Yardim): void { hud.setYardim(y); world.yardimSec(y); }
/** SORULAR 164: yaş olayları süzer; yardım ve oyun türüne yalnızca başlangıç değeri verir. */
function yasSec(y: Yas): void {
  saveYas(y);
  world.events.yas = y;
  hud.setCag(world.cag, world.map, y); // kıyı seti düğmesi yalnızca 12+
  if (!susVar(tools.decor, world.map, y, world.cag)) { tools.decor = 'cicek'; hud.setDecor('cicek'); }
  const d = world.missions.problem?.durum; // 12+'dan inildi: yönetici görevi de kalkar
  if (d && y !== 'buyuk' && YONETICI.includes(d.id)) world.missions.gec();
  turUygula(yasTuru(y)); // ilk açılıştaki boş şehir yaş sorulmadan kurulmuştu: türü yaşa uysun
}
/** SORULAR 200: yeni şehirlerin türü. Başlangıçta arkadaki şehir boşsa onun türü de yerinde değişir (harita aynı kalır). */
function turUygula(t: OyunTuru): void {
  menu.tur = t;
  if (!baslangic.yeniSehir) return;
  const { mod, yardim } = OYUN_TURU[t];
  if (world.mode !== mod) {
    if (mod === 'simulasyon') world.butceliyeGec(); else world.mode = mod;
    hud.setEconomy(mod === 'simulasyon'); hud.refreshLocks(); seenRekor = world.rekor;
  }
  yardimUygula(yardim);
}
const menu = new Menu(document.getElementById('hud')!, {
  save: (slot) => { pendingSave = slot; },
  load: (slot) => { const ok = loadFrom(slot); if (ok) baslangicKapat(); return ok; },
  remove: (slot) => deleteSave(slot),
  newMap: (map, tur, cag, size, hizli) => { const t = OYUN_TURU[tur]; newWorld(map, randomSeed(), t.mod, cag, size, t.yardim, hizli); baslangicKapat(); if (map !== 'demo') ogreticiDene(); },
  dirty: () => dirty,
  yardim: () => hud.yardim,
  grafik: () => grafik,
  golge: () => golge,
  yonet: () => yonet,
  setYonet: (on: boolean) => { if (on === yonet) return; yonet = on; saveYonet(on); yonetKur(true); },
  hava: () => havaAyar,
  setHava: (v) => { havaAyar = v; saveHava(v); },
  setGolge: (on: boolean) => { golge = on; saveGolge(on); applyQuality(autoQuality.level); },
  setGrafik: (g) => { saveGrafik(g); setGrafik(g); },
  setYardim: (y) => { yardimUygula(y); dirty = true; },
  yas: loadYas,
  setYas: (y) => { yasSec(y); baslangic.tazele(); },
  turOku: (t) => oku('yapim', turSozu(t), true),
  // Not 49: şehir dosyası
  dosyaKaydet: () => { menuDosya(); menu.toast(dosyaHazir(), 6000); },
  dosyaSec: () => dosyaSec((metin) => {
    // Yarış dosyası da buradan açılabilir (karne düğmesi yalnızca Usta Başkan'da var)
    if (YARIS.acik && KARNE.acik && typeof yarisOku(metin) !== 'string') { menu.close(); baslangicKapat(); yarisDosyasi(metin); return; }
    const r = dosyaOku(metin);
    if ('hata' in r) { menu.toast(T.menu.dosyaHata[r.hata]); return; }
    menu.dosyaGeldi(r.kayit);
  }),
  sesAc: () => sesPanel.open(),
  ogren: () => ogrenAc(),
  setMola: (v) => { molaDk = v; },
  hafta: () => { hafta.yaz(); return hafta.oku(); },
  haftaSil: () => hafta.sil(),
  anaVar: () => !baslangic.isOpen && !gm() && editTool === null,
  anaEkran: () => anaEkran(),
  dosyaAc: (kayit) => {
    try { if (HATA_KORUMA.acik) dosyaProva(kayit as SaveData); showWorld(World.fromSave(kayit as SaveData)); world.sakinAcilis(); } catch { return false; }
    otoYok = false;
    geriAl.clear(); hud.setCityUndo(false);
    dirty = true; // dosyadan açılan şehir henüz bir yuvada değil
    saveTo('oto', false);
    baslangicKapat();
    return true;
  },
});
// Not 60: başlangıç ekranı (taslak A). Açıkken şehir arkada durur (zaman akmaz), HUD gizlenir.
const baslangic = new Baslangic(hudRoot, {
  devam: () => { sound.play('tik'); baslangicKapat(true); },
  yeni: () => menu.open('yeni'),
  sehirlerim: () => menu.open('kayit'),
  ayarlar: () => menu.open('ayar'),
  merkez: () => { sound.play('tik'); baslangic.close(); hudRoot.classList.remove('bas-acik'); merkezBasla(); },
  yas: loadYas,
  setYas: (y) => { sound.play('tik'); yasSec(y); },
  tur: () => turOf(world.mode, world.yardim ?? 'arcade'),
  setTur: (t) => { turUygula(t); oku('yapim', turSozu(t), true); },
});
function baslangicAc(devam: DevamBilgi | null): void {
  setSpeed(0);
  hudRoot.classList.add('bas-acik');
  baslangic.open(devam);
}
/** SORULAR 226: ana ekrana oyunun içinden dönüldüyse o andaki hız; sayfa yeni açıldıysa null. */
let anaHiz: number | null = null;
/** Oyundan başlangıç ekranına dön. Sayfa yenilenmez: kayıt yazılamasa da şehir arkada durur, "Devam et" aynı yerden sürdürür. */
function anaEkran(): void {
  if (baslangic.isOpen || gm() || editTool !== null) return;
  // Açık kalan görünümler Görev Modu'na ya da başka şehre taşınmasın
  surusBitir(); ders.kapat(); tur.kapat(); menuTanit.kapat(); boruKapat(); takipBitir(); tekKart.kapat(); hud.goGez(); select(null); hud.openDrawer(false);
  if (trafficMode) { trafficMode = false; cityView.setTrafficVisible(false); hud.setTrafficMode(false); }
  if (xray) { xray = false; hud.setXray(false); }
  hud.yildizAcik = false; planGoster = false;
  speech.stop();
  kare(last); // düğmedeki küçük resim şehrin şimdiki hâli olsun
  saveTo('oto', true); hafta.yaz();
  anaHiz = speed;
  baslangicAc(devamBilgi());
}
function baslangicKapat(devam = false): void {
  if (!baslangic.isOpen) return;
  const hiz = anaHiz; anaHiz = null;
  baslangic.close();
  hudRoot.classList.remove('bas-acik');
  setSpeed((devam && hiz) || 1);
  ogreticiDene();
  if (gorevBekler) { gorevBekler = false; if (!ogretici.aktif) ilkGorevOku(); }
  // Kayıtlı şehre dönünce günlük kendiliğinden açılır (geçen ay varsa)
  if (!(devam && hiz !== null) && !ogretici.aktif && world.gunluk?.gecen) { // oyundan çıkıp dönene günlük yeniden okunmaz
    gunlukAc(); gunlukBekle = GUNLUK.bekle; }
  jamWarnTick = world.tick; // sıkışıklık uyarısı da açılışta hemen gelmesin
}
/** SORULAR 155: devam edince açılan günlük okunurken şehir bekler (kalan gerçek sn). Kart kapanınca, haritaya dokununca ya da hız seçilince biter. */
let gunlukBekle = 0;
// Not 60 5. adım: ilk oturum öğreticisi. Yeni (boş) şehirde, daha önce bitmediyse açılır.
const ogretici = new Ogretici(hudRoot);
ogretici.onSpeak = (t) => oku('yapim', t, true);
ogretici.onStep = () => sound.play('cozuldu');
ogretiyor = () => ogretici.aktif || tur.aktif;
ogretici.onHarita = () => { if (hudRoot.classList.contains('alt-cubuk')) hud.openDrawer(false); };
// Tanıtım 2. adım: menü ilk kez açılınca bir cümle. Oyunu zaten bilen oyuncuda kapalı başlar.
const menuTanit = new MenuTanit(hudRoot, () => ogreticiBitti() || (readMeta('oto')?.population ?? 0) > 0);
menuTanit.onSpeak = (t) => oku('yapim', t, true);
hud.onMenu = (g) => menuTanit.menuAcildi(g, ogretici.aktif || ders.aktif || tur.aktif || otoYok || world.map === 'ozel');
hud.onOge = () => menuTanit.kapat();
const ogrDurum = (): OgreticiDurum => ({
  x: rig.target.x, z: rig.target.z, viewH: rig.viewH, tool: tools.tool, yol: world.traffic.roadCount,
  konut: () => { let n = 0; for (const z of world.zones) if (z === Zone.Residential) n++; return n; },
});
// Not 94: Ulaşım Akademisi dersi (öğretici balonunun yerinde). Bitince hazır kavşaklar açılır.
const ders = new Ders(hudRoot);
ders.onSpeak = (t) => oku('yapim', t, true);
ders.onStep = () => sound.play('tik');
const dersDurum = (): DersDurum => ({
  duzenli: () => { let n = 0; const t = world.traffic; for (let k = 0; k < world.junctions.length; k++) if (world.junctions[k] && t.isJunctionTile(k)) n++; return n; },
  kavsakVar: () => { const t = world.traffic; for (let k = 0; k < world.junctions.length; k++) if (world.roads[k] && t.isJunctionTile(k)) return true; return false; },
  ambar: () => world.serviceCount('ambar'),
  agac: () => agacliKare(world),
  cayirVar: () => ormanYeri(world) !== null,
  sudepo: () => world.serviceCount('yagmurdeposu'),
  sudepoHazir: () => world.isUnlocked('hizmet', 'yagmurdeposu') && dersYeri('sudepo', true) >= 0,
  isik: () => { let n = 0; const t = world.traffic; for (let k = 0; k < world.junctions.length; k++) if (isikli(world.junctions[k]) && t.isJunctionTile(k)) n++; return n; },
  isiksizVar: () => dersYeri('isiksiz', true) >= 0,
  koyHazir: () => world.koyVar() && world.isUnlocked('hizmet', 'ambar'),
});
/** Dersin gösterdiği kavşak: en kalabalık kavşak; 'parca' için şehirdeki hazır (dönüşsüz katlı) kavşak. */
function dersYeri(h: DersHedef, dene: boolean): number {
  if (h === 'orman') { const y = dene ? ormanYeri(world) : enSikOrman(world); return y ? world.idx(y[0], y[1]) : -1; }
  if (h === 'sudepo') {
    const N = world.size, x = Math.min(N - 1, Math.max(0, Math.floor(rig.target.x))), z = Math.min(N - 1, Math.max(0, Math.floor(rig.target.z)));
    const y = world.suUstaMi && SU_YONETIM.depo.cati.acik ? depoYeri(world, x, z) : world.bosHizmetYeri('yagmurdeposu', x, z); // usta: çatısı bol yer
    return y ? world.idx(y[0], y[1]) : -1;
  }
  if (h !== 'kavsak' && h !== 'parca' && h !== 'isik' && h !== 'isiksiz') {
    // Dene adımı (ambar): var olan yapı değil, köyde kurulabilecek yer (SORULAR 187)
    if (dene) { const y = world.koydeBosYer(h as HizmetIdT) ?? world.koyYeri(); return y ? world.idx(y[0], y[1]) : -1; }
    // Gıda yapısı: o türün ilk binası (yoksa gösterme)
    const uyar = (s?: string) => h === 'suyapi' ? s === 'sukulesi' || s === 'aritma' : h === 'baraj' ? s === 'baraj' || s === 'yagmurdeposu' : s === h;
    for (const b of world.buildings.values()) if (uyar(b.service)) return world.idx(b.i + Math.floor((b.w ?? 1) / 2), b.j + Math.floor((b.d ?? b.w ?? 1) / 2));
    return -1;
  }
  const t = world.traffic;
  let best = -1, yuk = -1;
  for (let k = 0; k < world.roads.length; k++) {
    if (!world.roads[k] || !t.isJunctionTile(k)) continue;
    if (h === 'isik' && !isikli(world.junctions[k])) continue;
    if (h === 'isiksiz' && (isikli(world.junctions[k]) || !world.canSetJunction(k % world.size, Math.floor(k / world.size), Junction.Light))) continue;
    if (h === 'parca' && !world.viaduct[k] && world.katliDuzMu(k)) return k;
    if (t.load[k] > yuk) { yuk = t.load[k]; best = k; }
  }
  return best;
}
ders.onGoster = (h, dene) => {
  nedenView.show(null, world.terrain, 0, 0); // önceki adımın halkası kalmasın
  const k = h ? dersYeri(h, dene) : -1;
  if (k < 0) return;
  const N = world.size, i = k % N, j = Math.floor(k / N);
  rig.odakla(i + 0.5, cornerHeight(world.terrain, i, j), j + 0.5, h === 'orman' ? 14 : 9);
  nedenView.show({ bina: { x: i + 0.5, z: j + 0.5 }, kaynak: null, halka: { x: i + 0.5, z: j + 0.5, r: h === 'orman' ? 3 : 1.5 }, tur: 'uzak' }, world.terrain, performance.now() / 1000, dene ? NEDEN_AYAR.deneSure : NEDEN_AYAR.sure, Math.max(1, rig.viewH / 16), ERISIM_METIN.halkaRenk);
};
ders.onBitti = (id) => {
  if (world.akademiBitir(id)) { sound.play('alkis'); hud.refreshLocks(); }
};
function dersAc(id: AkademiId = 'trafik'): void {
  if (ogretici.aktif) ogretici.bitir();
  if (ders.aktif) return;
  tur.kapat();
  menuTanit.kapat();
  hud.goGez(); // kapsama boyası dersin gösterdiği yapıyı örtmesin
  ders.baslat(id, dersDurum());
}
// Şehir Günlüğü (Yaşayan şehir C): açılışta ve saate dokununca
let gunlukGorulen: number | undefined;
function gunlukGorunum(): GunlukGorunum {
  const g = world.gunluk, ay = world.ay, yil = world.year;
  const bu = TAKVIM.find((o) => Math.floor(o.bas / 24) === ay && (!o.yildan || yil >= o.yildan));
  const k = komsuKartlari(world.komsular).find((x) => x.rica), selam = gunlukSelam(world.hour);
  return {
    baslik: `${AYLAR[ay]} ${yil}`,
    // Kaydı henüz yoksa selam atlanır: tek eksik cümle bütün günlüğü tarayıcı sesine düşürürdü
    selam: kayitliSesler(Speech.clean(selam)) ? selam : '',
    gecen: g?.gecen ? { ay: AYLAR[g.gecen.ay], nufusBas: g.gecen.nufusBas, nufusSon: g.gecen.nufusSon, satirlar: g.gecen.satirlar.slice(-GUNLUK.enCok) } : null,
    buAy: bu ? { ikon: bu.ikon, kisa: bu.kisa } : null,
    mevsim: GUNLUK_METIN.mevsim[world.season],
    komsu: k?.rica ? { ikon: k.ikon, ad: k.ad, rica: k.rica, sesi: k.sesi } : null,
    yil: g?.yilOzeti ?? null,
  };
}
function gunlukAc(): void {
  gunlukGorulen = world.gunluk?.gun;
  hud.openGunluk(gunlukGorunum());
}
hud.onGunluk = gunlukAc;
hud.onTakipBirak = takipBitir;
hud.onGunuIzle = () => {
  if (!takip || !kartYaya) return;
  const g = KisiGun.basla(world, world.traffic, kartYaya);
  if (!g) return;
  world.traffic.kisi = g;
  takip = { ...takip, gun: true, vardi: null };
  gunSerbest = false;
};
hud.onBoruKapat = () => { boruKapat(); sound.play('tik'); };
function ogreticiDene(zorla = false): void {
  if (ogretici.aktif || world.map === 'ozel') return;
  if (zorla) { ders.kapat(); tur.kapat(); hud.goGez(); }
  if (!zorla && (ogreticiBitti() || world.traffic.roadCount > 0)) return;
  ogretici.baslat(ogrDurum(), turOf(world.mode, world.yardim ?? 'arcade'));
}
// Not 49: tarayıcıdan kalıcı depolama iste; Şehrim panelinde durum yazar
void korumaIste().then((k) => { menu.koruma = k; menu.refresh(); });
{ const y = loadYas(); if (y) menu.tur = yasTuru(y); }
// Not 46: tablette iki parmakla kısa dokunuş kurma aracından Gez'e döndürür; imleç araçla değişir
input.onTwoFingerTap = () => { if (hud.goGez()) sound.play('tik'); };
stage.renderer.domElement.style.cursor = toolCursor('gez');
hud.setRoad(1);
hud.setService('okul');
hud.setDecor('cicek');
setSpeed(1);
/** Hizmet aracı seçiliyken seçili binanın kapsamını haritada göster. */
function syncCoverage(): void {
  // Süs aracında da: çiçeğin mutluluğu, lambanın güveni haritada görünsün
  const kapsam = tools.tool === 'hizmet' ? HIZMETLER[tools.service].kapsam : tools.tool === 'sus' ? SUSLAR[tools.decor].kapsam : null;
  const kind = kapsam ? ((Object.keys(kapsam)[0] as Kapsam | undefined) ?? null) : null;
  cityView.setCoverage(kind);
  buildingView.setCoverage(kind);
  // Not 34: hizmet koyarken ve teleferik çekerken bağlantı görünür (istasyon alanı mavi, kopuk yol turuncu)
  cityView.setLinkView(tools.tool === 'hizmet' || (tools.tool === 'ray' && tools.railMode === TELEFERIK.mod));
  // Köy alanı: tarım ve köy yapısı seçiliyken kurulabilen kareler yeşil
  cityView.setKoyView(tools.tool === 'hizmet' && (KOY.tarim.includes(tools.service) || KOY.koyYapisi.includes(tools.service)));
  yerGuncelle();
}
hud.setJunction(1);
hud.setRail(1);
hud.setDecorSize(0);
hud.setTerra('yukselt', 1);

/**
 * Tuval her zaman ekranı kaplar (CSS); çizim boyutu tuvalin gerçek boyutuna eşitlenir.
 * Her karede denetlenir: iPad Safari'de döndürme ve adres çubuğu değişiminde 'resize' olayı gelmeyebilir
 * ya da eski boyutu verebilir (şehir sağdan ve alttan kesik görünüyordu).
 */
let sizeW = 0, sizeH = 0;
function resize(): void {
  const c = stage.renderer.domElement;
  const w = Math.round(c.clientWidth || innerWidth), h = Math.round(c.clientHeight || innerHeight);
  if (!w || !h || (w === sizeW && h === sizeH)) return;
  sizeW = w; sizeH = h;
  stage.resize(w, h);
  post.resize(w, h);
  rig.setAspect(w / h);
}
window.addEventListener('resize', resize);
window.addEventListener('orientationchange', () => setTimeout(resize, 250));
window.visualViewport?.addEventListener('resize', resize);
window.addEventListener('keydown', (e) => {
  if (e.key === '`') debug = !debug;
  // Hata ayıklama: K ile o anki şehri dosya olarak indir (görüntü bozulması gibi hataları incelemek için)
  if (debug && (e.key === 'k' || e.key === 'K') && !menu.isOpen) {
    const blob = new Blob([JSON.stringify(world.toSave())], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `minik-sehir-${world.seed}-gun${world.day}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  if (yonetAcik && e.key === 'Escape') { yonetKapat(); return; }
  if (gm()) return; // Görev Merkezi: duraklatma ve araç kısayolları kapalı
  if (e.key === ' ' && !menu.isOpen && !baslangic.isOpen) { e.preventDefault(); setSpeed(speed ? 0 : 1); }
  // Not 46: Esc önce açık paneli kapatır, sonra kurma aracından Gez'e döner
  if (e.key === 'Escape') {
    if (menu.isOpen) menu.close();
    else if (surusBitir() || tekKart.kapat() || boruKapat() || hud.goGez()) sound.play('tik');
  }
});

// Açılış: adreste ?harita=tohum (&tur=ada) varsa o harita; yoksa son şehir; o da yoksa yeni vadi.
const urlMap = params.get('tur') as MapType | null;
let acilmadi = false;
const urlCag = CAG_SECIM.find((c) => c === params.get('cag')) ?? 'gunumuz'; // ?cag=1900 (deneme, ekran görüntüsü)
if (params.has('demo') || params.has('olcum')) newWorld('demo', undefined, undefined, urlCag);
else if (params.has('atolye')) newWorld('ozel');
else if (params.has('harita')) newWorld(urlMap && HARITA_TURLERI.includes(urlMap) ? urlMap : 'vadi', Number(params.get('harita')) || randomSeed(), undefined, urlCag, haritaBoyu(urlMap && HARITA_TURLERI.includes(urlMap) ? urlMap : 'vadi', params.get('boyut') === '128' ? 'buyuk' : 'normal'));
else if ((params.has('guvenli') && otoAyir()) || !loadFrom('oto')) {
  // Kayıt var ama açılamadı: kenara konur (silinmez) ve söylenir
  acilmadi = HATA_KORUMA.acik && kayitVar('oto');
  if (acilmadi) otoAyir();
  const t = OYUN_TURU[yasTuru(loadYas() ?? 'orta')]; newWorld('vadi', randomSeed(), t.mod, undefined, undefined, t.yardim); }
// Başlangıç ekranı: geliştirme adresleri (?demo, ?harita, ?atolye) doğrudan oyuna girer; ?baslangic zorla gösterir.
/** Son şehrin bilgisi (boş yeni şehirde null: "Başla"). */
function devamBilgi(): DevamBilgi | null {
  const m = readMeta('oto');
  // Boş şehir kaydı da "Başla"dır: telefon oyunu arka plana atınca daha başlanmamış şehir kaydediliyor
  return world.buildings.size > 0 || world.traffic.roadCount > 0 ? { ad: world.ad || undefined, nufus: world.population, gun: world.day, thumb: otoYok ? undefined : m?.thumb } : null;
}
if (params.has('baslangic') || !(params.has('demo') || params.has('olcum') || params.has('atolye') || params.has('harita') || params.has('devam') || params.has('merkez'))) baslangicAc(devamBilgi());
if (params.has('merkez')) merkezBasla();
if (acilmadi) {
  const dug: [string, () => void][] = [[HATA_KART.tamam, () => undefined]];
  if (readMeta('onceki')) dug.unshift([HATA_KART.onceki, () => { if (loadFrom('onceki')) { saveTo('oto', false); if (baslangic.isOpen) baslangicAc(devamBilgi()); } else menu.open(); }]);
  uyariKarti(hudRoot, HATA_METIN.acilmadi, dug);
}
// Sekme kapanırken ya da arka plana geçerken kaydet (tablette uygulama değiştirmek gibi).
if (params.has('harita') || params.has('demo') || params.has('atolye') || params.has('devam') || params.has('merkez') || params.has('guvenli')) { const u = new URL(location.href); for (const p of ['guvenli', 'harita', 'tur', 'demo', 'atolye', 'devam', 'merkez']) u.searchParams.delete(p); u.searchParams.delete('cag'); history.replaceState(null, '', u); }
const saveNow = () => { saveTo('oto', false); };
const adresle = (arama: string) => { const u = new URL(location.href); u.search = arama; location.replace(u.href); };
// Ekran kaybı (webglcontextlost): bağlam geri gelirse Three.js yeniden yükler; gelmezse düğmeyle kayıttan yeniden aç.
new EkranKaybi(hudRoot, stage.renderer.domElement, {
  kaydet: saveNow,
  geldi: () => autoQuality.reset(),
  yenile: () => { saveNow(); adresle('?devam'); },
  oku: (t) => oku('yapim', t, true),
});
window.addEventListener('pagehide', () => { saveNow(); hafta.yaz(); });
for (const ad of ['pointerdown', 'pointermove', 'keydown', 'wheel'] as const) window.addEventListener(ad, () => hafta.dokun(performance.now() / 1000), { capture: true, passive: true });
document.addEventListener('visibilitychange', () => { sound.pause(document.hidden); if (document.hidden) { saveNow(); hafta.yaz(); } else autoQuality.reset(); });
resize();

// Oyun döngüsü: simülasyon sabit aralıklarla (tik), görüntü her karede.
const TICK = 1 / TICKS_PER_SECOND;
let acc = 0;
let last = performance.now();
let fpsFrames = 0, fpsTime = 0, fps = 0, statsTime = 0;

// Not 97: ekran molası (gerçek süre; görünmeyen zaman sayılmaz)
let molaDk: number = loadMola();
const molaSayac = yeniMola();
let molaKartAcik = false;
function ekranMola(gercekDt: number): void {
  if (molaKartAcik) return;
  const olay = molaAdim(molaSayac, gercekDt, molaDk);
  if (olay === 'goz') {
    hud.gozIsaret(EKRAN_MOLA.gozSaniye);
    speech.say(MOLA_METIN.gozSoz, false);
  } else if (olay === 'mola') {
    molaKartAcik = true;
    saveTo('oto', false);
    const onceki = speed;
    setSpeed(0);
    speech.say(`${MOLA_METIN.baslik}. ${MOLA_METIN.mola}`, true);
    hud.molaKart(() => { molaKartAcik = false; setSpeed(onceki || 1); });
  }
}

function kare(now: number): void {
  // Karenin damgası yükleme bitmeden atılmış olabilir (now < last): eksi süre kamerayı milyonlarca birim uzağa fırlatır
  const gecen = Math.max(0, now - last) / 1000;
  if (!olcum) ekranMola(gecen);
  if (gecen <= EKRAN_MOLA.bosluk && (!otoYok || world.merkez) && !menu.isOpen && !baslangic.isOpen) hafta.sure(gecen, now / 1000);
  const dt = Math.min(0.1, gecen);
  last = now;
  resize(); // ucuz: boyut değişmediyse hemen döner
  const time = now / 1000;

  // Atölyede zaman durur, fırça basılı tutulunca işler.
  if (editTool) { editTool.update(dt); hud.setUndo(editTool.canUndo); acc = 0; }
  else if (input.tool === terraTool) { terraTool.update(dt); }
  else {
    if (gunlukBekle > 0) gunlukBekle = hud.gunlukAcik ? gunlukBekle - dt : 0;
    if (gunlukBekle <= 0 && !anmaSurer()) acc += dt * speed;
  }
  world.hiz = speed; // Not 82: komşu olayları gerçek saniyeyle
  anmaKare(dt, Math.min(1, gecen));
  const akis = anmaSurer() ? 0 : speed; // saygı duruşunda şehir görüntüde de durur
  world.mesgul = ogretiyor() || ders.aktif || world.kalkis || !!surus; // düğün konvoyu ilk adımları ve dersi bölmesin
  if (world.yonetim) world.yonetim.mesgul = world.mesgul || baslangic.isOpen || menu.isOpen;
  for (let n = 0; !cekim && acc >= TICK && n < 40; n++) {
    world.step();
    acc -= TICK;
    if (anmaBasla()) { acc = 0; break; }
  }
  if (acc > TICK * 2) acc = 0; // yavaş cihazda hızlı modda geride kalırsa yetişmeye çalışma

  // Günün saati: ışıklar her karede (ucuz), arka plan ve saat yarım saniyede bir.
  // Hava (Not 50): ?hava=yagmur|kar|bulutlu|gokkusagi ekran görüntüsü denemeleri için
  const hv = gokHava();
  const day = withWeather(daylight(gorunenSaat()), hv);
  stage.applyDaylight(day);
  buildingView.night.value = day.night;

  input.update(dt);
  takipKare(dt, time);
  surusKare(dt, time);
  erisimKare(time);
  koyGosterKare(time);
  darGosterKare(time);
  istekKare(performance.now() / 1000);
  oylamaKare(performance.now() / 1000);
  boruKare(performance.now() / 1000);
  binaKare();
  muhtarKare();
  ucanlarKare();
  rig.update(dt);
  // Hafif deprem: kamera kısa süre titrer (sonra kendiliğinden yerine oturur).
  if (world.events.shake > 0) {
    rig.apply(); // temel konum (titreme birikmesin)
    shaking = true;
    const a = Math.min(1, world.events.shake) * 0.12 * rig.viewH / 20;
    rig.camera.position.x += Math.sin(time * 47) * a;
    rig.camera.position.z += Math.cos(time * 39) * a;
  } else if (shaking) { shaking = false; rig.apply(); }
  // Çağ atladı (Not 2, 40): görünümler yeni çağla yeniden kurulur (araçlar, yollar, lambalar hemen; binalar yavaş yavaş)
  if (world.version.cag !== seenCag) { const ilk = seenCag < 0; seenCag = world.version.cag; if (!ilk) { ciftOnce(); showWorld(world, true); if (world.zincirZor) sound.play('sevinc'); } }
  // Görüş alanı eleme (performans 2. adım): ekran dışındaki araç, yaya, ağaç ve bina çizilmez
  pencereDurum(gecen); pencereCiz(dt, time);
  gorusAyarla(rig.target.x, rig.target.z, rig.groundRadius());
  hud.setCagHazir(!world.zincirZor && world.cagHazir(false) ? sonrakiCag(world.cag) : null);
  terrainView.update(time, gfx.level >= 1 ? 1 : 0, (1 - day.night) * (1 - hv.bulut), hv.bulut * (1 - day.night * 0.7), hv.firtina ?? 0);
  // Not 54: kar örtüsü ve sonbahar; kapsam görünümünde binanın rengi bilgi taşır, yalnızca çatının karı çekilir
  { const mv = mevsimGorunum(world.ay, world.hour); mevsimUni.uGuz.value = mv.guz; const kapsam = buildingView.kapsamAcik; mevsimUni.uBinaKar.value = kapsam ? 0 : mv.kar; mevsimUni.uKar.value = kapsam && !KAPSAM_KAR.acik ? 0 : mv.kar; }
  {
    const saat = world.day * 24 + world.hour, gecen = saat - islakSaat;
    islakUni.uIslak.value = islakSaat < 0 || gecen < 0 || gecen > 6 ? hv.yagmur : havaAyar === 'kapali' ? 0 : islaklikAdim(islakUni.uIslak.value, hv.yagmur, gecen);
    islakSaat = saat; islakUni.uGok.value.copy(day.skyTop); islakUni.uIslakT.value = time;
    // Sis yolların ortalama yüksekliğinin biraz üstünde: sokak buğulu, çatılar açık
    if (sisYol !== world.version.roads + world.version.terrain * 1e6) {
      sisYol = world.version.roads + world.version.terrain * 1e6;
      let t = 0, n = 0;
      for (let k = 0; k < world.roads.length; k++) if (world.roads[k]) { t += cornerHeight(world.terrain, k % world.size, Math.floor(k / world.size)); n++; }
      sisY = (n ? t / n : world.terrain.waterLevel) + 0.45;
    }
    // Yol, bölge ya da bina yerleştirirken zemin açık görünsün
    sisGuc += ((tools.tool === 'gez' && !buildingView.kapsamAcik ? hv.sis : 0) - sisGuc) * Math.min(1, dt * 2.5);
    weatherView.sis(sisGuc, time, rig.target, rig.groundRadius(), sisY, world.size, day.night);
  }
  weatherView.update(hv, time, rig.target, rig.groundRadius() * 1.1, rig.viewH, rig.yaw, rig.pitch, gfx.level >= 1 ? 1 : 0, 1 - day.night * 0.55, gfx.level >= 2 ? 1 : 0.55);
  terrainView.syncTerrain(world.version.terrain);
  // Yumuşak arazi (Not 52): grafik düzeyi ya da şehir öğeleri değişince kilitli kareler yeniden hesaplanır
  {
    const v = world.version, key = `${v.roads}.${v.zones}.${v.buildings}.${v.rails}.${v.decor}.${v.paths}.${v.terrain}.${gfx.level}`;
    if (key !== smoothKey) { smoothKey = key; terrainView.syncDetail(smoothSteps(gfx.level, world.size), lockMask(world)); }
  }
  barajView.update(dt);
  terrainView.setAkis(barajView.dere.size ? barajView.akis : 1, barajView.dere);
  terrainView.syncTrees(world.version.trees);
  agacUzak = lodUzak(rig.viewH, agacUzak, gfx.level === 0);
  terrainView.setTreeView(agacUzak);
  junctionView.update();
  binaUzak = lodUzak(rig.viewH, binaUzak, false, gfx.level === 0 ? LOD.binaDusuk : LOD.bina);
  decorView.setUzak(binaUzak);
  decorView.update(day.night, rig.viewH, gorunenSaat(), time, hv.yagmur);
  animalView.update(dt * (akis ? 1 : 0), time, day.night, rig.viewH);
  gocView.update(world.hour + (acc * TICKS_PER_SECOND) / TICKS_PER_HOUR, time, rig.viewH);
  uyduView.update(world.hour + (acc * TICKS_PER_SECOND) / TICKS_PER_HOUR, time, rig.viewH, !!cekim || hv.yagmur > 0.05 || hv.kar > 0.05);
  if (!cekim) kalkisKare(anmaSurer() ? 0 : dt);
  bikeView.update(dt * (akis ? 1 : 0), rig.viewH);
  cityView.update();
  cityView.geceBoya(day.night, tools.tool !== 'gez');
  // Bina gizleme dairesi ekranın ortasını izler; yakınlaştıkça küçülür.
  const gizle = xray || (!!surus && !surusSerbest);
  buildingView.cut.on.value = gizle && !cekim ? 1 : 0;
  buildingView.cut.center.value.set(rig.target.x, rig.target.z);
  buildingView.cut.radius.value = Math.min(80, Math.max(4, rig.viewH * 0.3));
  buildingView.setUzak(binaUzak);
  buildingView.update(time);
  sahneView.update(Math.min(acc, TICK), rig.viewH);
  carView.update(acc / TICK, TICK, dt * akis, rig.viewH);
  railView.update(acc / TICK);
  cableView.update(dt * akis);
  vapurView.update((world.tick + acc / TICK) * TICK, day.night);
  gemiView.update(dt * akis);
  ucakView.update(dt * akis);
  tarimView.update(dt * akis, binaUzak);
  inekView.update(dt * akis, binaUzak);
  garajView.update(binaUzak);
  kuleSaatiView.update(binaUzak);
  parkView.update(dt * akis, binaUzak, hv.yagmur < 0.05 && hv.kar < 0.05);
  acilirView.update();
  olayView.update(time, world.merkez?.cagrilar ?? (world.yonetim?.cagri ? [...world.events.sahne.list, world.yonetim.cagri] : world.events.sahne.list));
  suView.goster = firtinaKart.acik;
  suView.setGoster = tools.tool === 'sus' && tools.decor === 'kiyiSeti';
  suView.update(time, dt);
  mevsimIzView.update(time, rig.viewH, !buildingView.kapsamAcik);
  kediIzView.update(time, dt * akis);
  planKare();
  yildizKare(time);
  asmaIsikView.update(day.night, time);
  macIsikView.update(gfx.level, !buildingView.kapsamAcik && !buildingView.cut.on.value);
  meydanView.update(rig.viewH);
  bandoView.update(akis ? dt : 0, rig.viewH, sound.bandoVurus);
  kiralikView.update(rig.viewH, !buildingView.kapsamAcik && !buildingView.cut.on.value);
  satildiView.update(rig.viewH, !buildingView.kapsamAcik);
  arsaYapiView.update();
  yeniView.update(rig.viewH, !buildingView.kapsamAcik && !buildingView.cut.on.value);
  mahyaView.update(rig.yaw, !buildingView.kapsamAcik && !buildingView.cut.on.value);
  if (world.koyKutlama && world.takvimOlay?.id !== 'anma') { // 10 Kasım'da kutlama ertesi güne kalır
    const [ki, kj] = world.koyKutlama;
    world.koyKutlama = null;
    // Yılbaşı fişeği yüksekte patlar; köyünki muhtarlığın hemen üstünde olsun
    takvimView.kutla(new THREE.Vector3(ki + 1, deckHeightAt(world.terrain, ki + 1, kj + 1) - 2.2, kj + 1), KOY.kutlamaSure);
  }
  if (world.takimKutlama) {
    const { i, j, kupa } = world.takimKutlama;
    world.takimKutlama = null;
    // Ekranda olmayan galibiyetin alkışı da duyulmaz; yılbaşı fişeği varken karışmaz. Kupa her zaman kutlanır.
    if (!world.takvimOlay && (kupa || gorunur(i + 0.5, j + 0.5, 1))) takvimView.kutla(new THREE.Vector3(i + 1, deckHeightAt(world.terrain, i + 1, j + 1) - 2.2, j + 1), TAKIM_NESE.kutlamaSn);
  }
  // Yaşayan şehir A: takvim süsleri ve havai fişek; fişek başlarken bir kez alkış ve sevinç
  {
    // Dik izdüşümde nokta boyu pikseldir: dünya birimini piksele çevir
    const c = rig.camera, px = stage.renderer.domElement.height / ((c.top - c.bottom) / c.zoom);
    takvimView.update(time, rig.target, rig.groundRadius(), px);
  }
  if (takvimView.fisekVar !== fisekSesi) { fisekSesi = takvimView.fisekVar; if (fisekSesi) { sound.play('alkis'); setTimeout(() => sound.play('sevinc'), 700); } }
  // Not 59: boş bölge simgeleri saatte bir, bölge ya da talep yönü değişince de tazelenir
  const d = world.demand, talepYon = (d.r > 0 ? 1 : 0) + (d.c > 0 ? 2 : 0) + (d.i > 0 ? 4 : 0);
  const needKey = world.version.needs + world.events.version * 7919 + (world.version.roads + world.version.paths + world.version.buildings) * 104729
    + (world.suEkibi ? 86028121 : 0) + (world.version.zones * 31 + talepYon) * 15485863 + Math.floor(world.tick / TICKS_PER_HOUR) * 32452843;
  if (needKey !== seenNeeds) {
    seenNeeds = needKey;
    // Ekranda örnek: her 4×4 alanda tek simge, o alandaki en yaygın eksik (yüzlerce simge çocuğu boğmasın).
    const cells = new Map<number, { counts: Map<string, number>; b: Building }>();
    for (const [key, need] of world.blocked) {
      const b = world.buildings.get(key);
      if (!b) continue;
      const cell = Math.floor(b.i / 4) * 1000 + Math.floor(b.j / 4);
      let c = cells.get(cell);
      if (!c) cells.set(cell, (c = { counts: new Map(), b }));
      c.counts.set(need, (c.counts.get(need) ?? 0) + 1);
    }
    const spots = [];
    const ustu = (b: Building, pay = 0.42) => buildingView.tepe(b) + pay; // SORULAR 214: çatının üstü
    // Olaylar önce: her biri ayrı simge, biraz daha yukarıda.
    const evKeys = new Set<number>();
    eventSpots = [];
    ihtiyacSpots = [];
    for (const ev of world.events.list) {
      const b = world.buildings.get(ev.key);
      if (!b || gm()) continue; // Görev Merkezi kendi büyük simgesini çizer
      evKeys.add(Math.floor(b.i / 4) * 1000 + Math.floor(b.j / 4));
      const n = b.w ?? 1, m = b.d ?? n;
      const sp = { x: b.i + n / 2, y: ustu(b, 0.55), z: b.j + m / 2, icon: olayTanimi(ev).ikon };
      const yolda = ev.yol ?? (world.suEkibi ? ev.boru : undefined); // su dersi bitince ekip kaçağın yerini haritada gösterir
      if (yolda !== undefined) { sp.x = yolda % world.size + 0.5; sp.z = Math.floor(yolda / world.size) + 0.5; sp.y = cornerHeight(world.terrain, Math.floor(sp.x), Math.floor(sp.z)) + 0.8; } // simge yolun üstünde
      const benim = ev.yonet && ev.durum === 'bekliyor'; // çocuğu bekleyen çağrı uzaktan da seçilsin
      if (benim) sp.y += 0.35;
      spots.push(benim ? { ...sp, size: 1.9 } : sp);
      eventSpots.push({ ...sp, i: b.i, j: b.j });
      // Not 28: altında küçük işaret: ekip yolda (araç) ya da gereken bina (yoksa)
      spots.push({ x: sp.x, y: sp.y + (benim ? 1.15 : 0.62), z: sp.z, icon: world.events.status(ev), size: benim ? 1.2 : 0.62 });
    }
    for (const [cell, { counts, b }] of cells) {
      if (evKeys.has(cell) || gm()) continue; // olay simgesi bu alanda zaten var
      const need = [...counts].sort((x, y) => y[1] - x[1])[0][0] as Ihtiyac;
      const sp = { x: b.i + 0.5, y: ustu(b), z: b.j + 0.5 };
      spots.push({ ...sp, icon: IHTIYAC_BILGI[need].ikon });
      ihtiyacSpots.push({ ...sp, i: b.i, j: b.j });
    }
    // Not 37: kargo deposu varsa paket bekleyen binalarda küçük 🚚 (hücrede başka simge yoksa; Sim'de engelliler zaten yukarıda)
    if (world.kargo.depolar.size) {
      const kargoHucre = new Set<number>();
      for (const key of world.paketBekleyen) {
        const b = world.buildings.get(key);
        if (!b) continue;
        const cell = Math.floor(b.i / 4) * 1000 + Math.floor(b.j / 4);
        if (cells.has(cell) || evKeys.has(cell) || kargoHucre.has(cell)) continue;
        kargoHucre.add(cell);
        cells.set(cell, { counts: new Map(), b }); // boş bölge simgesi bu hücreye çıkmasın
        const sp = { x: b.i + 0.5, y: ustu(b, 0.38), z: b.j + 0.5 };
        spots.push({ ...sp, icon: IHTIYAC_BILGI.paket.ikon, size: 0.85 });
        ihtiyacSpots.push({ ...sp, i: b.i, j: b.j });
      }
    }
    // Yola bağlanmamış hizmet binası: çalışmıyor, üstünde 🛣️ (Not 10).
    for (const b of world.buildings.values()) {
      if (!b.service || world.serviceConnected(b)) continue;
      const n = b.w ?? 1, m = b.d ?? n;
      const sp = { x: b.i + n / 2, y: ustu(b, 0.55), z: b.j + m / 2 };
      spots.push({ ...sp, icon: '🛣️', size: 1.3 });
      ihtiyacSpots.push({ ...sp, i: b.i, j: b.j });
    }
    for (const k of world.gulAriza.keys()) { const b = world.buildings.get(k); if (b) spots.push({ x: b.i + 0.5, y: ustu(b, 0.6), z: b.j + 0.5, icon: FIRTINA_KART.gul.ikon, size: 1.3, ilerle: () => world.gulOnarim(k) ?? 1 }); } // SORULAR 295
    // Not 59: uzun süredir boş kalan bölge karesinde soluk (küçük) neden simgesi; hücrede başka simge yoksa
    const dolu = new Set([...cells.keys(), ...evKeys]);
    for (const b of bosSimgeler(world)) {
      if (dolu.has(Math.floor(b.i / 4) * 1000 + Math.floor(b.j / 4))) continue;
      const sp = { x: b.i + 0.5, y: cornerHeight(world.terrain, b.i, b.j) + 0.6, z: b.j + 0.5 };
      spots.push({ ...sp, icon: BOS_IKON[b.neden], size: 0.85, soluk: true });
      ihtiyacSpots.push({ ...sp, i: b.i, j: b.j });
    }
    const isaretli = marker && world.buildingAt(marker.i, marker.j);
    if (marker) spots.push({ x: marker.i + 0.5, y: Math.max(cornerHeight(world.terrain, marker.i, marker.j) + 1.6, isaretli ? ustu(isaretli, 0.6) : -Infinity), z: marker.j + 0.5, icon: '📍', size: 2 });
    iconView.set(spots);
  }
  iconView.group.visible = !surus; // SORULAR 222: ihtiyaç balonları gezilecek yerlerle karışmasın
  iconView.update(rig.camera, time, rig.viewH / 22);
  if (marker && time > marker.until) { marker = null; seenNeeds = -1; }
  soundEvents(); yasananBak(now / 1000);
  ogretici.update(dt, ogrDurum());
  menuTanit.update(hud.acikMenu);
  tur.update(dt);
  ders.update(dt, dersDurum());
  const sirenler = akis ? sirenleri(world) : [];
  // Ekrandaki yolların tıkalı payı (yarım saniyede bir; korna sesi için)
  jamClock += dt;
  if (jamClock > 0.5) {
    jamClock = 0;
    const r = Math.max(3, rig.viewH * 0.35), N = world.size, load = world.traffic.load;
    let roads = 0, stuck = 0;
    for (let j = Math.max(0, Math.floor(rig.target.z - r)); j < Math.min(N, rig.target.z + r); j++)
      for (let i = Math.max(0, Math.floor(rig.target.x - r)); i < Math.min(N, rig.target.x + r); i++) {
        const k = j * N + i;
        if (!world.roads[k]) continue;
        roads++;
        if (load[k] > 0.75) stuck++;
      }
    jamHere = roads ? Math.min(1, (stuck / roads) * 3) : 0;
    // Ortam sesi (Not 67): görülen alanda su, yeşil, ray, vapur
    ortamHere = ortamOlc(world, rig.target.x, rig.target.z, Math.max(4, rig.viewH * 0.45), 1 - yakinlikOf());
  }
  const bandoM = akis && bandoCalar(world.hour) ? bandoMeydani(world) : null; // SORULAR 252
  const bandoPayi = bandoM ? bandoGucu(Math.hypot(rig.target.x - bandoM.orta[0], rig.target.z - bandoM.orta[1]), yakinlikOf()) : 0;
  { const dur = anmaSurer(); // saygı duruşunda yalnızca tören sireni duyulur
    sound.update({ bando: bandoPayi, konusma: speech.okuyor, yagmur: hv.yagmur, firtina: hv.firtina, hour: gorunenSaat(), ay: world.ay, cars: dur ? 0 : world.traffic.cars.length, sirenler: dur ? [] : sirenler, sikisiklik: dur ? 0 : jamHere, yakinlik: yakinlikOf(), ortam: dur ? undefined : akis ? ortamHere : { ...ortamHere, takirti: 0 }, anma: anmaGunu() }); }
  if (world.merkez) world.events.news.length = 0;
  // Konser biterken meydan yakındaysa alkış
  if (bandoOnce > 0.15 && !bandoPayi && akis && bandoMeydani(world)) sound.play('alkis');
  bandoOnce = bandoPayi;
  if (gm()) merkezKare();
  if (world.events.news.length && !world.kalkis && !anmaSurer() && !yonetAcik) { const l = world.events.news.splice(0), n = l.find((x) => x.eylem) ?? l.pop()!; /* bir kez gelen öneri başka habere yenilmesin */ dugunHaber = n.text === DUGUN_METIN.haber ? [n.i, n.j] : null; hud.say(n.text, n.i, n.j, n.kim ? 'komsu' : 'olay', n.kim, n.soz, n.eylem); }

  // Fare altındaki kare
  let tileInfo = '';
  const tile = input.hover ? pickTile(input.hover) : null;
  terrainView.setHover(tile);
  tools.hoverAt(tile);
  highlight.tick(time);
  bulKare(performance.now() / 1000);
  nedenView.update(time);
  if (tile) {
    const t = world.terrain;
    const k = world.idx(tile.i, tile.j);
    tileInfo = `kare ${tile.i},${tile.j}  ${T.kare[tileAt(t, tile.i, tile.j)]}  eğim ${tileSlope(t, tile.i, tile.j).toFixed(2)}  ${isBuildable(t, tile.i, tile.j) ? 'kurulabilir' : '—'}`
      + `\nyükseklik ${cornerHeight(t, tile.i, tile.j).toFixed(2)}  su ${t.waterLevel.toFixed(2)}  boya ${t.paint?.[k] ?? 0}  zemin ${world.ground[k]}  bölge ${world.zones[k]}  kalite ${autoQuality.level}  (K: kaydı indir)`;
  }

  // Gölge haritası yalnızca şehir değişince ya da bina büyürken yenilenir: tablette en büyük tasarruf.
  const v = world.version;
  // Gölge kamerası görülen bölgeye odaklanır (uzaktaki yüksek binaların gölgesi için pay bırakılır)
  const focusKey = stage.sun.castShadow ? stage.focusShadow(rig.target.x, rig.target.z, rig.groundRadius() * 1.3 + 4) : '';
  const shadowKey = `${focusKey}|${arsaYapiView.surum}|${v.rails}.${v.roads}.${v.buildings}.${v.trees}.${v.terrain}.${v.junctions}.${v.decor}.${binaUzak ? 1 : 0}.${decorView.group.visible ? 1 : 0}${decorView.yakin ? 'y' : ''}.${autoQuality.level}` +
    (gizle ? `.x${Math.round(rig.target.x * 2)}.${Math.round(rig.target.z * 2)}.${Math.round(rig.viewH)}` : '');
  if (shadowKey !== lastShadowKey || buildingView.animating) { stage.renderer.shadowMap.needsUpdate = true; lastShadowKey = shadowKey; }
  // Yüksek grafikte son işlem (AO, parıltı, renk tonu); binalar gizlenirken AO kapalı
  // Sayaçlar kare başında elle sıfırlanır: son işlem birkaç geçiş çizer, kendiliğinden sıfırlansa yalnızca son geçiş görünürdü
  stage.renderer.info.autoReset = false;
  stage.renderer.info.reset();
  const t0 = performance.now();
  const simgeler = iconView.group.visible;
  if (fotoIste || cekim) iconView.group.visible = false;
  const ortuler = cekim ? [oylamaView.group, planView.group, arsaView.group, nedenView.group, boruView.group, kediIzView.group].filter((g) => g.visible) : [];
  for (const g of ortuler) g.visible = false;
  if (!cekim) duzeyGecis?.adim(performance.now());
  if (!duzeyGecis?.surer) autoQuality.frame(dt); // çizimden önce: düzey değişince tuval silinir, sonra değişse ekran bir kare boş kalır
  if (gfx.level >= 2) post.render(!buildingView.cut.on.value, day.night); else stage.renderer.render(stage.scene, rig.camera);
  duzeyGecis ??= new DuzeyGecis(stage.renderer, stage.scene, rig.camera, stage.sun, () => post.isinma());
  sonCizim = performance.now() - t0;
  cizimMs += (sonCizim - cizimMs) * 0.1;

  for (const g of ortuler) g.visible = true;
  if (cekim) { iconView.group.visible = simgeler; cekim.f = fotoAl(day); return; }
  if (fotoIste) {
    fotoIste = false; iconView.group.visible = simgeler;
    const f = fotoAl(day);
    if (f) fotoKart.geldi(f);
  }

  // Kayıt: çizimin hemen ardından (çizim tamponu henüz temizlenmeden) küçük resim alınır.
  autosaveTime += dt;
  if (autosaveTime > AUTOSAVE_SECONDS) { autosaveTime = 0; pendingSave ??= 'oto'; }
  if (pendingSave) {
    const slot = pendingSave;
    pendingSave = null;
    const ok = saveTo(slot, true);
    if (slot !== 'oto') { if (ok) menu.toast(T.menu.kaydedildi); else nedenKarti(); menu.refresh(); }
  }

  statsTime += dt;
  if (statsTime > 0.5) {
    statsTime = 0;
    sonYil = world.year; ciftBak = true;
    hud.setClock(world.hour, world.day, weatherIcon(hv, world.hour), world.year, world.ay, onemliGun(world.ay, world.year));
    if (anmaSurer()) hud.anmaSaat();
    document.body.style.background = `radial-gradient(ellipse at 50% 35%, #${day.skyTop.getHexString()} 0%, #${day.skyBottom.getHexString()} 100%)`;
    hud.gelis = world.gelisBilgi();
    kasabaDurakBak(now / 1000);
    dosyaOgret(now / 1000);
    hud.setStats(world.population, world.demand, world.traffic.score, world.traffic.cars.length, waitingNeeds());
    hud.setRefah(world.refah);
    hud.setKarne(world.karneVar);
    bulGuncelle();
    yerGuncelle();
    // 🍞 göstergesi (Not 8): nüfus GIDA.gosterNufus'a ulaşınca ya da zincirden bir bina kurulunca
    const g = world.gida, foodOn = world.population >= GIDA.gosterNufus || g.bugday > 0 || g.ekmek > 0;
    // 🪨 📦 göstergeleri (Not 8): yalnızca Sim yardımında, fabrika ya da ocak varsa
    const h = world.ham, hamOn = world.zincirZor && (h.fabrika > 0 || h.hammadde > 0);
    hud.setSupply({
      ...world.supply,
      ...(foodOn ? { ekmek: { uretim: g.ekmek, tuketim: g.ihtiyac } } : {}),
      ...(hamOn ? { hammadde: { uretim: h.hammadde, tuketim: h.fabrika }, mal: { uretim: h.mal, tuketim: h.dukkan } } : {}),
    });
    hud.kaynakYenile();
    const saatKalan = (t: number) => Math.max(0, Math.ceil((t - world.tick) / TICKS_PER_HOUR));
    hud.setSu({ ...world.supply.su, kurak: world.kurak, kampanyaSaat: world.kampanya ? saatKalan(world.kampanyaBitis) : 0, bekleSaat: world.kampanya ? 0 : saatKalan(world.kampanyaSonra), ...(world.birikintiVar ? { baraj: Math.round(world.baraj * 100) / 100, depo: world.depoSayisi.depo + world.depoSayisi.baraj, orman: Math.round(world.ormanPayi * 100) / 100, ormanVar: world.ormanPayi >= SU.orman.esik } : {}), sizinti: world.sizintiSayisi, cokKullanim: !world.suUsta && SU.baraj.kullanim.acik && world.suKullanim > 1, ekip: world.suEkibi,
      ...(world.suUstaMi && world.suGecis !== null ? { usta: { basladi: world.suUsta, kalanAy: Math.ceil(saatKalan(world.suGecis) / 24), kuyuDolu: world.serviceCount('sukulesi') > SU_YONETIM.kuyu, dereAz: world.serviceCount('aritma') > 0 && dereOrani(world.ay, world.kurak) < 0.7, oner: world.suOner(), ...(SU_YONETIM.tahmin.acik && hud.suAcik ? { kart: suKartiAl() } : {}) } } : {}) });
    const rozetToplam = world.rozetToplam;
    if (rozetToplam !== seenRozet) { if (rozetToplam > seenRozet && seenRozet >= 0) sound.play('sevinc'); seenRozet = rozetToplam; }
    hud.setRozetler([...world.rozetler], Object.fromEntries(world.rozetKat));
    hud.setKomsular(komsuKartlari(world.komsular, (id) => world.komsuYeri(id)));
    hud.setGunlukYeni(!!world.gunluk?.gecen && world.gunluk.gun !== gunlukGorulen);
    const oy = world.oylama;
    hud.setOylama(oy ? {
      secenek: oy.secenek.map((id) => ({ ikon: hizmetIkon(id, world.cag), ad: hizmetAd(id, world.cag) })),
      oy: gorunenOy(oy, world.tick), cocuk: oy.cocuk, kazanan: oy.kazanan,
      saat: saatKalan(oy.bit), gun: Math.max(0, Math.ceil(((oy.sonTik ?? 0) - world.tick) / (24 * TICKS_PER_HOUR))),
      ...(oy.mahalle ? { mahalle: { ad: oy.mahalle.ad, ev: oy.mahalle.ev } } : {}),
    } : null);
    const gorevGor = world.missions.view(world);
    // SORULAR 274: su görevinin 👉 düğmesi, o an işe yarayan yapıya gider
    if (gorevGor && world.suUsta && (gorevGor.gorev.id === 'suHerkese' || gorevGor.gorev.id === 'sorun-su')) gorevGor.gorev = { ...gorevGor.gorev, eylem: { arac: 'hizmet', hizmet: world.suOner() } };
    sonGorev = gorevGor?.gorev.id ?? '';
    hud.setMission(gorevGor, world.mode === 'simulasyon');
    hud.setOlaylar(world.events.bekleyenler().length);
    if (world.mode === 'simulasyon') hud.setMoney(world.money, world.tax, world.budgetPerDay());
    hud.setRaporYeni(world.mode === 'simulasyon' && !!world.butce.yeni);
    if (world.rekor !== seenRekor) { seenRekor = world.rekor; hud.refreshLocks(); }
    cityView.updateTraffic();
    if (advisor.isOpen) updateAdvisor();
    if (durakKart.acik) durakCiz();
    if (otobusKart.acik) otobusCiz();
    world.havaKapali = havaAyar === 'kapali';
    firtinaTazele(); arsaTazele();
    const t = world.traffic;
    jamTime = t.cars.length >= 20 && t.score < 0.45 ? jamTime + 0.5 : 0;
    if (jamTime > 20 && world.tick - jamWarnTick > TICKS_PER_SECOND * 45 && !advisor.isOpen) { jamWarnTick = world.tick; hud.say(DANISMAN.sikisti); }
  }

  fpsFrames++; fpsTime += dt;
  if (fpsTime >= 0.5) { fps = fpsFrames / fpsTime; fpsFrames = 0; fpsTime = 0; }
  if (debug) {
    const info = stage.renderer.info.render;
    const gec = gfx.level >= 2 ? `  son işlem açık (AO x${AO_AYAR.olcek}${AO_AYAR.anaDerinlik ? ' ana' : ''})` : '';
    hud.setDebug(`${speech.kaynak ? `${speech.kaynak}\n` : ''}FPS ${fps.toFixed(0)}  kalite ${autoQuality.level}  çizim ${info.calls}  üçgen ${(info.triangles / 1000).toFixed(1)}k  gönderim ${cizimMs.toFixed(1)} ms${gec}${world.merkez ? `  pencere: ${pencereOlcum.durum} (ölçülen ${pencereOlcum.fps.toFixed(0)} FPS) ${pencereOzet} ${pencereMs.toFixed(1)} ms` : ''}  gölge ${stage.renderer.shadowMap.enabled ? 'açık' : 'kapalı'}  hava ${world.hava?.tur ?? '-'}\ntik ${world.tick}  bina ${world.buildings.size}  araç ${world.traffic.cars.length}  yaya ${world.traffic.walkers.length}  gecikme x${world.traffic.delayRatio.toFixed(2)}  iş ${world.jobs}\n${tileInfo}`);
  } else hud.setDebug(null);
  if (ciftBak) { ciftBak = false; ciftSonra(); }
}
/** Cihaz ölçümü (?olcum, SORULAR 324): deneme şehrinde; kayda ve ayarlara yazmaz. Oyuna yük olmasın diye ayrı dosyadan gelir. */
let olcum: import('./ui/olcum').Olcum | null = null;
if (params.has('olcum')) void import('./ui/olcum').then(({ Olcum }) => {
  let n = 0, mx = 0, mz = 0;
  for (const b of world.buildings.values()) { n++; mx += b.i; mz += b.j; }
  mx /= n || 1; mz /= n || 1;
  golge = true;
  olcum = new Olcum(hudRoot, {
    duzey: (l) => setGrafik(l === 2 ? 'yuksek' : l === 1 ? 'orta' : 'dusuk'),
    sahne: (s) => {
      const tik = (GUN.saniye / 24) * TICKS_PER_SECOND, gun = Math.floor(world.tick / (tik * 24)) * tik * 24;
      world.tick = Math.round(gun + ((s.saat - GUN.baslangicSaat + 24) % 24) * tik);
      olcumHava = havaYap(s.hava); setSpeed(1); hud.goGez();
    },
    kamera: (s, aci) => {
      if (s.h === 'tum') { rig.setMapSize(world.size); return; }
      rig.target.set(mx + Math.cos(aci) * OLCUM.daire, cornerHeight(world.terrain, Math.round(mx), Math.round(mz)), mz + Math.sin(aci) * OLCUM.daire);
      rig.viewH = rig.viewHTarget = s.h; rig.apply();
    },
    hazir: () => !duzeyGecis?.surer,
    iz: () => ({ cizim: sonCizim, program: stage.renderer.info.programs?.length ?? 0, model: stage.renderer.info.memory.geometries, doku: stage.renderer.info.memory.textures, ...world.version }),
    cizim: () => ({ calls: stage.renderer.info.render.calls, triangles: stage.renderer.info.render.triangles }),
    cihaz: () => {
      const gl = stage.renderer.getContext(), ek = gl.getExtension('WEBGL_debug_renderer_info');
      return `${navigator.userAgent}\n${ek ? gl.getParameter(ek.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)} · ekran ${innerWidth}×${innerHeight} ×${devicePixelRatio} · çizilen ${stage.renderer.domElement.width}×${stage.renderer.domElement.height} · nüfus ${world.population}`;
    },
    don: () => adresle(''),
  });
});
stage.renderer.setAnimationLoop(koruma.sar((now) => {
  olcum?.once(now);
  const t = performance.now();
  kare(now);
  olcum?.sonra(performance.now() - t);
}));

// Geliştirme ve otomatik test için: konsoldan erişim.
(window as unknown as Record<string, unknown>).oyun = {
  get icons() { return iconView; },
  get foto() { return { kart: fotoKart, album: fotoAlbum }; },
  get world() { return world; },
  get hud() { return hud; },
  get animals() { return animalView; },
  get goc() { return gocView; },
  get firlatma() { return firlatmaView; },
  get uydu() { return uyduView; },
  get vapur() { return vapurView; },
  get speech() { return speech; },
  get gemiView() { return gemiView; },
  get ucakView() { return ucakView; },
  get tarimView() { return tarimView; },
  get inekView() { return inekView; },
  get garajView() { return garajView; },
  get kuleSaatiView() { return kuleSaatiView; },
  get parkView() { return parkView; },
  get olayView() { return olayView; },
  get suView() { return suView; },
  get sahne() { return { view: sahneView, ac: kameraAc, kapat: kameraKapat, get acik() { return !!kamera; } }; },
  get pencere() { return { olcum: pencereOlcum, zorla: (v: boolean) => { pencereZorla = v; }, ms: pencereMs, ozet: pencereOzet, say: pencereSay }; },
  get mevsimIz() { return mevsimIzView; },
  get kediIz() { return kediIzView; },
  get acilirView() { return acilirView; },
  get macIsikView() { return macIsikView; },
  get mahyaView() { return mahyaView; },
  get kiralikView() { return kiralikView; },
  get yeniView() { return yeniView; },
  get meydanView() { return meydanView; },
  get bandoView() { return bandoView; },
  get asmaIsikView() { return asmaIsikView; },
  get planView() { return planView; },
  get arsaView() { return arsaView; },
  get arsaYapiView() { return arsaYapiView; },
  get boruView() { return boruView; },
  get takvimView() { return takvimView; },
  /** Ortam sesi ölçümü (Not 67): kameranın baktığı yerde su, doğa, ray, vapur, rüzgâr. */
  get ortam() { return ortamHere; },
  get bikes() { return bikeView; },
  get surus() { return surus; },
  surusBasla: () => surusBasla(),
  /** Son işlem (Not 65 ölçümü): oyun.post.deneme.ao / .bloom. */
  get post() { return post; },
  get renderer() { return stage.renderer; },
  /** Otomatik kalite (test): seviyeyi elle ayarla. */
  get quality() { return autoQuality; },
  setQuality(l: number) { autoQuality.level = l; applyQuality(l); },
  /** Test: şehri kendi kaydından yeniden kur (görüntü sıfırlanır, veri aynı). */
  reloadWorld() { showWorld(World.fromSave(world.toSave())); },
  rig,
  scene: stage.scene,
  tools,
  sound,
  /** Dokunma (test): ekran noktasına Gez dokunuşu. */
  get takip() { return takip; },
  nedenView,
  tap(x: number, y: number) { input.onTap?.(new THREE.Vector2((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1)); },
  menu,
  /** Saati ayarla (deneme ve ekran görüntüsü için). */
  setHour(h: number) {
    const tph = (GUN.saniye / 24) * TICKS_PER_SECOND;
    const dayStart = Math.floor(world.tick / (tph * 24)) * tph * 24;
    world.tick = Math.round(dayStart + ((h - GUN.baslangicSaat + 24) % 24) * tph);
  },
  setSpeed,
  /** Not 97 denemesi: `oyun.ekranMola(sn)` sayacı ileri sarar. */
  ekranMola: (sn: number) => { for (let t = 0; t < sn; t += 1) ekranMola(1); },
  ders: { ac: (id?: AkademiId) => dersAc(id), kapat: () => ders.kapat() },
  save: (slot: SlotId) => saveTo(slot, true),
  load: loadFrom,
  /** Bir karenin ekrandaki konumu (piksel). */
  screenOf(i: number, j: number) {
    const v = new THREE.Vector3(i + 0.5, world.terrain.heights[j * (world.size + 1) + i], j + 0.5).project(rig.camera);
    return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight };
  },
};

// Açılış ekranı (index.html): şehrin ilk karesi çizilince kaybolur; bekletme yok.
requestAnimationFrame(() => requestAnimationFrame(() => {
  const a = document.getElementById('acilis');
  a?.classList.add('gitti');
  setTimeout(() => a?.remove(), 400);
}));
