import type { OlayTuru } from './olaylar';
import type { Yas } from './yas';

/**
 * Görev Merkezi (SORULAR 160): hazır şehirde çocuk ekipleri yönetir. Çağrıyı dinler, doğru ekibi seçer,
 * kaç ekip gerektiğine ve hangi yoldan gidileceğine karar verir. Geç kalmanın cezası yok, yalnızca yıldızı var.
 */
export type Siddet = 1 | 2 | 3;

/** Çağrılar: `haber` çağrıdan önceki sakin arada gelir (hangi ekip hazır beklesin?). Her şiddetin ihbarı ayrı cümle. Çocuk büyüklüğü ihbardan anlar (sayı ele verilmez). */
export const CAGRILAR: { tur: OlayTuru; haber: string; ihbar: [string, string, string]; /** Her ekip ayrı işle ilgilenir (ihbar böyle söyler); ötekilerde ekipler tek işi bölüşür. */ ayri?: true; }[] = [
  { tur: 'yangin', haber: 'Hava çok kuru, rüzgâr da esiyor. Yangın çıkabilir.', ihbar: [
    'Bir evin mutfağından biraz duman çıkıyor. Küçük bir yangın.',
    'Bir evin bütün katı yanıyor. Orta büyüklükte bir yangın.',
    'Alevler çatıya ulaştı, duman uzaktan görünüyor. Büyük bir yangın! Herkes dışarı çıktı.'] },
  { tur: 'hastalik', ayri: true, haber: 'Bu hafta grip yayılıyor. Hastalanan olabilir.', ihbar: [
    'Bir komşumuzun ateşi çıktı. Ambulans bekliyor.',
    'İki komşumuz birden hastalandı. Her hastaya bir ambulans gerekir.',
    'Üç komşumuz birden hastalandı. Her hastaya bir ambulans gerekir.'] },
  { tur: 'sizinti', haber: 'Eski borular zorlanıyor. Bir yerde su sızabilir.', ihbar: [
    'Bir boru damla damla sızdırıyor. Küçük bir iş.',
    'Bir boru çatladı, su kaldırımı kapladı. Orta büyüklükte bir iş.',
    'Büyük bir boru patladı, su bütün sokağa yayıldı. Büyük bir iş!'] },
  { tur: 'kedi', ayri: true, haber: 'Bugün çok kedi sokağa çıkmış. Biri kaybolabilir.', ihbar: [
    'Bir kedi kayboldu. Tek bir sokakta aranacak.',
    'Bir kedi kayboldu. İki ayrı sokakta görülmüş, her sokağa bir ekip gerekir.',
    'Bir kedi kayboldu. Üç ayrı sokakta görülmüş, her sokağa bir ekip gerekir.'] },
  { tur: 'yavru', ayri: true, haber: 'Hava soğudu. Sokakta üşüyen yavru köpekler olabilir.', ihbar: [
    'Bir yavru köpek sokakta üşüyor.',
    'İki yavru köpek sokakta üşüyor. Her ekip bir yavru taşır.',
    'Üç yavru köpek sokakta üşüyor. Her ekip bir yavru taşır.'] },
];

