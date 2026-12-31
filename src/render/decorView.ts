import { PARK_MODEL, cesme as cesmeYakin, oyun as oyunYakin } from './parkModel';
import { LAMBA, haritaAcik, lambaGece, kesintiMalzeme, kesintiYaz, kesintiler, lambaMalzeme, lambaYaz, yananlar, yumusakIz } from './lambaIsik';
import { AGAC_ES, AGAC_TUR, bitki, bitkiYakin, CICEK_ES, CICEK_TUR, type BitkiModel } from './bitki';
import { agacMevsim } from './mevsimBoya';
import * as THREE from 'three';
import { plajSaati } from '../data/hizmetler';
import type { Highlight } from './highlight';
import { deckHeightAt, heightAt, Tile, tileAt } from '../sim/terrain';
import type { World } from '../sim/world';
import { hash2 } from '../sim/rng';
import { AGAC_RENK, CICEK_RENK, BALIK_EKMEK, CAY_BAHCESI, KESTANE, SIMIT, SUS_SIRASI, cizgiSus, type SusId } from '../data/suslar';
import { GeoBuilder, SurfaceQuads } from './geo';
import { MAC } from '../data/araclar';
import { yolLambalari } from '../sim/yolIsik';
import { YAYA_UST } from '../data/yayaUst';
import { OTOYOL } from '../data/yollar';
import { asmaKareleri } from './kopru';
import { MeydanVeri, meydanDoku, meydanKenar, meydanUni, plajKenar, TAS_KOD } from './meydanDoku';
import { gfx } from './quality';
import { Suzgec } from './gorus';
import { kediEvi, kediEviYeri, patikaKenari, SUS_YON, yolYonu } from './kediEvi';
import { KIYI_CIZIM, KORDON } from '../data/kordon';
import { toplanmaTabelasi } from './toplanma';
import { terasCiz, TERAS_NO, terasUst, terasYer } from './teras';
import { KIYI_NO, KORDON_NO } from '../sim/kordon';
import { kordonCiz, KordonSerit } from './kordonCizim';
import { DUMAN, dumanYeri, kestaneci, kestaneler, kestaneMusteri, kestaneTezgahi, koz, kozIsigi, MANGAL, misirlar } from './kestane';
import { balikFener, balikMusteri, balikTekne, balikUsta, TEKNE, yanas } from './balikEkmek';
import { tekneKiyilari } from '../sim/tekne';
import { surfaceY } from './smoothTerrain';
import { CAY_SEKI, cayAmpul, cayBahcesi, cayKisi, cayYaprak } from './cayBahcesi';
import { simitci, simitMusteri, simitTezgahi } from './simit';

/** Bir süs çeşidinin modeli (kare merkezine göre, +z öne bakar). */
type Model = BitkiModel | 'toplanma' | 'gise' | 'yayaUst' | 'yayaUstOto' | 'yayaUst2' | 'yayaUstOto2' | 'otobusDurak' | 'cicekSap' | 'cicekTac' | 'agacGovde' | 'agacTac' | 'parkZemin' | 'parkKat' | 'parkAraba' | 'caliOrta' | 'caliKol' | 'bank' | 'lambaDirek' | 'lambaBas' | 'isik' | 'cesme' | 'oyun'
  | 'kafe' | 'citDirek' | 'citKol' | 'duvarOrta' | 'duvarKol' | 'kiyiKenar' | 'rihtim' | 'baba' | 'semsiye0' | 'semsiye1' | 'semsiye2' | 'havlu' | 'yatan' | 'yuzen'
  | 'simitTezgah' | 'simitci' | 'simitMusteri' | 'kediEvi' | 'kiyiSeti'
  | 'kestaneTezgah' | 'kestaneler' | 'misirlar' | 'koz' | 'kozIsik' | 'kestaneci' | 'kestaneMusteri' | 'duman'
  | 'balikTekne' | 'balikFener' | 'balikUsta' | 'balikMusteri' | 'cayBahcesi' | 'cayYaprak' | 'cayAmpul' | 'cayKisi';

/** Çiçek ve süs ağacı: yakında türüne göre ayrıntılı, uzakta sade. */
const AYRINTI: ReadonlySet<Model> = new Set<Model>([...AGAC_TUR, ...CICEK_TUR].flatMap((x) => [`${x}G`, `${x}T`] as const));
const SADE: ReadonlySet<Model> = new Set<Model>(['cicekSap', 'cicekTac', 'agacGovde', 'agacTac']);
/** Mevsimle renk değiştiren modeller. */
const YAPRAK: ReadonlySet<Model> = new Set<Model>(['agacTac', 'caliOrta', 'caliKol', 'cayYaprak', ...AGAC_TUR.flatMap((x) => [`${x}G`, `${x}T`] as const)]);
/** SORULAR 266: ekran dışındaki süsler çizilmez. `acik: false`: eskisi gibi hepsi çizilir. */
export const SUS_ELEME = { acik: true };
/** Her karede yeri değişenler süzülmez (sırası sabit kalmalı, sayıları az). */
const OYNAR: ReadonlySet<Model> = new Set<Model>(['duman', 'yuzen', 'balikTekne', 'balikFener', 'balikUsta']);
const SEMSIYE = ['#ff6b5a', '#3fa9f5', '#ffd23f'];

/** Öbeklerin karedeki yerleri (dört çeyrek); hangisinin önce dolacağı kareye göre karışır. */
const SLOTS: [number, number][] = [[-0.22, -0.2], [0.21, 0.19], [0.2, -0.22], [-0.2, 0.22]];
const CAR = ['#e8412c', '#3fa9f5', '#f5c518', '#ffffff', '#4a4f57', '#3f8f5a', '#b57bff', '#ff8c1a'];
const PARK_RENK = CAR.map((c) => new THREE.Color(c));
const CICEK_C = CICEK_RENK.map((c) => new THREE.Color(c));
const AGAC_C = AGAC_RENK.map((c) => new THREE.Color(c));

