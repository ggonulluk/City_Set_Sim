import type { MapType } from './haritalar';
import type { Cag } from './binalar';
import type { Kapsam } from './hizmetler';
import type { Yas } from './yas';
import { FIRTINA } from './firtina';
import { KORDON } from './kordon';

/**
 * Süs öğeleri (Peyzaj 5b): tek kareye konan küçük güzellikler.
 * Çevresine az ama toplanan bir katkı verir; parkın yerini tutmaz, onu tamamlar (sınır: SUS_SINIR).
 */
export type SusId = 'lamba' | 'bank' | 'cicek' | 'cali' | 'susAgaci' | 'cesme' | 'oyun' | 'kafe' | 'meydan' | 'kiyi' | 'plaj' | 'gecit' | 'otopark' | 'katliOtopark' | 'yolLambasi' | 'simit' | 'kediEvi' | 'kiyiSeti' | 'kestane' | 'kordon' | 'kordonSade' | 'cayBahcesi' | 'balikEkmek' | 'ahsapCit' | 'tasDuvar' | 'teras' | 'toplanma';
/** Sıra kayıtta saklanır: yeni öğe hep sona eklenir (düğme sırası SUS_DUGME). */
export const SUS_SIRASI: SusId[] = ['cicek', 'susAgaci', 'cali', 'bank', 'lamba', 'cesme', 'oyun', 'kafe', 'meydan', 'kiyi', 'plaj', 'gecit', 'otopark', 'katliOtopark', 'yolLambasi', 'simit', 'kediEvi', 'kiyiSeti', 'kestane', 'kordon', 'kordonSade', 'cayBahcesi', 'balikEkmek', 'ahsapCit', 'tasDuvar', 'teras', 'toplanma'];
/** Süs çubuğundaki sıra. Yaya geçidi Yol aracında (Not 20). */
export const SUS_DUGME: SusId[] = ['cicek', 'susAgaci', 'cali', 'ahsapCit', 'tasDuvar', 'teras', 'bank', 'yolLambasi', 'lamba', 'meydan', 'cesme', 'oyun', 'toplanma', 'kordon', 'kordonSade', 'kiyi', 'plaj', 'kiyiSeti', 'kafe', 'otopark', 'katliOtopark'];
/** Süs çubuğundaki gruplar (telefonda sekme, bilgisayarda başlık). Haritaya özgü nesneler gelince kendi grubuna yazılır; öğesi görünmeyen grup gizlenir. */
export const SUS_GRUPLARI: { ad: string; kisa: string; idler: SusId[] }[] = [
  { ad: '🌷 Süsler', kisa: 'Süsler', idler: SUS_DUGME },
  { ad: '🥯 Sokak', kisa: 'Sokak', idler: ['simit', 'kestane', 'cayBahcesi', 'kediEvi'] },
  { ad: '🌉 İstanbul', kisa: 'İstanbul', idler: ['balikEkmek'] },
];
/** Sokak nesneleri (SORULAR 245, 268). `acik: false` düğmeleri gizler, kurulmuş olanlar şehirde kalır; `hepsi: false` eskisi gibi yalnızca İstanbul haritasında. */
export const SOKAK_SUS = { acik: true, hepsi: true };
export const sokakMi = (id: SusId): boolean => id === 'simit' || id === 'kestane' || id === 'kediEvi' || id === 'cayBahcesi';
/** Bu süs bu haritaya konabilir mi (düğme ve kural ortak). */
export const susHaritada = (id: SusId, map?: MapType): boolean => {
  const l = SUSLAR[id].harita ?? (sokakMi(id) && !SOKAK_SUS.hepsi ? ['istanbul'] : null);
  return !l || (!!map && (l as MapType[]).includes(map));
};
/** Simitçi ve müşterileri bu saatler arasında tezgâhın başında (yağmurda ve gece yok; yalnızca görüntü). */
export const SIMIT = { bas: 7, son: 20 };
/** Kestaneci bu saatler arasında tezgâhın başında; `kis` aylarında (AYLAR sırası: ekim-mart) kestane, öteki aylarda közde mısır (yalnızca görüntü). */
export const KESTANE = { bas: 10, son: 22, kis: [7, 8, 9, 10, 11, 0] };
/** İstanbul'a özgü nesneler (SORULAR 273). `acik: false` düğmeyi gizler, kurulmuş tekne şehirde kalır. */
export const ISTANBUL_SUS = { acik: true };
/** Balık ekmek teknesi: ustalar ve müşteriler bu saatlerde (yağmurda yok). Dumanı kestaneciyle ortak çizilir, saatleri aynı olmalı. */
export const BALIK_EKMEK = { bas: 10, son: 22 };
/** Okunan cümle: tekne neden konamadı. */
export const BALIK_METIN = { red: { kiyi: 'Tekne suda durur. Suyun kenarına dokun.', dolu: 'Burası dolu. Kıyıda başka bir yer seç.', yol: 'Burası vapurların ve gemilerin yolu. Kıyıda başka bir yer seç.' } };
/** Çay bahçesinde bu saatler arasında oturulur (yağmurda herkes kalkar; yalnızca görüntü). */
export const CAY_BAHCESI = { bas: 8, son: 23 };
/** Kordon düğmeleri (SORULAR 267): ikisi de aynı zemini kurar (`kordon`), `kordonSade` yalnızca taş ve fener. */
export const KORDON_SUS = (id: SusId): boolean => id === 'kordon' || id === 'kordonSade';
/** Ahşap çit ve taş duvar (SORULAR 278). `acik: false` düğmeleri gizler, kurulmuş olanlar şehirde kalır. */
export const CIT = { acik: true };
export const citMi = (id: SusId | null): boolean => id === 'ahsapCit' || id === 'tasDuvar';
/** Araya koyma (SORULAR 279): çiçek ya da süs ağacının yanına bir küçük süs; ormanda yalnızca yer açacak kadar ağaç kalkar. `acik: false` eski kural (karede tek süs, ağaçların hepsi kesilir); kurulmuş olanlar kalır. */
export const ARAYA = { acik: true };
/** Bitkinin yanına sığan küçük süsler; `cizgi` olanlar karenin ortasından geçer. */
export const kucukSus = (id: SusId | null): boolean => id === 'lamba' || id === 'bank' || cizgiSus(id);
export const cizgiSus = (id: SusId | null): boolean => id === 'cali' || citMi(id);
export const bitkiSus = (id: SusId | null): boolean => id === 'cicek' || id === 'susAgaci';
/** Taş teras (SORULAR 278). `acik: false` düğmeyi gizler, kurulmuş olanlar kalır. `basamak`: basamak boyu, `egim`: karede en az bu kadar yükseklik farkı gerekir (düz yerde basamak olmaz). */
export const TERAS = { acik: true, basamak: 0.42, egim: 0.15 };
export const TERAS_METIN = { duz: 'Teras yamaca yapılır. Eğimli bir yer seç.' };
/** Afet toplanma alanı (SORULAR 270). `acik: false` düğmeyi gizler, kurulmuş olan kalır. `yaricap`: tabelanın çevresi (5×5); `kareKisi`: açık kare başına kişi; `yol`: yürüyüş (kare); `caglar`: yeşil tabela bugünün işareti. */
export const TOPLANMA = { acik: true, yaricap: 2, kareKisi: 3, enCok: 60, enAzKare: 9, yol: 20, caglar: ['gunumuz', 'gelecek'] as Cag[] };
/** Toplanma ve tatbikat. `acik: false`: tabela durur, kimse yürümez, düğme çıkmaz. Süreler saniye; `aile`: açık kareye bir aile, `enCokAlan`: aynı anda en çok tabela. */
export const TOPLAN = { acik: true, gecikme: 4, aile: 3, aileAra: 0.3, bekle: 14, enCok: 75, enCokAlan: 5 };
/** Okunan cümleler: sarsıntı ve tatbikat. */
export const TOPLAN_METIN = {
  basladi: 'Aileler toplanma alanına yürüyor.',
  bitti: 'Her şey yolunda. Herkes evine dönüyor.',
  tatbikat: 'Tatbikat başladı! Aileler toplanma alanına yürüyor.',
  tatbikatBitti: 'Tatbikat bitti. Herkes toplanma alanının yolunu öğrendi.',
  bugun: 'Bugün tatbikat yapıldı. Yarın yine yapabilirsin.',
  mesgul: 'Şimdi şehirde önemli bir iş var. Tatbikatı biraz sonra yap.',
};
/** Refah kartındaki Hazırlık satırı. `acik: false`: satır, öneri ve görev çıkmaz. `ceza`: ilk sarsıntıdan sonrakilerde, alanı olmayan ev payına göre bir oyun günü; 5-8 yaşta hiç yok. `oneri`: ilk sarsıntıdan kaç saniye sonra. */
export const HAZIRLIK = { acik: true, puan: 3, ceza: 2, oneri: 7 };
export const HAZIRLIK_KART = { ad: 'Hazırlık', ikon: '🟢' };
/** Okunan cümleler: refah öğüdü ve ilk sarsıntıdaki öneri. */
export const HAZIRLIK_METIN = {
  iyi: 'Evlerin yakınında toplanma alanı var',
  kotu: 'Bazı evlerin yakınında toplanma alanı yok. Açık bir yere toplanma tabelası koy',
  oneri: 'Sarsıntıdan sonra insanlar açık bir yerde buluşmak ister. Bir toplanma alanı kuralım mı?',
};
export const TOPLAN_KART = { dugme: 'Tatbikat yap', ikon: '🏃' };
/** Okunan cümleler: tabela kurulunca. */
export const TOPLANMA_METIN = {
  dar: 'Burası dar. Çevresi daha açık bir yer seç.',
  evYok: 'Buraya yürüyerek gelebilen ev yok. Evlerin yakınına, yolun kenarına koy.',
  hazir: 'Toplanma alanı hazır. Yakındaki aileler nerede buluşacağını biliyor.',
};
/** Seçim kartındaki satır (yalnızca ekranda). */
export const toplanmaKart = (kare: number, ev: number): string => `🟩 ${kare} boş kare · 🏠 ${ev} ev yürüyerek gelir`;
/** Bu haritada süs düğmesi görünür mü. */
export const susVar = (id: SusId, map?: MapType, yas?: Yas, cag?: Cag): boolean => (!KORDON_SUS(id) || KORDON.acik) && (!SUSLAR[id].yaslar || (FIRTINA.acik && FIRTINA.su.acik && FIRTINA.onlem.acik && !!yas && SUSLAR[id].yaslar!.includes(yas)))
  && susHaritada(id, map) && (SOKAK_SUS.acik || !sokakMi(id)) && (ISTANBUL_SUS.acik || id !== 'balikEkmek') && (CIT.acik || !citMi(id)) && (TERAS.acik || id !== 'teras') && (id !== 'toplanma' || (TOPLANMA.acik && (!cag || TOPLANMA.caglar.includes(cag))));

