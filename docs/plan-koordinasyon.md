# Görev Merkezi planı (görev koordinasyon modu, SORULAR 160)

Durum: **A-E onaylandı (2026-12-25), kullanıcı ekleriyle; 1. adım yapıldı (`?merkez`, `docs/gorsel-merkez-1.png`).** Taslak: `docs/gorsel-koordinasyon-taslak.png` (deneme şehri üstüne çizildi; son hâl değil, kartlardaki yıldız ve “…” değerleri örnektir).

## Amaç
Bugün çocuk şehri kurar, ekipler yolunu kendi bulur. Bu modda şehir hazırdır; çocuk ekipleri yönetir: doğru ekibi seçer, yolunu belirler, sonucu görür, eksik olanı tamamlar.
Öğrettiği şey: **en kısa yol her zaman en hızlı yol değildir** ve **iyi yere konan bir merkez bütün şehre yarar**.

## Akış
1. **Çağrı gelir.** Kamera olay yerini gösterir. Çocuk ekibi seçer (bugünkü “Hangi ekip gitsin?” kartı).
2. **Rota.** Çocuk yolu belirler (karar B), “Gönder” der. Araç gerçekten o yoldan gider.
3. **Varış.** Olay çözülür, 1-3 yıldız gelir. Seçilen yol ile en hızlı yol yan yana gösterilir.
4. **Karne.** Bir vardiya 6 çağrıdır, yaklaşık 6-8 dakika. Sonunda yıldızlar ve tek cümlelik bir tespit çıkar.
5. **Yatırım.** Üç seçenekten biri kurulur; sonraki vardiyada farkı “önce / sonra” diye görünür.

## Ölçümler (deneme şehri, 750 bina, 3.378 nüfus)
Betikler: scratchpad `olcum-koord.test.ts.txt`, `olcum-koord2.test.ts.txt`.

| Soru | Sonuç |
|---|---|
| Ekip ne kadar sürede varıyor? | Ortanca 16-22 sn, onda birinde 29-40 sn |
| Kısa görünen yol en hızlıdan ne kadar geç? | Ortanca itfaiye %8, ambulans %16, tamirci %10, polis %0; onda birinde %12-31 |
| Gerçekten başka bir ikinci yol var mı? | Evlerin neredeyse hepsinde; ortanca %10-18 geç (2-3,5 sn), onda birinde 5-7 sn |
| Oyunun eski rotası en hızlıdan ne kadar geç? | İtfaiye ortanca %5, en çok %11; ötekiler neredeyse aynı |
| İyi yere ikinci itfaiye | Ortalama varış 17,4 → 8,7 sn (yokuş sayılmadan) |
| Doğal olay sıklığı | Oyun gününde (6 dk) yaklaşık 6 ekip olayı |

**Düzeltme (2026-12-25):** planın ilk hâlindeki %22 (kısa yol) ve %16 (eski rota) yanlıştı; ölçüm yokuşları saymıyordu. Tablo oyunun kendi süre hesabıyla (`idealSure`) yeniden ölçüldü.

- **Rota seçmek anlamlı ama tek başına zayıf:** fark çoğu evde 2-3 saniye. Çağrı yeri, iki yol arasında en az %12 fark olan evlerden seçilir. Asıl kararı şiddet ve ekip sayısı güçlendirir.
- **Trafiğin ekipleri yavaşlatması gerekmiyor.** Sirenli araç kuyruğa takılmaz; kural değişmeyecek.
- **Yıldız saniyeye değil orana göre:** yoksa yakın olay hep kolay, uzak olay hep zor olur.