export const MERKEZ = {
  enCokEkip: 3,
  /** Bir birim iş, bir ekiple (sn). İş = şiddet × birim; ekipler birlikte çalışır. */
  isBirim: 14,
  /** Hedef sürenin düşünme payı (sn). */
  dusunme: { kucuk: 40, orta: 40, buyuk: 32 } as Record<Yas, number>,
  /** Yolun yıldızı: en hızlı yoldan en çok bu kadar geç. */
  yolPay: 1.1,
  /** Çağrı yeri: iki yolun farkı en az bu oran, ikinci yol en az bu kadar başka. */
  enAzFark: 1.12, enAzBaska: 0.3,
  /** Çağrı yeri: en hızlı yol bu sınırlar içinde (sn). */
  yolSn: { kucuk: [7, 20], orta: [7, 28], buyuk: [7, 32] } as Record<Yas, [number, number]>,
  /** Aynı merkezden peş peşe çıkan araçların arası (sn). */
  aralik: 0.9,
  /** Vardiya: her sakin aradan sonra birlikte gelen çağrı sayısı (yaş büyüdükçe sonlara doğru üst üste gelir). */
  dalga: { kucuk: [1, 1, 1, 1], orta: [1, 1, 2], buyuk: [1, 1, 3] } as Record<Yas, number[]>,
  /** Aynı dalgadaki çağrıların arası (sn, en az ve en çok) ve sıra bekleyen çağrının hedefine eklenen süre (sn, süren her çağrı için). */
  dalgaAra: [10, 16], esPay: 12,
  /** Birlikte süren çağrılar en az bu kadar kare ayrı yerde. */
  uzak: 8,
  /** Çağrılar arası sakin süre (sn, en az ve en çok) ve vardiyanın başındaki. */
  ara: [20, 40], ilkAra: 15,
  /** Karne başlığı: toplam yıldızın en az bu payı. */
  karne: { harika: 0.83, iyi: 0.55 },
};

/** Ambulans sahnesi (SORULAR 219): bölümlerin bittiği saniye (toplam `MERKEZ.isBirim`). `ara` araçların arası, `kenar` yol ortasından kaldırım kenarı. */
/** `bulvar`: iki şeritli yolda kaldırıma daha yakın durulur, yanından iki şerit geçer. */
export const SAHNE = { park: 1.4, ekip: 2.8, sedye: 4.2, git: 6, yat: 7.4, don: 9.6, al: 11.2, bin: 12.6, ara: 0.8, kenar: 0.29, bulvar: 0.37 };
/** Birlikte çalışılan sahneler (yangın, sızıntı): ekip iner, işin başına yürür, iş biterken toplanır (sn). */
export const ORTAK = { in: 1.4, bas: 3.8, topla: 2.4 };

/** Olay yerinde el kol hareketi ve alet (SORULAR 249). `acik: false` eski sallanmaya döner. */
export const HAREKET = { acik: true };

/** Okunan cümleler. */
export const MERKEZ_METIN = {
  ekipSor: 'Hangi ekip gitsin?',
  yanlisEkip: 'Bu iş başka bir ekibin. İhbarı bir daha dinle.',
  kacEkip: 'Kaç ekip gitsin?',
  yolSec: 'Hangi yoldan gidelim?',
  yolCiz: 'Yuvarlaklara sırayla dokun, yolu seç. Geniş yolda daha hızlı gidilir.',
  /** Yarım bırakılan yol (SORULAR 220). */
  yolBirak: 'İstediğin yerde bırakabilirsin. Kalanını ekip en kısa yoldan gider.',
  sayiEksik: 'Önce kaç ekip gideceğini seç.',
  yolEksik: 'Önce yola dokun. Ekip nereden gideceğini bilsin.',
  yolHazir: 'Yol olay yerine ulaştı. Ekibi gönderebilirsin.',
  gidilmez: 'Oradan geçilemiyor. Başka bir yola dokun.',
  yolda: 'Ekipler yola çıktı.',
  /** Ekip varınca: ne yapıyor? */
  isBasi: {
    hastalik: 'Görevliler hastayı sedyeyle ambulansa alıyor.', yangin: 'İtfaiyeciler hortumla su sıkıyor.', sizinti: 'Tamirciler kırık boruyu değiştiriyor.',
    kedi: 'Polisler sokakta kediyi arıyor.', yavru: 'Veteriner yavruyu battaniyeye sarıyor.',
  } as Partial<Record<OlayTuru, string>>,
  bekler: { hastalik: 'Bir hasta daha bekliyor. Destek gönderebilirsin.', kedi: 'Aranacak bir sokak daha var. Destek gönderebilirsin.', yavru: 'Bir yavru daha bekliyor. Destek gönderebilirsin.' } as Partial<Record<OlayTuru, string>>,
  azEkip: 'Bu iş bu kadar ekibe büyük geldi. Destek gönderebilirsin.',
  destek: 'Destek ekibi yola çıktı.',
  bitti: 'Görev tamam!',
  yolIyi: 'Yolu çok iyi seçtin.',
  yolUzun: 'Mavi yol daha hızlıydı.',
  ekipIyi: 'Ekip sayısı tam yerinde.',
  ekipAz: 'Bu işe daha çok ekip gerekirdi.',
  ekipCok: 'Daha az ekip yeterdi. Boşta kalan ekip başka çağrıya gidebilir.',
  sureIyi: 'Zamanında yetiştin.',
  sureGec: 'Biraz uzun sürdü. Bir dahakine daha çabuk karar verebilirsin.',
  basla: 'Vardiya başlıyor. Şehir şimdilik sakin.',
  ara: 'Şehir sakin. Etrafa bakabilirsin.',
  hazirla: 'İstersen bir ekibi yolda hazır beklet.',
  hazirYer: 'Şimdi yola dokun. Ekip orada beklesin.',
  hazirGidiyor: 'Ekip yerine gidiyor, orada bekleyecek.',
  hazirIyi: 'Hazır bekleyen ekip yolu kısalttı.',
  coklu: 'Bu kez çağrılar üst üste gelebilir. Önce hangisine bakacağına sen karar ver.',
  birDaha: 'Bir çağrı daha geldi. Sırayla ilgilenebilirsin.',
  siradaki: 'Öteki çağrı seni bekliyor.',
  karne: { harika: 'Harika bir vardiya!', iyi: 'Çok iyi bir vardiya!', baslangic: 'Güzel bir başlangıç!' },
  guclu: { yol: 'En iyi olduğun şey yol seçmek.', ekip: 'En iyi olduğun şey ekip sayısını bilmek.', sure: 'En iyi olduğun şey çabuk karar vermek.' },
  oneri: { yol: 'Gelecek vardiyada geniş yollara dikkat et.', ekip: 'Gelecek vardiyada ihbarı dikkatle dinle, kaç ekip gerektiğini söylüyor.', sure: 'Gelecek vardiyada bir ekibi hazır beklet, daha çabuk varır.' },
  hepsi: 'Bütün yıldızları topladın!',
};