/** Bir karedeki en çok çiçek ya da ağaç öbeği. */
export const OBEK_EN_COK = 4;
/** Bu süste bir karede en çok kaç öbek olur. */
export const obekSiniri = (s: Sus): number => s.enCok ?? OBEK_EN_COK;
/** Süs fırçası: 0 tek tek (dokun ya da sürükle, kare başına bir öbek), 1 seyrek alan, 2 sık alan. */
export const SUS_FIRCA = { seyrekPay: 0.45, sik: 3 } as const;

/** Gerçekçi renkler (tohumlu rastgele seçilir). */
export const CICEK_RENK = ['#e0283c', '#ffd21f', '#9b7fd4', '#fbfbf6', '#f58fb0', '#ff8c1a', '#d6336c', '#6a8ee8'];
export const AGAC_RENK = ['#ffb7c9', '#f6f1ee', '#c45ab3', '#f3d34a', '#d1452b', '#ff9fb8', '#b79cf0'];

export interface Sus {
  ad: string;
  ikon: string;
  fiyat: number;
  /** Kapsam türü → [yarıçap (kare), güç]. Aynı yerdeki süslerin katkısı toplanır. */
  kapsam: Partial<Record<Kapsam, [number, number]>>;
  /** Patika üstüne de konabilir (kenarına yerleşir). */
  yolda?: boolean;
  /** 'zemin': karenin yer kaplaması (üstüne süs konabilir); 'yol': yol karesine (yaya geçidi); 'kaldirim': yolun kaldırımına (yol lambası); 'set': kıyı karesinin su kenarına, karedeki her şeyle bir arada durur. Yoksa tek karelik süs. */
  katman?: 'zemin' | 'yol' | 'kaldirim' | 'set';
  /** Sürükleyince dikdörtgen alan (yoksa hat). */
  alan?: boolean;
  /** Suya bitişik kareye konur (kıyı, plaj). */
  kiyida?: boolean;
  /** Sürüklerken kaç karede bir konur (lambalar arası boşluk). */
  aralik?: number;
  /** Karede 1-4 küçük öbek olur (çiçek, süs ağacı); boyut fırçası ile alan boyanabilir. */
  obek?: boolean;
  /** Öbekli süste bir karedeki en çok sayı (yoksa OBEK_EN_COK). Bank: 2 (karşılıklı). */
  enCok?: number;
  /** Yalnızca bu haritalarda (yoksa hepsinde). */
  harita?: MapType[];
  /** Düğmesi yalnızca bu yaşlarda (kuralı o yaşta olan öğe). */
  yaslar?: Yas[];
  ipucu: string;
}