## Adımlar (her biri ayrı birleştirme)
1. ✅ **Rota çizme ve yıldız.** Tek çağrı; rota seçme/çizme, varış, karşılaştırma. Deneme şehrinde denenir. En riskli parça bu: eğlenceli değilse burada dururuz.
2. ✅ **Mod, hazır şehir, vardiya ve karne.** Başlangıç ekranından giriş, hazır şehir, 4 çağrı, sakin aralar, karne.
   - **Hazırlık:** arada gelen haber sıradaki çağrının türünü sezdirir; çocuk ekibi yolda bekletebilir. Ölçüm: şehrin ortasında bekleyen ekip çoğu çağrıda 4-7 sn kazandırır.
   - ✅ **2b. Aynı anda birden çok çağrı:** 9-11 yaşta son iki çağrı, 12+ için son üç çağrı 10-16 sn arayla üst üste gelir (12+ vardiyası 5 çağrı). Çocuk karttan ya da haritadaki simgeden çağrı değiştirir; bırakılan çağrı sürer. Bekleyen her çağrı için hedefe 12 sn eklenir. Merkez başına tek araç kuralı (D) uygulanmadı: çağrının büyüklüğü zaten 1-3 ekip istiyor.
   - ✅ **2c. Kendi şehrinde “Ekipleri ben yöneteyim”** (SORULAR 228, `sim/yonetim.ts`): Ayarlar > Ekipler, varsayılan kapalı. Olağan bir ekip olayının yerine çağrı gelir, olay sayısı artmaz. Ölçüm (30 dakika, hiç bakılmadan): büyük şehirde 6-7 çağrı (4-5 dakikada bir), küçük şehirde 4 çağrı (yaklaşık 8 dakikada bir).
3. **Yatırım ve ikinci araç.** Üç seçenek, önce/sonra karşılaştırması, rozet. Ayrıntılı plan: `plan-yatirim.md` (ikinci araç yerine yeni köprü önerildi; onay bekliyor).
4. **Otobüs hattı.** Durakları sırayla seçme, bir turun süresi, binen yolcu. En büyük parça; ilk üç adım denendikten sonra yeniden konuşulur.

## Kullanıcının ekleri (2026-12-25)
- **Biraz süre baskısı olsun, karneyi etkilesin.** Her çağrının bir hedef süresi var: düşünme payı + en hızlı yol + doğru ekiple iş süresi. Hedef geçilince görev yarım kalmaz, yalnızca ⏱️ yıldızı gelmez.
- **Planlamaya vakit kalsın:** çağrı kendiliğinden bitmez, ekip gelene dek sürer.
- **Şiddet derecesi (1-3) ve ekip sayısı (1-3):** çocuk ihbarı okuyup kaç ekip gerektiğine karar verir. Az ekip işi uzatır (yolda destek çağrılabilir), fazlası hızlandırmaz ve 👥 yıldızını götürür.
- **Yıldızlar:** 🗺️ yol (en hızlıya %10 yakın), 👥 ekip (tam sayı), ⏱️ süre. En az bir yıldız hep var.
- **Trafik konusunda her bulgu kullanıcıya söylenir** (kalıcı kural).

## İlk denemeden sonra (kullanıcı, 2026-12-25)
- Düşünme süresi ve ihbar cümleleri yeterli bulundu.
- **Rota kavşak kavşak çizilir (yapıldı):** yol merkezden başlar, sarı yuvarlaklar sıradaki kavşaklardır. Oyun yolu kendisi tamamlamaz; olay yerine ulaşmadan “Gönder” açılmaz. Uzağa dokununca oraya en kısa yoldan gider (en hızlısını oyun söylemez). Her kavşağa dokunmak zaman aldığından düşünme payı 8 sn arttı.
- **Çağrılar zamana yayılmalı (onaylandı 2026-12-25; vardiya, nefes ve çeşit yapıldı):**
  - **Vardiya 4 çağrıya iner** (6 yerine), sonra karne ve doğal bir bitiş.
  - **Arada 20-40 saniye nefes:** şehir yaşar, kamera serbesttir. Çocuk isterse “Hemen gelsin” der, isterse sıradaki ekibi bekleme yerine gönderir (hazırlık: iyi yerde bekleyen ekip daha erken varır).
  - **Çağrılar birbirine benzemez:** kısa ve kolay olanla büyük olan sırayla gelir, aynı tür art arda çıkmaz.
  - **Kendi şehrinde (ayrı adım, 2b):** isteğe bağlı “Ekipleri ben yöneteyim” seçeneği. Şehrin olağan olaylarından yaklaşık üçte biri (3-4 dakikada bir) yönetilecek çağrı olur, ötekiler bugünkü gibi kendiliğinden çözülür. Bugün oyunda günde (6 dk) yaklaşık 6 ekip olayı var.