/** Yalnızca ekranda. */
export const MERKEZ_KART = {
  baslik: '🚨 Görev Merkezi',
  cagri: (n: number) => `${n}. çağrı`, sayac: (n: number, t: number, birlikte = 1) => `Çağrı ${birlikte > 1 ? `${n}-${n + birlikte - 1}` : n} / ${t}`,
  hal: { ekip: 'bekliyor', yol: 'bekliyor', yolda: 'yolda', is: 'çalışıyor', bitti: 'bitti' },
  yol: (n: number) => `${n}. yol`,
  gonder: 'Gönder', geri: '↩️ Geri', bastan: 'Baştan', destek: '➕ Destek gönder', devam: 'Devam ▶', hemen: 'Çağrı hemen gelsin ▶', yeni: 'Yeni vardiya', karne: 'Vardiya karnesi', bekliyor: 'hazır bekliyor', gidiyor: 'yerine gidiyor',
  giris: 'Görev Modu', girisAlt: 'Hazır şehirde ekipleri sen yönet', enIyi: (n: number) => `En iyi vardiyan: ${n} ⭐`, rekor: 'Yeni rekor!', kazanc: (n: number) => `${Math.round(n)} sn kazandın`, cik: 'Çık',
  kamera: '🎥 Kameradan izle', sehir: '🗺️ Şehre dön', canli: 'Canlı kamera', pencereBos: 'Kamera hazır, ekip bekleniyor', buyut: '🔍 Büyüt',
  bolum: {
    hastalik: ['Görevliler araçtan iniyor', 'Sedye hastaya götürülüyor', 'Hasta sedyeye yatıyor', 'Hasta ambulansa taşınıyor', 'Hasta ambulansta'],
    yangin: ['İtfaiyeciler iniyor', 'Hortum açılıyor', 'Yangına su sıkılıyor', 'Alevler küçülüyor', 'Hortum toplanıyor'],
    sizinti: ['Tamirciler iniyor', 'Dubalar konuyor', 'Kırık boru sökülüyor', 'Yeni boru takılıyor', 'Aletler toplanıyor'],
    kedi: ['Polisler araçtan iniyor', 'Sokak aranıyor', 'Çalıların arasına bakılıyor', 'Kedi sahibine gidiyor', 'Ekip araca biniyor'],
    kediYok: ['Polisler araçtan iniyor', 'Sokak aranıyor', 'Çalıların arasına bakılıyor', 'Kedi bu sokakta yok', 'Ekip araca biniyor'],
    yavru: ['Veteriner araçtan iniyor', 'Veteriner yavruya yaklaşıyor', 'Yavru battaniyeye sarılıyor', 'Yavru araca taşınıyor', 'Yavru sıcacık araçta'],
  } as Record<string, string[]>,
  hedef: 'Hedef süre', dinle: 'Dinle',
  satir: { yol: '🗺️ Yol', ekip: '👥 Ekip', sure: '⏱️ Süre', hazir: '🅿️ Hazırlık' },
  sn: (n: number) => `${Math.round(n)} sn`,
  yolda: (n: number) => (n > 1 ? `${n} ekip yolda` : 'Ekip yolda'),
  is: (n: number) => (n > 1 ? `${n} ekip çalışıyor` : 'Ekip çalışıyor'),
  yildiz: (n: number) => `${n} yıldız`,
};
/** Kendi şehrindeki olaylarda aynı sahne (SORULAR 221): çocuk yardım edince iş bu kadar hızlanır; yer gösterilince kamera bu kadar yaklaşır. `acik: false` özelliği kaldırır, olaylar eski hâline döner. */
export const SEHIR_SAHNE = { acik: true, yardimHiz: 1.5, kamera: 7 };
/**
 * Kendi şehrinde “Ekipleri ben yöneteyim” (Görev Merkezi 4. adım). `acik: false` özelliği ve ayarını kaldırır.
 * Süreler gerçek saniye: ilk (seçenek açılınca ilk çağrı), acilis (şehir yüklenince), ara (iki çağrı arası), sabir (bakılmayan çağrıda ekip kendisi gider), tekrar (yer bulunamazsa).
 * yolSn: en hızlı yolun sınırı; deneme: denenen bina. Kedi yok: kendi şehrinde pati izi oyunu var (SORULAR 208).
 */