function model(m: Model, old = false): THREE.BufferGeometry {
  if (AYRINTI.has(m)) return bitki(m as BitkiModel);
  const g = new GeoBuilder();
  // 1900 (Not 2, 40): kolsuz gaz lambası, tepede fener
  if (old && m === 'lambaDirek') return g.cylinder(0.03, 0.06, 0, 0, 0, '#2f4a3a', 8).cylinder(0.014, 0.46, 0, 0.06, 0, '#2f4a3a', 6).box(0.1, 0.015, 0.1, 0, 0.6, 0, '#2f4a3a').add(new THREE.ConeGeometry(0.06, 0.06, 4).rotateY(Math.PI / 4).translate(0, 0.64, 0), '#2f4a3a').build();
  if (old && m === 'lambaBas') return g.box(0.07, 0.09, 0.07, 0, 0.51, 0, '#ffffff').build();
  if (m === 'isik' && LAMBA.yumusak) return yumusakIz(old ? 0.55 : 0.62, old ? 0 : 0.1);
  if (old && m === 'isik') return new THREE.CircleGeometry(0.34, 16).rotateX(-Math.PI / 2).translate(0, 0.02, 0);
  switch (m) {
    case 'kediEvi': return kediEvi();
    case 'toplanma': return toplanmaTabelasi();
    case 'kestaneTezgah': return kestaneTezgahi();
    case 'kestaneler': return kestaneler();
    case 'misirlar': return misirlar();
    case 'koz': return koz();
    case 'kozIsik': return kozIsigi();
    case 'kestaneci': return kestaneci();
    case 'kestaneMusteri': return kestaneMusteri();
    case 'duman': return new THREE.IcosahedronGeometry(0.03, 2);
    case 'balikTekne': return balikTekne();
    case 'balikFener': return balikFener();
    case 'balikUsta': return balikUsta();
    case 'balikMusteri': return balikMusteri();
    case 'cayBahcesi': return cayBahcesi();
    case 'cayYaprak': return cayYaprak();
    case 'cayAmpul': return cayAmpul();
    case 'cayKisi': return cayKisi();
    case 'simitTezgah': return simitTezgahi();
    case 'simitci': return simitci();
    case 'simitMusteri': return simitMusteri();
    // Çiçek öbeği: yeşil saplar ve yapraklar (renksiz) + taçlar (örnek rengiyle boyanır)
    case 'cicekSap':
      g.add(new THREE.IcosahedronGeometry(0.06, 0).scale(1, 0.45, 1).translate(0, 0.02, 0), '#4f8a34');
      for (let a = 0; a < 6; a++) {
        const r = a === 0 ? 0 : 0.05, t = a * 1.2;
        g.cylinder(0.007, 0.08 + (a % 3) * 0.015, Math.cos(t) * r, 0, Math.sin(t) * r, '#3f7a2c', 4);
      }
      break;
    case 'cicekTac':
      for (let a = 0; a < 6; a++) {
        const r = a === 0 ? 0 : 0.05, t = a * 1.2;
        g.add(new THREE.IcosahedronGeometry(0.026, 0).translate(Math.cos(t) * r, 0.085 + (a % 3) * 0.015, Math.sin(t) * r), a === 0 ? '#fff6d8' : '#ffffff');
      }
      break;
    case 'agacGovde':
      g.cylinder(0.03, 0.26, 0, 0, 0, '#7a5534', 6);
      break;
    case 'agacTac':
      g.add(new THREE.IcosahedronGeometry(0.18, 0).scale(1, 0.85, 1).translate(0, 0.36, 0), '#ffffff');
      g.add(new THREE.IcosahedronGeometry(0.11, 0).translate(0.09, 0.45, 0.05), '#ececec');
      break;
    // Açık otopark: çizgili asfalt, giriş tabelası (arabalar ayrı, renkli)
    case 'parkZemin':
      g.box(0.92, 0.015, 0.92, 0, 0, 0, '#5d6369');
      for (const x of [-0.42, -0.14, 0.14, 0.42]) g.box(0.014, 0.004, 0.3, x, 0.015, -0.24, '#f2f2ee');
      for (const x of [-0.42, -0.14, 0.14, 0.42]) g.box(0.014, 0.004, 0.3, x, 0.015, 0.24, '#f2f2ee');
      g.cylinder(0.012, 0.3, 0.4, 0, 0.42, '#7a7f86', 4).box(0.1, 0.1, 0.02, 0.4, 0.3, 0.42, '#2f6fe0').panel(0.05, 0.06, 0.4, 0.32, 0.431, '#ffffff');
      break;
    // Katlı otopark: üç kat, açık kenarlar, tepede tabela
    case 'parkKat':
      for (const y of [0, 0.17, 0.34]) g.box(0.9, 0.03, 0.9, 0, y, 0, '#b9bcc0');
      g.box(0.9, 0.06, 0.03, 0, 0.37, 0.435, '#9aa0a6').box(0.9, 0.06, 0.03, 0, 0.37, -0.435, '#9aa0a6');
      for (const x of [-0.42, 0, 0.42]) for (const z of [-0.42, 0.42]) g.box(0.05, 0.37, 0.05, x, 0, z, '#a3a7ad');
      g.box(0.14, 0.14, 0.14, 0.36, 0.4, 0.36, '#2f6fe0').panel(0.07, 0.08, 0.36, 0.43, 0.431, '#ffffff');
      break;
    case 'parkAraba':
      g.box(0.12, 0.05, 0.22, 0, 0.012, 0, '#ffffff').box(0.1, 0.045, 0.11, 0, 0.06, -0.015, '#dfe7ee');
      break;
    case 'citDirek':
      g.box(0.06, 0.3, 0.06, 0, -0.03, 0, '#8a6844').box(0.074, 0.02, 0.074, 0, 0.27, 0, '#a5835a');
      break;
    case 'citKol': // merkezden +x yönüne yarım kare: iki tahta, ucunda ara dikmenin yarısı
      g.box(0.5, 0.042, 0.022, 0.25, 0.075, 0, '#9c784f').box(0.5, 0.042, 0.022, 0.25, 0.175, 0, '#ab875b');
      g.box(0.02, 0.24, 0.04, 0.49, -0.02, 0, '#8a6844');
      break;
    case 'duvarOrta':
      g.box(0.17, 0.2, 0.17, 0, -0.03, 0, '#a89f8c').box(0.2, 0.03, 0.2, 0, 0.17, 0, '#cfc6b2');
      break;
    case 'duvarKol':
      for (let r = 0; r < 2; r++) for (let q = 0; q < 2; q++) g.box(0.2, 0.075, 0.12, 0.185 + q * 0.21, -0.02 + r * 0.08, 0, ['#a39a87', '#b3aa96', '#968d7b'][(q + r * 2) % 3]);
      g.box(0.42, 0.028, 0.15, 0.29, 0.135, 0, '#cbc2ae');
      break;
    case 'caliOrta':
      g.box(0.22, 0.2, 0.22, 0, 0, 0, '#3f8a3a');
      break;
    case 'caliKol': // merkezden +x yönüne yarım kare
      g.box(0.4, 0.18, 0.18, 0.25, 0, 0, '#46943f');
      break;
    case 'bank':
      g.box(0.36, 0.03, 0.12, 0, 0.1, 0, '#a8693a').box(0.36, 0.1, 0.025, 0, 0.13, -0.06, '#a8693a');
      g.box(0.025, 0.1, 0.1, -0.15, 0, 0, '#3a3f45').box(0.025, 0.1, 0.1, 0.15, 0, 0, '#3a3f45');
      break;
    case 'otobusDurak': // SORULAR 169: yol +x boyunca, durak yola (+z) bakar
      if (old) {
        g.box(0.03, 0.34, 0.03, 0.2, 0, 0, '#2f4a3a').box(0.13, 0.09, 0.014, 0.2, 0.31, 0, '#f2f0ea').box(0.13, 0.02, 0.016, 0.2, 0.4, 0, '#2f4a3a');
        g.box(0.3, 0.02, 0.07, -0.06, 0.07, -0.02, '#8a5a34').box(0.02, 0.07, 0.05, -0.17, 0, -0.02, '#2f4a3a').box(0.02, 0.07, 0.05, 0.05, 0, -0.02, '#2f4a3a');
        break;
      }
      g.box(0.46, 0.2, 0.01, 0, 0.03, -0.06, '#9fd0e6').box(0.5, 0.018, 0.17, 0, 0.235, 0, '#e0533d');
      for (const x of [-0.23, 0.23]) g.box(0.014, 0.235, 0.014, x, 0, 0.05, '#4b5563').box(0.014, 0.235, 0.014, x, 0, -0.06, '#4b5563');
      g.box(0.26, 0.012, 0.05, -0.06, 0.06, -0.03, '#b5894f').box(0.02, 0.06, 0.03, -0.15, 0, -0.03, '#4b5563').box(0.02, 0.06, 0.03, 0.03, 0, -0.03, '#4b5563');
      g.box(0.014, 0.33, 0.014, 0.32, 0, 0.04, '#4b5563').box(0.1, 0.1, 0.014, 0.32, 0.33, 0.04, '#2f6fd0').box(0.06, 0.045, 0.018, 0.32, 0.36, 0.04, '#ffffff');
      break;
    case 'gise': // Not 103: yol z boyunca; iki yanda kulübe, ortada kabin, üstte sundurma, kırmızı-beyaz şerit
      for (const x of [-0.44, 0, 0.44]) g.box(0.1, 0.24, 0.18, x, 0.06, 0, '#e8e4da').box(0.11, 0.05, 0.19, x, 0.22, 0, '#3b7fc4');
      for (const x of [-0.44, 0.44]) for (const z of [-0.2, 0.2]) g.box(0.03, 0.42, 0.03, x, 0.06, z, '#9aa0a6');
      g.box(1.0, 0.04, 0.5, 0, 0.48, 0, '#f2f0ea').box(1.0, 0.06, 0.02, 0, 0.44, 0.25, '#d64532').box(1.0, 0.06, 0.02, 0, 0.44, -0.25, '#d64532');
      break;
    case 'yayaUst': case 'yayaUstOto': case 'yayaUst2': case 'yayaUstOto2':
      yayaUstModeli(g, m.startsWith('yayaUstOto'), m.endsWith('2'));
      break;
    case 'lambaDirek':
      g.cylinder(0.018, 0.55, 0, 0, 0, '#3a4048', 6).box(0.14, 0.02, 0.03, 0.05, 0.55, 0, '#3a4048');
      break;
    case 'lambaBas':
      g.box(0.08, 0.04, 0.08, 0.1, 0.51, 0, '#ffffff');
      break;
    case 'isik': // gece yere düşen ışık halkası
      return new THREE.CircleGeometry(0.42, 16).rotateX(-Math.PI / 2).translate(0.1, 0.02, 0);
    case 'cesme':
      g.cylinder(0.36, 0.1, 0, 0, 0, '#d9d4c7', 10).cylinder(0.31, 0.02, 0, 0.09, 0, '#4fb3e8', 10);
      g.cylinder(0.06, 0.24, 0, 0.1, 0, '#d9d4c7', 6).cylinder(0.13, 0.04, 0, 0.3, 0, '#d9d4c7', 8);
      g.add(new THREE.IcosahedronGeometry(0.07, 0).scale(1, 1.6, 1).translate(0, 0.4, 0), '#a8dcf7');
      break;
    case 'kafe':
      g.box(0.36, 0.28, 0.26, -0.2, 0, -0.22, '#fff4dc').panel(0.2, 0.12, -0.2, 0.08, -0.089, '#5a3a24');
      g.add(new THREE.BoxGeometry(0.42, 0.03, 0.14).rotateX(0.35).translate(-0.2, 0.27, -0.05), '#e3402f');
      for (const [x, z] of [[0.18, -0.1], [0.12, 0.25], [-0.2, 0.22]]) {
        g.cylinder(0.08, 0.012, x, 0.13, z, '#ffffff', 10).cylinder(0.008, 0.13, x, 0, z, '#8a8f96', 4);
        g.cylinder(0.006, 0.34, x, 0.13, z, '#8a8f96', 4).add(new THREE.ConeGeometry(0.15, 0.07, 8).translate(x, 0.5, z), '#2fae8f');
        g.box(0.05, 0.07, 0.05, x + 0.1, 0, z, '#a8693a');
      }
      break;
    case 'kiyiSeti': // alçak duvar: +x boyunca bir kare; taş temel, iki sıra tuğla, açık renk kapak
      g.box(1, 0.7, 0.1, 0, -0.58, 0, '#9a9488');
      for (let q = 0; q < 4; q++) g.box(0.24, 0.07, 0.1, -0.375 + q * 0.25, 0.12, 0, q % 2 ? '#b8694a' : '#c67a58').box(0.24, 0.07, 0.1, -0.375 + q * 0.25, 0.195, 0, q % 2 ? '#c67a58' : '#b8694a');
      g.box(1, 0.035, 0.13, 0, 0.265, 0, '#e4ddcf');
      break;
    case 'rihtim': // kesme taş duvar ve kapak taşı: +x boyunca bir kare
      g.box(1, 0.3, 0.08, 0, -0.44, 0, '#8d897f');
      for (let s = 0; s < 2; s++) for (let q = 0; q < 3; q++) g.box(0.325, 0.088, 0.1, -0.3333 + q * 0.3333, -0.14 + s * 0.095, 0, ['#a8a49a', '#b4afa3', '#9d998f'][(q + s) % 3]);
      for (const q of [-0.25, 0.25]) g.box(0.488, 0.03, 0.125, q, 0.05, 0, q < 0 ? '#cfc9bb' : '#c8c2b4');
      break;
    case 'baba': // halat babası
      g.cylinder(0.026, 0.07, 0, 0, 0, '#3b4148', 6).cylinder(0.04, 0.022, 0, 0.065, 0, '#4a5159', 6);
      break;
    case 'kiyiKenar': // taş rıhtım kenarı: +x boyunca bir kare
      g.box(1, 0.5, 0.1, 0, -0.44, 0, '#a9a397').box(1, 0.02, 0.12, 0, 0.06, 0, '#c9c3b6');
      break;
    case 'semsiye0': case 'semsiye1': case 'semsiye2':
      g.cylinder(0.01, 0.32, 0, 0, 0, '#f2f2f2', 4);
      g.add(new THREE.ConeGeometry(0.2, 0.08, 8).translate(0, 0.34, 0), SEMSIYE[Number(m[7])]);
      break;
    case 'havlu':
      g.box(0.12, 0.008, 0.26, 0, 0, 0, '#ffffff');
      break;
    case 'yatan': // havluda güneşlenen kişi
      g.box(0.06, 0.035, 0.18, 0, 0.008, 0.01, '#f0b98c').box(0.065, 0.04, 0.06, 0, 0.008, -0.03, '#3fa9f5');
      g.add(new THREE.IcosahedronGeometry(0.03, 0).translate(0, 0.03, 0.12), '#c98a5a');
      break;
    case 'yuzen': // suda baş + simit
      g.add(new THREE.IcosahedronGeometry(0.035, 0).translate(0, 0.04, 0), '#c98a5a');
      g.add(new THREE.TorusGeometry(0.06, 0.022, 5, 10).rotateX(Math.PI / 2), '#ff6b5a');
      break;
    case 'oyun':
      g.box(0.8, 0.02, 0.8, 0, 0, 0, '#e8c48a'); // kum zemin
      // Kaydırak: merdiven kulesi + eğik kayak
      g.box(0.14, 0.32, 0.14, -0.22, 0.02, -0.18, '#ff7a45').box(0.16, 0.03, 0.16, -0.22, 0.34, -0.18, '#ffd23f');
      g.add(new THREE.BoxGeometry(0.12, 0.025, 0.42).rotateX(0.75).translate(-0.22, 0.18, 0.08), '#3fa9f5');
      // Salıncak: iki direk, üst kiriş, iki oturak
      g.box(0.025, 0.36, 0.025, 0.08, 0.02, 0.2, '#5a6470').box(0.025, 0.36, 0.025, 0.36, 0.02, 0.2, '#5a6470');
      g.box(0.3, 0.025, 0.025, 0.22, 0.37, 0.2, '#5a6470');
      g.box(0.07, 0.015, 0.05, 0.16, 0.12, 0.2, '#ff5d7a').box(0.07, 0.015, 0.05, 0.28, 0.12, 0.2, '#57c76a');
      break;
  }
  return g.build();
}