export const SUSLAR: Record<SusId, Sus> = {
  cicek: { ad: 'Çiçek', ikon: '🌷', fiyat: 8, kapsam: { mutluluk: [3, 0.05] }, obek: true, ipucu: 'Çiçek: dokun ya da sürükle, aynı yere dokundukça çoğalır. Büyük fırçayla alanı boya' },
  susAgaci: { ad: 'Süs ağacı', ikon: '🌸', fiyat: 12, kapsam: { mutluluk: [3, 0.05] }, obek: true, ipucu: 'Süs ağacı: çiçek açan ağaç, her biri başka renkte. Büyük fırçayla bahçe yap' },
  cali: { ad: 'Çit', ikon: '🌿', fiyat: 6, kapsam: { mutluluk: [2, 0.03] }, ipucu: 'Bodur çit: bahçeleri ve parkları çevreler' },
  ahsapCit: { ad: 'Ahşap çit', ikon: '🪵', fiyat: 5, kapsam: { mutluluk: [2, 0.03] }, ipucu: 'Ahşap çit: bahçeyi ve çiftliği çevreler. Sürükle, kendiliğinden birleşir. Kapı için bir kare boş bırak' },
  tasDuvar: { ad: 'Taş duvar', ikon: '🧱', fiyat: 8, kapsam: { mutluluk: [2, 0.03] }, ipucu: 'Taş duvar: alçak bahçe duvarı. Sürükle, kendiliğinden birleşir' },
  teras: { ad: 'Taş teras', ikon: '🪜', fiyat: 15, kapsam: { mutluluk: [2, 0.03] }, katman: 'zemin', alan: true, ipucu: 'Taş teras: yamacı çimenli basamaklara çevirir. Eğimli yeri boya, üstünü çiçeklerle süsle' },
  toplanma: { ad: 'Toplanma alanı', ikon: '👪', fiyat: 40, kapsam: {}, ipucu: 'Toplanma alanı: sarsıntı bitince ailelerin buluştuğu açık yer. Evlerin yakınına, çevresi boş bir yere koy' },
  bank: { ad: 'Bank', ikon: '🪑', fiyat: 10, kapsam: { mutluluk: [2, 0.04] }, yolda: true, obek: true, enCok: 2, ipucu: 'Bank: yürüyenler oturup dinlenir. Patikaya da konur. Aynı yere bir daha dokununca karşısına ikinci bank; büyük fırçayla bank grubu' },
  lamba: { ad: 'Fener', ikon: '🏮', fiyat: 15, kapsam: { guvenlik: [3, 0.05], mutluluk: [2, 0.02] }, yolda: true, aralik: 2, ipucu: 'Bahçe feneri: patikaya, parka, istediğin yere. Patika boyunca sürükle' },
  yolLambasi: { ad: 'Yol lambası', ikon: '💡', fiyat: 15, kapsam: { guvenlik: [3, 0.05], mutluluk: [2, 0.02] }, katman: 'kaldirim', aralik: 2, ipucu: 'Yol lambası: yolun üstünde sürükle, kaldırıma düzenli dizilir. Gece yolu aydınlatır, güven verir' },
  cesme: { ad: 'Çeşme', ikon: '⛲', fiyat: 60, kapsam: { mutluluk: [5, 0.12] }, ipucu: 'Süs havuzu: meydanların ve parkların ortasına' },
  kafe: { ad: 'Kafe', ikon: '☕', fiyat: 80, kapsam: { mutluluk: [4, 0.08], ekonomi: [3, 0.05] }, ipucu: 'Kafe: masalar ve şemsiyeler. Plajın, meydanın yanına çok yakışır' },
  meydan: { ad: 'Meydan taşı', ikon: '🟫', fiyat: 4, kapsam: { mutluluk: [2, 0.015] }, katman: 'zemin', alan: true, ipucu: 'Taş döşeme: meydan ve kaldırım yap. Üstüne çeşme, bank, çiçek koyabilirsin' },
  kiyi: { ad: 'Kıyı taşı', ikon: '🪨', fiyat: 6, kapsam: { mutluluk: [2, 0.03] }, katman: 'zemin', alan: true, kiyida: true, ipucu: 'Kıyı taşı: suyun kenarına taş rıhtım. Yürüyüş yolu olur' },
  kordon: { ad: 'Kordon', ikon: '🌊', fiyat: 6, kapsam: { mutluluk: [2, 0.03] }, katman: 'zemin', alan: true, ipucu: 'Kordon: suyun kenarında sürükle, kıyıyı kendisi izler. Fener, bank, ağaç ve çiçek birlikte dizilir' },
  kordonSade: { ad: 'Sade kordon', ikon: '🏮', fiyat: 6, kapsam: { mutluluk: [2, 0.03] }, katman: 'zemin', alan: true, ipucu: 'Sade kordon: suyun kenarında sürükle, taş yol ve fener dizilir. Süslerini sen seçersin' },
  plaj: { ad: 'Plaj', ikon: '🏖️', fiyat: 10, kapsam: { mutluluk: [5, 0.06] }, katman: 'zemin', alan: true, kiyida: true, ipucu: 'Plaj: suyun kenarına kum ve şemsiye. Yazın insanlar yüzer, güneşlenir' },
  gecit: { ad: 'Yaya geçidi', ikon: '🚸', fiyat: 12, kapsam: {}, katman: 'yol', ipucu: 'Yaya geçidi: düz yolun üstüne. Rampası var: tekerlekli sandalye ve bebek arabası da güvenle geçer. Yakındaki evlerde daha çok kişi yürür' },
  otopark: { ad: 'Açık otopark', ikon: '🅿️', fiyat: 30, kapsam: { ekonomi: [3, 0.04] }, ipucu: 'Açık otopark: çizgili park yeri, arabalar park eder. Dükkânların yanına koy' },
  katliOtopark: { ad: 'Katlı otopark', ikon: '🏢', fiyat: 90, kapsam: { ekonomi: [4, 0.08] }, ipucu: 'Katlı otopark: üst üste park katları, az yerde çok araba' },
  simit: { ad: 'Simit tezgâhı', ikon: '🥯', fiyat: 40, kapsam: { mutluluk: [4, 0.08], ekonomi: [2, 0.03] }, yolda: true, ipucu: 'Simit tezgâhı: mis gibi taze simit. Meydana, iskelenin yanına ya da patikanın kenarına koy' },
  kestane: { ad: 'Kestaneci', ikon: '🌰', fiyat: 40, kapsam: { mutluluk: [4, 0.08], ekonomi: [2, 0.03] }, yolda: true, ipucu: 'Kestaneci: kışın sıcacık kestane, yazın közde mısır satar. Meydana, iskelenin yanına ya da patikanın kenarına koy' },
  cayBahcesi: { ad: 'Çay bahçesi', ikon: '🫖', fiyat: 70, kapsam: { mutluluk: [4, 0.1], ekonomi: [3, 0.04] }, ipucu: 'Çay bahçesi: çınarın gölgesinde demli çay. Parka, meydana ya da deniz kenarına koy' },
  balikEkmek: { ad: 'Balık ekmek teknesi', ikon: '🥪', fiyat: 90, kapsam: { mutluluk: [5, 0.1], ekonomi: [3, 0.05] }, harita: ['istanbul'], ipucu: 'Balık ekmek teknesi: ızgarada balık, taze ekmek. Denizin kenarına bağlanır, kordonun yanına çok yakışır' },
  kediEvi: { ad: 'Kedi evi', ikon: '🐈', fiyat: 30, kapsam: { mutluluk: [4, 0.07] }, yolda: true, ipucu: 'Kedi evi: sokak kedileri burada uyur, mama yer. Parka, meydana ya da patikanın kenarına koy' },
  kiyiSeti: { ad: 'Kıyı seti', ikon: '🧱', fiyat: 25, kapsam: {}, katman: 'set', alan: true, yaslar: ['buyuk'], ipucu: 'Kıyı seti: suyun kenarına alçak duvar. Fırtınada kıyıdaki yolu sudan korur' },
  oyun: { ad: 'Oyun alanı', ikon: '🛝', fiyat: 50, kapsam: { mutluluk: [4, 0.1] }, ipucu: 'Kaydırak ve salıncak: çocuklar oynar' },
};

/** Süslerin bir kareye verebileceği en yüksek katkı (bir hizmet binası "yeterli" düzeyine tek başına ulaşmasın diye güvenlikte düşük). */
export const SUS_SINIR: Partial<Record<Kapsam, number>> = { mutluluk: 0.3, guvenlik: 0.15, ekonomi: 0.1 };