export const YONET = { acik: true, turler: ['yangin', 'hastalik', 'sizinti', 'yavru'] as OlayTuru[], ilk: 12, acilis: [60, 120], ara: [110, 160], sabir: 45, tekrar: 30, yolSn: [5, 40] as [number, number], deneme: 40 };
/** Okunan cümle: haberde olayın adından sonra. */
export const YONET_METIN = { cagri: 'Bu çağrıyı sen yönet! Simgeye dokun.' };
/** Yalnızca ekranda. */
export const YONET_KART = {
  baslik: 'Ekipler', ad: { acik: '🚨 Ben yöneteyim', kapali: '🤖 Kendileri gitsin' }, kapat: 'Kapat', tamam: 'Tamam', odul: '💛 Mahalle bugün daha mutlu',
  aciklama: { acik: 'Birkaç dakikada bir çağrı gelir: ekibi, sayısını ve yolunu sen seçersin. Bakmazsan ekip kendisi gider.', kapali: 'Olaylara ekipler kendiliğinden gider. İstersen bazılarını sen yönetebilirsin.' },
};
/**
 * Kontrol odası (SORULAR 219, 3. adım): koyu çerçeve ve bilgisayarda küçük canlı pencere. `acik: false` ikisini, `pencere: false` yalnızca pencereyi kaldırır.
 * kare: pencerenin saniyedeki görüntüsü; enAz: ekran boyu (piksel); acFps/kapaFps: pencerenin açılması için gereken ve kapanacağı kare hızı; olcum, isin: saniye.
 */
export const MERKEZ_ODA = { acik: true, pencere: true, kare: 10, enAzEn: 1100, enAzBoy: 600, acFps: 45, kapaFps: 36, olcum: 2, isin: 1.5, deneme: 5 };