/** Yol z boyunca, köprü x boyunca. Bulvarda merdiven +z yönüne (kaldırımda), otoyolda dışarı (patikaya) iner. */
function yayaUstModeli(g: GeoBuilder, oto: boolean, asansor: boolean): void {
  const H = YAYA_UST.yukseklik, B = YAYA_UST.bulvar, O = YAYA_UST.otoyol, GOV = '#e9edf0', KOR = '#2f86c9', AYAK = '#b4bdc4';
  const yarim = oto ? O.ust + 0.02 : 0.505, en = 0.17, basamak = 8;
  g.box(yarim * 2, 0.03, en, 0, H - 0.03, 0, GOV);
  const egik = (boy: number, x: number, z: number) => { // merdivenin korkuluğu: ortası (x, z)
    const L = Math.hypot(boy, H), a = Math.atan2(H, boy);
    const k = new THREE.BoxGeometry(L, 0.012, 0.012).rotateZ(-a).translate(0, H / 2 + 0.1, 0);
    return { k, x, z };
  };
  if (asansor) for (const s of [1, -1]) { // açık camlı kule: dört direk, taban, çatı, iki yanında mavi ♿ levhası
    const A = YAYA_UST.asansor, x = s * (oto ? A.otoyol : A.bulvar), z = A.boyuna, a = 0.055, T = H + 0.2;
    g.box(a * 2 + 0.02, 0.22, a * 2 + 0.02, x, -0.2, z, AYAK);
    for (const p of [1, -1]) for (const q of [1, -1]) g.box(0.014, T, 0.014, x + p * a, 0, z + q * a, KOR);
    for (const h of [0.16, 0.32]) g.box(a * 2, 0.01, 0.008, x, h, z - a, '#bfe3f5');
    g.box(a * 2 + 0.03, 0.03, a * 2 + 0.03, x, T, z, GOV);
    g.box(0.09, 0.09, 0.012, x, T + 0.03, z, KOR);
    for (const q of [1, -1]) { // tekerlekli sandalye işareti
      const y = T + 0.03, f = z + q * 0.008;
      g.box(0.014, 0.014, 0.004, x - 0.008, y + 0.068, f, '#ffffff');
      g.box(0.01, 0.03, 0.004, x - 0.008, y + 0.036, f, '#ffffff');
      g.box(0.032, 0.009, 0.004, x + 0.003, y + 0.032, f, '#ffffff');
      g.box(0.009, 0.024, 0.004, x + 0.018, y + 0.012, f, '#ffffff');
      g.box(0.03, 0.008, 0.004, x - 0.01, y + 0.01, f, '#ffffff');
      g.box(0.008, 0.024, 0.004, x - 0.025, y + 0.012, f, '#ffffff');
    }
    // Kuleden köprüye geçiş
    const d0 = oto ? 0.41 : 0.43, d1 = Math.abs(x) + a;
    g.box(d1 - d0, 0.03, 0.14, s * (d0 + d1) / 2, H - 0.03, z + 0.005, GOV);
  }
  for (const s of [1, -1]) {
    // Köprünün korkuluğu; bulvarda merdivenin çıktığı uçta açık
    const x1 = s > 0 ? (oto ? yarim : 0.41) : asansor ? 0.4 : yarim; // kapı: merdiven +z, asansör -z yanında
    g.box(x1 * 2, 0.012, 0.012, 0, H + 0.1, s * en / 2, KOR);
    for (let n = 0; n <= 6; n++) g.box(0.01, 0.11, 0.01, -x1 + x1 * 2 * n / 6, H, s * en / 2, KOR);
    g.box(0.05, H, 0.05, s * 0.465, 0, oto ? 0 : -0.055, AYAK);
    if (oto) {
      const boy = O.alt - O.ust;
      for (let n = 0; n < basamak; n++) { const h = H * (basamak - n) / (basamak + 1); g.box(boy / basamak + 0.012, 0.025, 0.14, s * (O.ust + boy * (n + 0.5) / basamak), h - 0.025, 0, GOV); }
      for (const z of [-0.05, 0.05]) g.box(0.03, H / (basamak + 1) + 0.18, 0.02, s * (O.alt - 0.03), -0.2, z, AYAK); // eğimde yere değen ayak
      for (const z of [-0.075, 0.075]) { const e = egik(boy, s * (O.ust + boy / 2), z); g.add((s < 0 ? e.k.rotateY(Math.PI) : e.k).translate(e.x, 0, e.z), KOR); }
    } else {
      const boy = B.alt - B.ust, x = s * B.merdiven;
      for (let n = 0; n < basamak; n++) { const h = H * (basamak - n) / (basamak + 1); g.box(0.07, 0.025, boy / basamak + 0.012, x, h - 0.025, B.ust + boy * (n + 0.5) / basamak, GOV); }
      g.box(0.05, H / (basamak + 1) + 0.18, 0.03, x, -0.2, B.alt - 0.03, AYAK);
      for (const q of [-0.038, 0.038]) { const e = egik(boy, x + q, B.ust + boy / 2); g.add(e.k.rotateY(-Math.PI / 2).translate(e.x, 0, e.z), KOR); }
      g.box(0.012, 0.012, en, s * yarim, H + 0.1, 0, KOR);
    }
  }
}

/** Bank insana göre büyüktü (Not 25): biraz küçültüldü. */
const BANK_OLCEK = 0.75;
const MODELS: Model[] = ['toplanma', 'citDirek', 'citKol', 'duvarOrta', 'duvarKol', 'rihtim', 'baba', 'kestaneTezgah', 'kestaneler', 'misirlar', 'koz', 'kozIsik', 'kestaneci', 'kestaneMusteri', 'duman', 'gise', 'yayaUst', 'yayaUstOto', 'yayaUst2', 'yayaUstOto2', 'otobusDurak', 'cicekSap', 'cicekTac', 'agacGovde', 'agacTac', 'parkZemin', 'parkKat', 'parkAraba', 'caliOrta', 'caliKol', 'bank', 'lambaDirek', 'lambaBas', 'isik', 'cesme', 'oyun', 'kafe', 'kiyiKenar', 'kiyiSeti', 'semsiye0', 'semsiye1', 'semsiye2', 'havlu', 'yatan', 'yuzen', 'simitTezgah', 'simitci', 'simitMusteri', 'kediEvi', 'cayBahcesi', 'cayYaprak', 'cayAmpul', 'cayKisi', 'balikTekne', 'balikFener', 'balikUsta', 'balikMusteri'];
/** Yalnızca sıcak aylarda duran plaj eşyası; insanlar ayrıca saate ve yağmura bakar (`plajSaati`). */
const PLAJ_ESYA: Model[] = ['semsiye0', 'semsiye1', 'semsiye2', 'havlu'];
const KORDON_TAS = new THREE.Color('#d2c2a6'), KORDON_KENAR = new THREE.Color('#e6dfd0'), KORDON_DUVAR = new THREE.Color('#d8cfbd');
const KOZ_GUNDUZ = new THREE.Color('#8a3a1c'), KOZ_GECE = new THREE.Color('#ff7a2a');
const PLAJ_INSAN: Model[] = ['yatan', 'yuzen'];
const PAVE = [new THREE.Color('#d6ccba'), new THREE.Color('#c7bba6')];
const QUAY = [new THREE.Color('#b7b1a4'), new THREE.Color('#a59f92')];
const RIHTIM_YAN = new THREE.Color('#aaa699');
const SAND = [new THREE.Color('#f3e0a8'), new THREE.Color('#efd89a')];
const ZEBRA = new THREE.Color('#f7f7f2');
const DIRS = SUS_YON;
const DARK = new THREE.Color('#d8d4c8');
const WHITE = new THREE.Color('#ffffff');
/** Elektriği kesik lambanın gece rengi. */
const SONUK = new THREE.Color('#3b4152');
const WARM = new THREE.Color('#ffd58a');