## Çelişki denetimi
- **Kendi şehri:** mod ayrı bir şehirde oynanır. Çocuğun şehri, otomatik kaydı ve “önceki şehir” yedeği değişmez; çıkınca kaldığı yerden sürer. En önemli kural bu, testle korunacak.
- **Kurma menüleri:** modda kapalı. Açık kalsa çocuk ikinci itfaiyeyi kendisi kurar, yatırım adımı anlamsız kalır. Geri al da gizlenir.
- **Kendiliğinden gönderme:** bugün ekip 12 saniye sonra kendisi yola çıkar. Modda bu bekleme olmaz, çocuk hazır olana dek beklenir. Normal oyunda değişmez.
- **Kendiliğinden geçme:** olaylar bugün 50-120 saniyede kendi kapanır. Modda çağrı kapanmaz.
- **⏸ ve ⏩:** modda gizli. Duraklatıp düşünmek süreyi anlamsız kılardı, hızlandırmak düşünme payını yerdi.
- **Öteki olay ve haberler:** komşu olayları, düğün, maç, oylama, kedi izi ve görev kartı modda çıkmaz; ekran yalnızca çağrılara kalır.
- **Rota çizerken harita kaydırma:** telefonda tek parmak sürükleme haritayı kaydırır. Bu yüzden rota sürüklenerek değil, yola dokunularak belirlenir.
- **Araca, binaya, eve dokunma:** rota kartı açıkken takip ve bina kartı açılmaz.
- **Yol kuralları:** tek yön, katlı kavşak, tünel, açılır köprü ve hemzemin geçit rotada da geçerli. Geçilemeyen yere dokununca nedeni söylenir. İnik bariyerde ya da açık köprüde beklenen süre sayılmaz.
- **Yolun yıkılması:** modda yıkma yok; yatırımda yol değişirken araç yolda olmaz.
- **Ebeveyn özeti, rozet, albüm:** özet bu modda geçen süreyi sayar, kurulan yapıları saymaz. Şehre bağlı rozetler modda verilmez.
- **Akademi:** Akıllı Işık ve yol dersleriyle çakışmaz; mod ders değil, uygulama.
- **Yaş:** 5-8 yaşta da çıkan olaylar ve kelimeler bugünkü yaş süzgecinden geçer.
- **Telefon:** kart altta durur, rota kartın üstünde kalan alana sığdırılır (taslakta ilk denemede kart işaretin üstüne geldi, düzeltildi).
- **Performans:** rota çizgisi 1-2 çizim çağrısı. Hazır şehir deneme şehrinden küçük tutulur (hedef 300-400 bina).
- **Ses:** adımlar açık pakete yaklaşık 30-40 yeni cümle ekler.

## Kararlar
- **A. Mod nerede oynansın?** Öneri: hazır bir şehirde, başlangıç ekranında ayrı bir düğmeyle (“🚨 Görev Merkezi”). Kendi şehrinde oynama sonraya kalsın: bozuk ya da çok küçük şehirde çağrı çıkmayabilir.
- **B. Rota nasıl belirlensin?** Öneri: 5-8 yaşta iki yoldan birini seçer; 9 yaş ve üstünde yola dokunarak kendisi çizer. İki yolun hangisinin hızlı olduğu düğmede yazmaz.
- **C. Süre baskısı olsun mu?** Öneri: geri sayım ve ceza olmasın. Her görev başarılı biter, en az 1 yıldız gelir. Üç yıldız en hızlı yola yakın olana.
- **D. Aynı anda kaç çağrı?** Öneri: 5-8 yaşta tek tek; 9-11’de sonlara doğru iki; 12+ için üçe kadar ve her merkezde tek araç (ikinci araç yatırımla gelir).
- **E. Otobüs hattı bu pakette mi?** Öneri: 4. adım olarak dursun ama ilk üç adım denenmeden başlanmasın.