/**
 * Süs öğeleri: çeşit başına tek InstancedMesh (yüzlerce süs birkaç çizim çağrısı).
 * Uzaktan bakınca gizlenir: küçük oldukları için görünmez, çizmek boşa iş.
 */
export class DecorView {
  readonly group = new THREE.Group();
  private meshes = new Map<Model, THREE.InstancedMesh>();
  private seen = { d: -1, t: -1, r: -1, p: -1, k: -1, z: -1 };
  /** Zemin kaplaması (meydan, kıyı, plaj) ve yaya geçidi çizgileri. */
  private groundMesh = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }));
  private zebraMesh = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }));
  /** Yüzenlerin yeri ve dalgalanma evresi (her karede sallanır). */
  private swimmers: { x: number; z: number; ph: number }[] = [];
  private mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, flatShading: true });
  /** Süs ağacı ve çalı: mevsimle renk değiştirir (Not 54). */
  private yaprakMat = this.mat.clone();
  private headMat = new THREE.MeshBasicMaterial({ color: DARK.clone() });
  /** Kestanecinin közü ve dumanı. */
  private kozMat = new THREE.MeshBasicMaterial({ color: KOZ_GUNDUZ.clone() });
  private kozIsikMat = new THREE.MeshBasicMaterial({ color: '#ff9a4a', vertexColors: true, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  private dumanMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.22, depthWrite: false });
  private dumanlar: { x: number; y: number; z: number; evre: number }[] = [];
  private glowMat = new THREE.MeshBasicMaterial({ color: '#ffe2a0', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  /** Bu yükseklikten (kamera görüş yüksekliği) sonra süsler gizlenir. */
  static readonly HIDE_VIEW = 70;

  /** Yık aracında silinecek süsü parlatma (main.ts verir, ilk çizimden önce). */
  highlight: Highlight | null = null;

  constructor(private world: World) {
    this.mat.onBeforeCompile = (sh) => this.highlight?.inject(sh);
    this.yaprakMat.onBeforeCompile = (sh) => { this.highlight?.inject(sh); agacMevsim(sh); };
    this.yaprakMat.customProgramCacheKey = () => 'agac-mevsim';
    this.groundMesh.material.onBeforeCompile = meydanDoku;
    this.groundMesh.material.customProgramCacheKey = () => 'meydan-tasi';
    if (LAMBA.yumusak) this.glowMat.vertexColors = true;
    kesintiMalzeme(this.headMat, this.sonuk); kesintiMalzeme(this.glowMat, new THREE.Color(0, 0, 0));
    for (const m of [this.mat, this.yaprakMat]) lambaMalzeme(m); // ağları sonradan kurulur
    this.groundMesh.receiveShadow = this.zebraMesh.receiveShadow = true;
    this.group.add(this.groundMesh, this.zebraMesh);
  }

  /** Çeşme ve oyun alanlarının yeri (render/parkView.ts suyu ve çocukları buraya koyar). */
  readonly yerler: { cesme: THREE.Matrix4[]; oyun: THREE.Matrix4[] } = { cesme: [], oyun: [] };
  /** Çeşme ve oyun alanı (SORULAR 310): yakında ayrıntılı, uzakta sade biçim; aynı örnek kümesi. */
  private bicim = new Map<Model, { yakin: THREE.BufferGeometry; uzak: THREE.BufferGeometry }>();
  /** Işık veren yerler (x, y, z sırayla) ve dokunun yenilenmesi gerekiyor mu (SORULAR 311). */
  private lambaYer: number[] = [];
  private lambaDegisti = true;
  private lambaKok: number[] = [];
  private fenerYer: number[] = [];
  private fenerKok: number[] = [];
  private kesinti = '';
  private sonuk = DARK.clone();
  /** Park fenerleri (parkView yazar, SORULAR 312); aynı ışık haritasına küçük leke olarak girer. */
  fenerler(yer: number[], kok: number[]): void {
    if (yer.length === this.fenerYer.length && yer.every((q, n) => q === this.fenerYer[n])) return;
    this.fenerYer = yer; this.fenerKok = kok; this.lambaDegisti = true;
  }
  private binaUzak = false;
  setUzak(uzak: boolean): void {
    this.binaUzak = uzak;
    for (const [m, b] of this.bicim) { const x = this.meshes.get(m); if (x) x.geometry = uzak ? b.uzak : b.yakin; }
  }

  update(night: number, viewH: number, hour = 12, time = 0, yagmur = 0): void {
    // Zemin uzaktan da görünür (alanı kaplar); küçük süsler gizlenir
    const near = viewH < DecorView.HIDE_VIEW;
    meydanUni.uTas.value = gfx.level >= 1 ? 1 : 0;
    const v = this.world.version;
    const pk = this.world.traffic.parkVersion;
    if (v.decor !== this.seen.d || v.terrain !== this.seen.t || v.roads !== this.seen.r || v.paths !== this.seen.p || pk !== this.seen.k || v.zones !== this.seen.z) {
      this.seen = { d: v.decor, t: v.terrain, r: v.roads, p: v.paths, k: pk, z: v.zones };
      this.rebuild();
    }
    this.yakin = bitkiYakin(viewH, this.yakin, gfx.level);
    if (near) this.suz();
    for (const [m, x] of this.meshes) x.visible = near && !this.gizli(m);
    this.headMat.color.copy(DARK).lerp(WARM, night);
    this.sonuk.copy(DARK).lerp(SONUK, night);
    this.glowMat.opacity = night * (LAMBA.yumusak ? LAMBA.izGuc : LAMBA.eskiGuc);
    // Elektrik kesintisi başlayınca ya da bitince (SORULAR 314): başlar ve izler gölgelendiricide, ışık haritası yeniden yazılarak söner
    const kes = kesintiler(this.world.events.karanlik), ka = kes.join(';');
    if (ka !== this.kesinti) { this.kesinti = ka; this.lambaDegisti = true; }
    kesintiYaz(kes);
    const harita = haritaAcik(gfx.level);
    if (harita && night > 0.01 && this.lambaDegisti) { this.lambaDegisti = false; lambaYaz(this.world.size, yananlar(this.lambaYer, this.lambaKok, kes), yananlar(this.fenerYer, this.fenerKok, kes)); }
    lambaGece(this.lambaDegisti ? 0 : night, gfx.level);
    const glow = this.meshes.get('isik');
    if (glow) glow.visible = near && night > 0.05 && !harita;
    // Plaj saati: sıcak aylarda gündüz insanlar yüzer ve güneşlenir (SORULAR 162)
    const beach = near && night < 0.3 && plajSaati(this.world.ay, hour, yagmur);
    for (const m of PLAJ_ESYA) { const x = this.meshes.get(m); if (x) x.visible = near && this.world.yazAcik; }
    for (const m of PLAJ_INSAN) { const x = this.meshes.get(m); if (x) x.visible = beach; }
    const simit = near && hour >= SIMIT.bas && hour < SIMIT.son && yagmur < 0.05;
    for (const m of ['simitci', 'simitMusteri'] as const) { const x = this.meshes.get(m); if (x) x.visible = simit; }
    const cay = this.meshes.get('cayKisi');
    if (cay) cay.visible = near && hour >= CAY_BAHCESI.bas && hour < CAY_BAHCESI.son && yagmur < 0.05;
    // Balık ekmek teknesi (SORULAR 273): suda hafifçe sallanır, yağmurda ustalar içeri girer
    if (this.tekneler.length) {
      const acik = near && hour >= BALIK_EKMEK.bas && hour < BALIK_EKMEK.son && yagmur < 0.05;
      for (const m of ['balikUsta', 'balikMusteri'] as const) { const x = this.meshes.get(m); if (x) x.visible = acik; }
      const l = (['balikTekne', 'balikFener', 'balikUsta'] as const).map((m) => this.meshes.get(m)), guc = 1 + 2 * yagmur;
      if (near) {
        this.tekneler.forEach((s, n) => {
          this.salla.makeRotationFromEuler(this.euler.set(Math.sin(time * 1.1 + s.ph) * 0.022 * guc, 0, Math.sin(time * 0.8 + s.ph * 2) * 0.012 * guc)).setPosition(0, Math.sin(time * 1.6 + s.ph) * 0.004 * guc, 0);
          l.forEach((x, q) => x?.setMatrixAt(n, this.mTekne.multiplyMatrices(q === 2 ? s.usta : s.m, this.salla)));
        });
        for (const x of l) if (x) x.instanceMatrix.needsUpdate = true;
      }
    }
    // Kestaneci (SORULAR 245): saatinde ve yağmur yokken; kışın kestane, yazın mısır
    if (this.dumanlar.length) {
      const acik = near && hour >= KESTANE.bas && hour < KESTANE.son && yagmur < 0.05, kis = KESTANE.kis.includes(this.world.ay);
      const goster: [Model, boolean][] = [['kestaneler', acik && kis], ['misirlar', acik && !kis], ['koz', acik], ['kozIsik', acik && night > 0.05], ['kestaneci', acik], ['kestaneMusteri', acik], ['duman', acik && gfx.level >= 1]];
      for (const [m, v] of goster) { const x = this.meshes.get(m); if (x) x.visible = v; }
      this.kozMat.color.copy(KOZ_GUNDUZ).lerp(KOZ_GECE, night);
      this.kozIsikMat.opacity = night * (0.75 + 0.1 * Math.sin(time * 5));
      this.dumanMat.color.setScalar(1 - 0.55 * night);
      const du = this.meshes.get('duman');
      if (du?.visible) {
        const mat = new THREE.Matrix4();
        this.dumanlar.forEach((d, n) => { const p = dumanYeri(time, n % DUMAN.adet, d.evre); du.setMatrixAt(n, mat.makeScale(p.s, p.s, p.s).setPosition(d.x + p.x, d.y + 0.02 + p.y, d.z)); });
        du.instanceMatrix.needsUpdate = true;
      }
    }
    const sw = this.meshes.get('yuzen');
    if (beach && sw) {
      const mat = new THREE.Matrix4();
      const wl = this.world.terrain.waterLevel;
      this.swimmers.forEach((s, n) => {
        const dx = Math.sin(time * 0.3 + s.ph) * 0.15, dz = Math.cos(time * 0.23 + s.ph) * 0.15;
        mat.makeTranslation(s.x + dx, wl - 0.02 + Math.sin(time * 2 + s.ph) * 0.012, s.z + dz);
        sw.setMatrixAt(n, mat);
      });
      sw.instanceMatrix.needsUpdate = true;
    }
  }

  /** Çiçek ve ağaçlar ayrıntılı mı çiziliyor (gölge de buna göre yenilenir). */
  yakin = false;
  /** Çiçek ve ağacın iki modelinden o an çizilmeyeni. */
  private gizli(m: Model): boolean { return (this.yakin ? SADE : AYRINTI).has(m); }
  private suzgec = new Map<Model, Suzgec>();
  /** Görüş alanı değiştiyse ekrandaki süsleri yeniden seçer (Görev Merkezi penceresi de çağırır). */
  suz(): void {
    for (const [m, f] of this.suzgec) if (!this.gizli(m)) f.uygula();
  }

  /** Sallanan tekneler: duruş matrisi (tekne ve ustalar ayrı döner), evre. */
  private tekneler: { m: THREE.Matrix4; usta: THREE.Matrix4; ph: number }[] = [];
  private salla = new THREE.Matrix4();
  private mTekne = new THREE.Matrix4();
  private euler = new THREE.Euler();

  /** SORULAR 267: kordonun şeridi (dokunulan yer hangi kareye ait). */
  kordon: KordonSerit | null = null;

  private rebuild(): void {
    const w = this.world, t = w.terrain, N = w.size;
    const list = new Map<Model, { m: THREE.Matrix4; c?: THREE.Color }[]>();
    // SORULAR 267: kordonun üstündeki her şey şeridin yüksekliğinde durur
    const kordon = this.kordon = new KordonSerit(w);
    // SORULAR 280: rıhtımın üstü su kenarında kordonla aynı düzlükte
    const kiyiYeni = KIYI_CIZIM.acik, RIHTIM_Y = t.waterLevel + KORDON.sudan, ZEMIN_PAY = 0.032;
    const tasUst = (x: number, z: number) => {
      const i = Math.floor(x), j = Math.floor(z);
      return Math.max(kordon.ust(x, z), terasUst(w, x, z) ?? -Infinity, kiyiYeni && w.inBounds(i, j) && w.ground[j * N + i] === KIYI_NO ? Math.max(RIHTIM_Y, heightAt(t, x, z) + ZEMIN_PAY) : -Infinity);
    };
    const yer = (x: number, z: number) => Math.max(heightAt(t, x, z), tasUst(x, z));
    const put = (m: Model, x: number, z: number, rot = 0, s = 1, y0 = heightAt(t, x, z), c?: THREE.Color) => {
      const y = Math.max(y0, tasUst(x, z));
      const mat = new THREE.Matrix4().makeRotationY(rot).scale(new THREE.Vector3(s, s, s)).setPosition(x, y, z);
      (list.get(m) ?? list.set(m, []).get(m)!).push({ m: mat, c });
    };
    /** Yerel (lx, lz) noktası rot kadar dönmüş karede: dünya konumu. */
    const local = (cx: number, cz: number, rot: number, lx: number, lz: number): [number, number] =>
      [cx + lx * Math.cos(rot) + lz * Math.sin(rot), cz - lx * Math.sin(rot) + lz * Math.cos(rot)];
    /** n öbeği karenin çeyreklerine dağıt; tek öbek ortaya yakın, kareye göre kayık. */
    const spots = (i: number, j: number, n: number): [number, number, number][] => {
      const first = Math.floor(hash2(i, j, 31) * 4);
      return Array.from({ length: n }, (_, c) => {
        const jx = (hash2(i, j, 40 + c) - 0.5) * 0.12, jz = (hash2(i, j, 50 + c) - 0.5) * 0.12;
        if (n === 1) return [i + 0.5 + jx * 2, j + 0.5 + jz * 2, c];
        const [sx, sz] = SLOTS[(first + c) % 4];
        return [i + 0.5 + sx + jx, j + 0.5 + sz + jz, c];
      });
    };
    // Bank ve lamba yola, patikaya dönsün: o yöndeki kenara yaslanır
    const faceTo = (i: number, j: number): number => yolYonu(w, i, j);
    // Zemin kaplaması: kareyi 2×2 desenle döşe
    let taban = -Infinity; // çizilen karenin en alçak yeri
    const gq = new SurfaceQuads((x, z) => Math.max(heightAt(t, x, z), taban));
    meydanUni.uSu.value = t.waterLevel;
    const zq = new SurfaceQuads((x, z) => deckHeightAt(t, x, z));
    this.swimmers = [];
    this.dumanlar = [];
    this.tekneler = [];
    const meydan = new MeydanVeri();
    /** Rıhtımın karaya bakan açık yanları: taşın kenarı yere iner, altı boş görünmez. */
    const rihtimYani = (i: number, j: number) => {
      for (const [di, dj] of DIRS) {
        if (!w.inBounds(i + di, j + dj)) continue;
        const n = w.idx(i + di, j + dj);
        if (w.ground[n] === KIYI_NO || t.tiles[n] === 0) continue;
        const p = (u: number): [number, number, number] => {
          const x = i + 0.5 + di * 0.5 - dj * (u - 0.5), z = j + 0.5 + dj * 0.5 + di * (u - 0.5);
          return [x, Math.max(heightAt(t, x, z) + ZEMIN_PAY, RIHTIM_Y), z];
        };
        for (let s = 0; s < 4; s++) {
          const A = p(s / 4), B = p((s + 1) / 4), alt = (q: [number, number, number]): [number, number, number] => [q[0], heightAt(t, q[0], q[2]) - 0.04, q[2]];
          for (const q of [alt(A), A, B, alt(A), B, alt(B)]) { gq.pos.push(...q); gq.col.push(RIHTIM_YAN.r, RIHTIM_YAN.g, RIHTIM_YAN.b); }
        }
      }
    };
    for (let k = 0; k < w.ground.length; k++) {
      if (!w.ground[k] || w.ground[k] === KORDON_NO) continue;
      if (w.ground[k] === TERAS_NO) {
        terasCiz(w, k % N, Math.floor(k / N), (l, c, tas) => {
          for (let n = 1; n < l.length - 1; n++) for (const p of [l[0], l[n], l[n + 1]]) { gq.pos.push(...p); gq.col.push(c.r, c.g, c.b); meydan.tek(tas(p)); }
        });
        continue;
      }
      const i = k % N, j = (k - i) / N;
      const kind = SUS_SIRASI[w.ground[k] - 1];
      const pal = kind === 'plaj' ? SAND : kind === 'kiyi' ? QUAY : PAVE;
      const rihtim = kiyiYeni && kind === 'kiyi';
      taban = rihtim ? RIHTIM_Y - ZEMIN_PAY : -Infinity;
      for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++)
        gq.quad(i + a / 2, j + b / 2, i + (a + 1) / 2, j + (b + 1) / 2, ZEMIN_PAY, pal[(a + b + (kind === 'plaj' ? 0 : i + j)) % 2], 2);
      if (rihtim) {
        meydan.ham(i, j, TAS_KOD.kiyi(meydanKenar(w, i, j, KIYI_NO)), gq.pos);
        rihtimYani(i, j);
        meydan.ham(i, j, -1, gq.pos);
      } else if (kiyiYeni && kind === 'plaj') meydan.ham(i, j, TAS_KOD.plaj(plajKenar(w, i, j)), gq.pos);
      else meydan.ekle(w, i, j, kind === 'meydan', gq.pos, kiyiYeni);
      const h = hash2(i, j, 91);
      if (kind === 'kiyi') {
        // Suya bakan kenarlara taş rıhtım
        DIRS.forEach(([di, dj]) => {
          if (!w.inBounds(i + di, j + dj) || w.terrain.tiles[w.idx(i + di, j + dj)] !== 0) return;
          const x = i + 0.5 + di * 0.46, z = j + 0.5 + dj * 0.46;
          if (rihtim) {
            put('rihtim', x, z, di ? Math.PI / 2 : 0, 1, RIHTIM_Y - 0.07);
            if (!w.setler[k] && (i * 2 + j * 3) % 5 === 0) put('baba', i + 0.5 + di * 0.4, j + 0.5 + dj * 0.4);
            return;
          }
          // Kıyı yamaçtır: kenar suyun içine gömülmesin, rıhtım karenin yüksekliğinde dursun
          put('kiyiKenar', x, z, di ? Math.PI / 2 : 0, 1, Math.max(heightAt(t, i + 0.5, j + 0.5), t.waterLevel + 0.1));
        });
      }
      if (kind === 'plaj') {
        if (h < 0.5) {
          const ox = (h - 0.25) * 0.8, oz = (hash2(i, j, 92) - 0.5) * 0.4;
          put(`semsiye${Math.floor(h * 6) as 0 | 1 | 2}`, i + 0.5 + ox, j + 0.5 + oz);
          put('havlu', i + 0.5 + ox + 0.16, j + 0.5 + oz, h * 3);
          put('yatan', i + 0.5 + ox + 0.16, j + 0.5 + oz, h * 3);
        }
        // Suya bitişikse biri yüzüyor
        if (h > 0.2 && h < 0.75) for (const [di, dj] of DIRS) {
          if (!w.inBounds(i + di, j + dj) || w.terrain.tiles[w.idx(i + di, j + dj)] !== 0) continue;
          const x = i + 0.5 + di * 0.9, z = j + 0.5 + dj * 0.9;
          this.swimmers.push({ x, z, ph: h * 40 });
          put('yuzen', x, z);
          break;
        }
      }
    }
    // Kordon: kıvrılan şerit, kesme taş ve kenar taşı; kıyı seti olan karede suyun yanına alçak duvar
    kordonCiz(w, kordon, (v, i, j, yuz) => {
      const c = yuz === 'tas' ? KORDON_TAS : yuz === 'kenar' ? KORDON_KENAR : KORDON_DUVAR;
      for (const p of v) { gq.pos.push(p[0], p[1], p[2]); gq.col.push(c.r, c.g, c.b); }
      meydan.ham(i, j, yuz === 'tas' ? 0 : -1, gq.pos);
    });
    // Kıyı seti: karenin suya ya da dereye bakan kenarları; köprü ve iskele ağzı açık kalır
    for (let k = 0; k < w.setler.length; k++) {
      if (!w.setler[k] || !w.kiyiKaresi(k) || w.isIskele(k)) continue;
      const i = k % N, j = (k - i) / N;
      const du = kordon.egri.dugum.get(k);
      if (du) { // kordonda duvar kıvrımı izler: suya bakan kenarda, eğriye paralel
        const x = du.x + du.nx * (KORDON.yari - 0.06), z = du.z + du.nz * (KORDON.yari - 0.06);
        put('kiyiSeti', x, z, Math.atan2(du.nx, du.nz), 1);
        continue;
      }
      for (const [di, dj] of DIRS) {
        const n = k + di + dj * N;
        if (!w.inBounds(i + di, j + dj) || (t.tiles[n] !== 0 && !t.streams[n]) || w.roads[n] || w.paths[n] || w.rails[n] || w.isIskele(n)) continue;
        const x = i + 0.5 + di * 0.47, z = j + 0.5 + dj * 0.47;
        put('kiyiSeti', x, z, di ? Math.PI / 2 : 0, 1, Math.max(w.roads[k] ? deckHeightAt(t, x, z) : 0, heightAt(t, i + 0.5, j + 0.5), t.waterLevel + 0.12));
      }
    }
    // Yaya geçidi: yolun gidişine paralel beyaz çubuklar, yol boyunca dizili
    for (let k = 0; k < w.crossings.length; k++) {
      if (!w.crossings[k]) continue;
      const i = k % N, j = (k - i) / N;
      if (!w.isRoad(i, j) || w.isJunction(i, j)) continue;
      const ew = w.isRoad(i + 1, j) || w.isRoad(i - 1, j);
      for (let b = 0; b < 5; b++) {
        const a0 = 0.12 + b * 0.16, a1 = a0 + 0.09;
        if (ew) zq.quad(i + 0.34, j + a0, i + 0.66, j + a1, 0.05, ZEBRA);
        else zq.quad(i + a0, j + 0.34, i + a1, j + 0.66, 0.05, ZEBRA);
      }
    }
    // Yol lambası (Not 24): kaldırımda, kolu yola uzanır. Düz yolda iki yana sırayla dizilir, kavşakta köşede.
    const asmaKare = asmaKareleri(w); // Not 123: asma köprüde direk yok (askılarda ışık var)
    const lambaKoy = (i: number, j: number) => {
      if (asmaKare.has(w.idx(i, j)) || w.otobus[w.idx(i, j)] || w.yayaUst[w.idx(i, j)]) return;
      const m = w.roadMask(i, j);
      // Bağlantısız kenarlar kaldırımdır (bit: 1 +z, 2 +x, 4 -z, 8 -x)
      const free = [1, 2, 4, 8].map((b, d) => (m & b ? -1 : d)).filter((d) => d >= 0);
      let ox: number, oz: number;
      if (free.length) {
        const d = free[((i + j) >> 1) % free.length];
        ox = [0, 0.44, 0, -0.44][d]; oz = [0.44, 0, -0.44, 0][d];
      } else { ox = (i + j) % 2 ? 0.44 : -0.44; oz = (i + j) % 2 ? -0.44 : 0.44; }
      const x = i + 0.5 + ox, z = j + 0.5 + oz;
      // Model kolu +x'te: kol karenin ortasına uzansın
      const arm = Math.atan2(ox, oz) + Math.PI / 2;
      const y = deckHeightAt(t, x, z) + 0.06;
      put('lambaDirek', x, z, arm, 1.15, y); put('lambaBas', x, z, arm, 1.15, y); put('isik', x, z, arm, 1.15, y);
    };
    for (let k = 0; k < w.lamps.length; k++) {
      if (!w.lamps[k]) continue;
      const i = k % N, j = (k - i) / N;
      if (w.surfaceRoad(i, j)) lambaKoy(i, j);
    }
    // Otobüs durağı (SORULAR 169): kaldırımda, gidiş yönünün sağında; iki yönlü yolda iki yanda
    for (const k of w.otobusDuraklari()) {
      const i = k % N, j = (k - i) / N;
      if (!w.isRoad(i, j)) continue;
      const ew = (w.roadMask(i, j) & 0b1010) !== 0, tek = w.tekYon[k];
      for (const s of [1, -1]) { // s: yolun +z / +x (1) ya da −z / −x (−1) kaldırımı
        if (tek && (ew ? (tek === 1 ? 1 : -1) : tek === 3 ? -1 : 1) !== s) continue;
        const x = i + 0.5 + (ew ? 0 : s * 0.41), z = j + 0.5 + (ew ? s * 0.41 : 0);
        put('otobusDurak', x, z, ew ? (s > 0 ? Math.PI : 0) : s > 0 ? -Math.PI / 2 : Math.PI / 2, 1, deckHeightAt(t, x, z) + 0.06);
      }
    }
    // Yaya üst geçidi (SORULAR 230)
    for (const k of w.yayaUstleri()) {
      const i = k % N, j = (k - i) / N;
      if (!w.isRoad(i, j)) continue;
      put(`${w.roads[k] === OTOYOL.tur ? 'yayaUstOto' : 'yayaUst'}${w.yayaUst[k] === 2 ? '2' : ''}` as Model, i + 0.5, j + 0.5, (w.roadMask(i, j) & 0b1010) !== 0 ? Math.PI / 2 : 0, 1, deckHeightAt(t, i + 0.5, j + 0.5) + 0.06);
    }
    // Ücret gişesi (Not 103): sundurma yolun karşısına uzanır
    for (let k = 0; k < w.gise.length; k++) {
      if (!w.gise[k] || w.roads[k] !== OTOYOL.tur) continue;
      const i = k % N, j = (k - i) / N;
      const ew = (w.roadMask(i, j) & 0b1010) !== 0;
      put('gise', i + 0.5, j + 0.5, ew ? Math.PI / 2 : 0, 1, deckHeightAt(t, i + 0.5, j + 0.5) + 0.03);
    }
    // Şehirlerarası yol (Not 103): kenardan şehre kadar kendiliğinden lamba; kavşakta ve elle konmuş lambada atlanır
    for (const k of yolLambalari(w)) {
      const i = k % N, j = (k - i) / N;
      if (!w.lamps[k] && !w.gise[k] && w.surfaceRoad(i, j) && !w.isJunction(i, j)) lambaKoy(i, j);
    }
    this.groundMesh.geometry.dispose();
    this.groundMesh.geometry = meydan.yaz(gq.toGeometry());
    this.zebraMesh.geometry.dispose();
    this.zebraMesh.geometry = zq.toGeometry();

    // Bitkinin yanındaki küçük süs ayrı bir öğe gibi çizilir (SORULAR 279)
    const susler: [number, SusId, boolean][] = [];
    for (let k = 0; k < w.decor.length; k++) {
      if (w.decor[k]) susler.push([k, SUS_SIRASI[w.decor[k] - 1], false]);
      if (w.ek[k]) susler.push([k, SUS_SIRASI[w.ek[k] - 1], true]);
    }
    /** Bitkinin yanındaki bank ya da fenerin yönü (yola doğru). */
    const ekYon = (i: number, j: number) => (Math.max(faceTo(i, j), 0) + w.ekRot[w.idx(i, j)]) % 4;
    /** Terastaki bank ya da fenerin yeri. */
    const terasSus = (i: number, j: number, d: number): [number, number] => terasYer(w, i + 0.5 + (DIRS[d]?.[0] ?? 0) * 0.25, j + 0.5 + (DIRS[d]?.[1] ?? 0) * 0.25);
    /** Bitki öbekleri; yanında küçük süs varsa ondan uzağa kayar. */
    const bitkiler = (i: number, j: number, n: number): [number, number, number][] => {
      const k = w.idx(i, j);
      if (w.ground[k] === TERAS_NO) {
        // Basamağın düz yerine; bank ya da fener varsa onun da yerini boş bırak
        const dolu: [number, number][] = [];
        if (w.ek[k] && !cizgiSus(SUS_SIRASI[w.ek[k] - 1])) dolu.push(terasSus(i, j, ekYon(i, j)));
        return spots(i, j, n).map(([x, z, c]) => { const p = terasYer(w, x, z, dolu, 0.1); dolu.push(p); return [...p, c]; });
      }
      if (!w.ek[k]) return spots(i, j, n);
      if (cizgiSus(SUS_SIRASI[w.ek[k] - 1])) return n > 1 ? spots(i, j, n) : [[i + 0.73, j + 0.73, 0]];
      const [di, dj] = DIRS[ekYon(i, j)];
      // Dört köşe yerine süsten uzak yana toplanır
      return spots(i, j, n).map(([x, z, c]) => { const s = (n === 1 ? 0.2 : 0.14); return [x - di * s, z - dj * s, c]; });
    };
    for (const [k, kind, ekMi] of susler) {
      const i = k % N, j = (k - i) / N;
      const kd = kordon.egri.dugum.get(k), cx = kd?.x ?? i + 0.5, cz = kd?.z ?? j + 0.5;
      const h = hash2(i, j, 77);
      const onPath = w.isPath(i, j);
      // Oyuncunun döndürmesi (↻): kendiliğinden yönün üstüne çeyrek turlar
      const rot = (ekMi ? w.ekRot : w.decorRot)[k], extra = rot * Math.PI / 2;
      switch (kind) {
        case 'cicek':
          for (const [x, z, c] of bitkiler(i, j, w.clumps(k))) {
            const r = hash2(i, j, 60 + c), s = 0.9 + r * 0.5;
            put('cicekSap', x, z, r * 6, s);
            const q = Math.floor(hash2(i, j, 70 + c) * CICEK_C.length), tur = CICEK_TUR[CICEK_ES[q]];
            put('cicekTac', x, z, r * 6, s, undefined, CICEK_C[q]);
            put(`${tur}G`, x, z, r * 6, s);
            put(`${tur}T`, x, z, r * 6, s, undefined, CICEK_C[q]);
          }
          break;
        case 'susAgaci': {
          const n = w.clumps(k);
          for (const [x, z, c] of bitkiler(i, j, n)) {
            const r = hash2(i, j, 80 + c), s = (n === 1 ? 0.95 : 0.6) + r * 0.25;
            put('agacGovde', x, z, r * 6, s);
            const q = Math.floor(hash2(i, j, 90 + c) * AGAC_C.length), tur = AGAC_TUR[AGAC_ES[q]];
            put('agacTac', x, z, r * 6 + extra, s, undefined, AGAC_C[q]);
            put(`${tur}G`, x, z, r * 6 + extra, s);
            put(`${tur}T`, x, z, r * 6 + extra, s, undefined, AGAC_C[q]);
          }
          break;
        }
        case 'otopark': case 'katliOtopark': {
          // Giriş yola baksın; park yerlerinin bir kısmı dolu (kareye göre sabit)
          const d = faceTo(i, j);
          const rot = (d >= 0 ? Math.atan2(DIRS[d][0], DIRS[d][1]) : 0) + extra;
          const base = heightAt(t, cx, cz);
          // Maç günü taraftar arabaları boş yerleri doldurur (Not 24)
          const slots = kind === 'otopark' ? 6 : 9;
          const fan = Math.round(w.traffic.parkedAt(k) * slots / MAC.yer[kind]);
          const full = Array.from({ length: slots }, (_, c) => hash2(i, j, 110 + c) < 0.35);
          for (let c = 0, n = fan; c < slots && n > 0; c++) if (!full[c]) { full[c] = true; n--; }
          const tint = (c: number) => PARK_RENK[Math.floor(hash2(i, j, 120 + c) * PARK_RENK.length)];
          if (kind === 'otopark') {
            put('parkZemin', cx, cz, rot, 1, base);
            for (let c = 0; c < 6; c++) {
              if (!full[c]) continue;
              const [x, z] = local(cx, cz, rot, -0.28 + (c % 3) * 0.28, c < 3 ? -0.24 : 0.24);
              put('parkAraba', x, z, rot, 1, base + 0.015, tint(c));
            }
          } else {
            put('parkKat', cx, cz, rot, 1, base);
            for (let c = 0; c < 9; c++) {
              if (!full[c]) continue;
              const [x, z] = local(cx, cz, rot, -0.24 + (c % 3) * 0.24, -0.15);
              put('parkAraba', x, z, rot, 1, base + 0.03 + Math.floor(c / 3) * 0.17, tint(c));
            }
          }
          break;
        }
        case 'cali': {
          put('caliOrta', cx, cz);
          DIRS.forEach(([di, dj], d) => { if (w.inBounds(i + di, j + dj) && w.susta(k + di + dj * N, 'cali')) put('caliKol', cx, cz, -d * Math.PI / 2); });
          break;
        }
        case 'ahsapCit': case 'tasDuvar': {
          // Aynı türden komşuya bağlanır ve eğimi izler; tek başına duran iki yana uzanır (döndürünce öbür yöne)
          const [orta, kol] = kind === 'ahsapCit' ? ['citDirek', 'citKol'] as const : ['duvarOrta', 'duvarKol'] as const;
          const bag = DIRS.map(([di, dj]) => w.inBounds(i + di, j + dj) && w.susta(k + di + dj * N, kind)), tek = !bag.some(Boolean), y = yer(cx, cz);
          put(orta, cx, cz);
          DIRS.forEach(([di, dj], d) => {
            if (!(tek ? (d + rot) % 2 === 0 : bag[d])) return;
            const uc = yer(cx + di / 2, cz + dj / 2) - y;
            const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(di, uc * 2, dj), new THREE.Vector3(0, 1, 0), new THREE.Vector3(-dj, 0, di)).setPosition(cx, y, cz);
            (list.get(kol) ?? list.set(kol, []).get(kol)!).push({ m });
          });
          break;
        }
        case 'bank': case 'lamba': {
          if (kd) {
            // Kordonda: fener su kenarında, bank arkada denize bakar. Döndürünce çeyrek tur döner.
            const o = kind === 'lamba' ? KORDON.yari - 0.2 : -(KORDON.yari - 0.22), x = cx + kd.nx * o, z = cz + kd.nz * o, f = Math.atan2(kd.nx, kd.nz) + extra;
            if (kind === 'lamba') { for (const m of ['lambaDirek', 'lambaBas', 'isik'] as const) put(m, x, z, f + Math.PI / 2); break; }
            const n = ekMi ? 1 : Math.min(2, w.clumps(k));
            for (let c = 0; c < n; c++) put('bank', x - kd.nz * (n > 1 ? c - 0.5 : 0) * 0.5, z + kd.nx * (n > 1 ? c - 0.5 : 0) * 0.5, f, BANK_OLCEK);
            break;
          }
          // Patikanın üstündeyse kenara; yanında yol/patika varsa o kenara, ona bakarak
          // Patikada: kenara, patikaya bakarak. Döndürünce başka kenara geçer.
          const d0 = onPath ? 3 : faceTo(i, j);
          const d = ekMi ? ekYon(i, j) : d0 < 0 && !rot ? -1 : (Math.max(d0, 0) + rot) % 4;
          // Ormanda açılan yer karenin ortasıdır
          const off = onPath ? 0.4 : w.agacVar(k) ? 0 : 0.32;
          const [di, dj] = d >= 0 ? DIRS[d] : [0, 0];
          const teras = w.ground[k] === TERAS_NO;
          const [x, z] = teras ? terasSus(i, j, d) : [cx + di * off, cz + dj * off];
          // Model +z'ye bakar; d yönüne döndür (lambada kol yola uzansın: kol +x'te). Patikada içe baksın.
          const face = d < 0 ? 0 : onPath ? Math.atan2(-di, -dj) : Math.atan2(di, dj);
          if (kind === 'bank') {
            const two = !ekMi && w.clumps(k) > 1;
            const [ux, uz] = d >= 0 ? [di, dj] : [0, 1];
            if (!two) put('bank', x, z, face, BANK_OLCEK);
            else if (teras) { put('bank', x, z, face, BANK_OLCEK); put('bank', ...terasYer(w, cx - ux * 0.25, cz - uz * 0.25, [[x, z]]), face + Math.PI, BANK_OLCEK); }
            else if (onPath) {
              // Patikanın iki kenarında karşılıklı
              put('bank', x, z, face, BANK_OLCEK);
              put('bank', cx - ux * off, cz - uz * off, face + Math.PI, BANK_OLCEK);
            } else {
              // Düzlükte yüz yüze iki bank (sohbet köşesi)
              put('bank', cx + ux * 0.2, cz + uz * 0.2, Math.atan2(-ux, -uz), BANK_OLCEK);
              put('bank', cx - ux * 0.2, cz - uz * 0.2, Math.atan2(ux, uz), BANK_OLCEK);
            }
          } else {
            const arm = face - Math.PI / 2;
            put('lambaDirek', x, z, arm); put('lambaBas', x, z, arm); put('isik', x, z, arm);
          }
          break;
        }
        case 'simit': {
          // Patikada kenarda durur, patikaya bakar; başka yerde yola, patikaya ya da meydana döner. Döndürünce yön değişir.
          const d = onPath ? patikaKenari(w, i, j) : (Math.max(faceTo(i, j), 0) + rot) % 4, [di, dj] = DIRS[d], off = onPath ? 0.33 : 0.08;
          const x = cx + di * off, z = cz + dj * off, yon = onPath ? Math.atan2(-di, -dj) : Math.atan2(di, dj), y = yer(x, z);
          put('simitTezgah', x, z, yon, 1, y); put('simitci', x, z, yon, 1, y);
          // Bir ya da iki müşteri; patikada yol açık kalsın diye tek ve kenarda
          for (let c = 0; c < (onPath || h < 0.4 ? 1 : 2); c++) {
            const [mx, mz] = local(x, z, yon, onPath ? -0.2 : -0.07 + c * 0.13, onPath ? 0.03 : 0.17 + c * 0.03);
            put('simitMusteri', mx, mz, yon + (onPath ? Math.PI / 2 : Math.PI + (c ? -0.3 : 0.25)));
          }
          break;
        }
        case 'kestane': {
          // Simit tezgâhıyla aynı yerleşim; kestaneci solda, müşteri sağda durur
          const d = onPath ? patikaKenari(w, i, j) : (Math.max(faceTo(i, j), 0) + rot) % 4, [di, dj] = DIRS[d], off = onPath ? 0.33 : 0.08;
          const x = cx + di * off, z = cz + dj * off, yon = onPath ? Math.atan2(-di, -dj) : Math.atan2(di, dj), y = yer(x, z);
          for (const m of ['kestaneTezgah', 'kestaneler', 'misirlar', 'koz', 'kozIsik', 'kestaneci'] as const) put(m, x, z, yon, 1, y);
          const [ux, uz] = local(x, z, yon, MANGAL.x, 0);
          for (let c = 0; c < DUMAN.adet; c++) { put('duman', ux, uz); this.dumanlar.push({ x: ux, y: y + MANGAL.y, z: uz, evre: h }); }
          for (let c = 0; c < (onPath || h < 0.4 ? 1 : 2); c++) {
            const [mx, mz] = local(x, z, yon, onPath ? 0.24 : 0.02 + c * 0.12, onPath ? 0.03 : 0.17 + c * 0.03);
            put('kestaneMusteri', mx, mz, yon + (onPath ? -Math.PI / 2 : Math.PI + (c ? 0.3 : -0.2)));
          }
          break;
        }
        case 'balikEkmek': {
          const l = tekneKiyilari(w, k), [di, dj] = l.length ? l[rot % l.length] : [0, 1], su = t.waterLevel;
          const zemin = (x: number, z: number) => { const a = Math.floor(x), b = Math.floor(z); return Math.max(w.inBounds(a, b) && w.roads[w.idx(a, b)] ? deckHeightAt(t, x, z) + 0.06 : surfaceY(t, x, z), tasUst(x, z)); };
          const acik = !w.inBounds(i - di, j - dj) || tileAt(t, i - di, j - dj) === Tile.Water;
          const mx = i + 0.5, mz = j + 0.5, { c, nx, nz, musteri } = yanas(zemin, su, mx, mz, di, dj, acik), yon = Math.atan2(nx, nz);
          // Tek kıyı varsa ↻ tekneyi ters bağlar
          const ters = l.length < 2 ? rot % 2 : Math.floor(rot / l.length) % 2, x = mx + nx * c, z = mz + nz * c;
          const durus = (r: number) => new THREE.Matrix4().makeRotationY(r).setPosition(x, su, z), m = durus(yon + ters * Math.PI), usta = durus(yon);
          for (const [ad, mat] of [['balikTekne', m], ['balikFener', m], ['balikUsta', usta]] as const) (list.get(ad) ?? list.set(ad, []).get(ad)!).push({ m: mat, c: undefined });
          this.tekneler.push({ m, usta, ph: h * 6.3 });
          const [ux, uz] = local(x, z, yon + ters * Math.PI, TEKNE.mangal.x, 0);
          for (let q = 0; q < DUMAN.adet; q++) { put('duman', ux, uz); this.dumanlar.push({ x: ux, y: su + TEKNE.mangal.y, z: uz, evre: h }); }
          for (const y of h < 0.5 ? [0.07] : [0.07, 0.17]) {
            const q = l.length ? musteri(y) : null;
            if (!q || !w.inBounds(Math.floor(q[0]), Math.floor(q[1])) || w.buildingAt(Math.floor(q[0]), Math.floor(q[1]))) continue;
            put('balikMusteri', q[0], q[1], yon + Math.PI + (y > 0.1 ? 0.4 : 0), 1, zemin(q[0], q[1]));
          }
          break;
        }
        case 'cayBahcesi': {
          // Yanında kordon varsa ona (denize), yoksa yola ya da patikaya bakar
          const kor = DIRS.findIndex(([a, b]) => w.inBounds(i + a, j + b) && w.ground[w.idx(i + a, j + b)] === KORDON_NO);
          const d = kor >= 0 ? kor : faceTo(i, j), yon = (d >= 0 ? Math.atan2(DIRS[d][0], DIRS[d][1]) : 0) + extra;
          // Kordonun bankı masaya değmesin: bahçe biraz geriye oturur (yayalar bu karede yürümez)
          const [gx, gz] = kor >= 0 && !w.ground[k] ? [cx - DIRS[kor][0] * 0.1, cz - DIRS[kor][1] * 0.1] : [cx, cz];
          const y = Math.max(...[-1, 1].flatMap((a) => [-1, 1].map((b) => yer(gx + a * CAY_SEKI, gz + b * CAY_SEKI))), yer(gx, gz)) + 0.004;
          for (const m of ['cayBahcesi', 'cayYaprak', 'cayAmpul', 'cayKisi'] as const) put(m, gx, gz, yon, 1, y);
          put('isik', gx, gz, 0, 1.1, y);
          break;
        }
        case 'kediEvi': { const e = kediEviYeri(w, i, j); put('kediEvi', e.x, e.z, e.yon); break; }
        case 'cesme': put('cesme', cx, cz, extra); break;
        case 'toplanma': { // yola baksın; meydanın ortasındaysa ilk açılıştaki kameraya
          const d = faceTo(i, j);
          put('toplanma', cx, cz, (d >= 0 ? Math.atan2(DIRS[d][0], DIRS[d][1]) : Math.PI / 4) + extra);
          break;
        }
        case 'oyun': put('oyun', cx, cz, Math.floor(h * 4) * Math.PI / 2 + extra); break;
        case 'kafe': {
          // Kafe yola ya da suya baksın (masalar önde)
          const d = faceTo(i, j);
          put('kafe', cx, cz, (d >= 0 ? Math.atan2(DIRS[d][0], DIRS[d][1]) : Math.floor(h * 4) * Math.PI / 2) + extra);
          break;
        }
      }
    }
    {
      const kay = this.world.cag === '1900' ? 0 : 0.1, v = new THREE.Vector3();
      const yer = (list.get('isik') ?? []).flatMap((x) => v.set(kay, 0, 0).applyMatrix4(x.m).toArray());
      if (yer.length !== this.lambaYer.length || yer.some((q, n) => q !== this.lambaYer[n])) { this.lambaYer = yer; this.lambaKok = (list.get('isik') ?? []).flatMap((x) => [x.m.elements[12], x.m.elements[14]]); this.lambaDegisti = true; }
    }
    this.yerler.cesme = (list.get('cesme') ?? []).map((x) => x.m);
    this.yerler.oyun = (list.get('oyun') ?? []).map((x) => x.m);
    for (const m of [...MODELS, ...AYRINTI]) {
      const mats = list.get(m) ?? [];
      let mesh = this.meshes.get(m);
      if (mesh && mesh.instanceMatrix.count < mats.length) { this.group.remove(mesh); mesh.dispose(); mesh = undefined; }
      if (!mesh) {
        if (!mats.length) continue;
        const cap = Math.max(32, mats.length * 2);
        const mat = m === 'lambaBas' || m === 'cayAmpul' || m === 'balikFener' ? this.headMat : m === 'koz' ? this.kozMat : m === 'kozIsik' ? this.kozIsikMat : m === 'duman' ? this.dumanMat : m === 'isik' ? this.glowMat : YAPRAK.has(m) ? this.yaprakMat : this.mat;
        const yakin = m === 'cesme' && PARK_MODEL.cesme ? cesmeYakin : m === 'oyun' && PARK_MODEL.oyun ? oyunYakin : null;
        if (yakin && !this.bicim.has(m)) this.bicim.set(m, { yakin: yakin(), uzak: model(m) });
        const b = this.bicim.get(m);
        mesh = new THREE.InstancedMesh(b ? (this.binaUzak ? b.uzak : b.yakin) : model(m, this.world.cag === '1900'), mat, cap);
        mesh.castShadow = m !== 'isik' && m !== 'lambaBas' && m !== 'cayAmpul' && m !== 'balikFener' && m !== 'koz' && m !== 'kozIsik' && m !== 'duman';
        mesh.receiveShadow = m !== 'isik';
        mesh.frustumCulled = false;
        this.meshes.set(m, mesh);
        this.group.add(mesh);
      }
      const tinted = mats.some((x) => x.c);
      mats.forEach((x, n) => { mesh!.setMatrixAt(n, x.m); if (tinted) mesh!.setColorAt(n, x.c ?? WHITE); });
      mesh.count = mats.length;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      if (!SUS_ELEME.acik || OYNAR.has(m)) { this.suzgec.delete(m); continue; }
      let f = this.suzgec.get(m);
      if (f?.mesh !== mesh) this.suzgec.set(m, f = new Suzgec(mesh));
      f!.yakala(mats.length);
    }
  }

  dispose(): void {
    for (const m of this.meshes.values()) { m.geometry.dispose(); m.dispose(); }
    for (const b of this.bicim.values()) { b.yakin.dispose(); b.uzak.dispose(); }
    this.groundMesh.geometry.dispose(); this.zebraMesh.geometry.dispose();
    this.mat.dispose(); this.yaprakMat.dispose(); this.headMat.dispose(); this.glowMat.dispose();
  }
}
