# Görev Merkezi planı (görev koordinasyon modu, SORULAR 160)

Durum: **kararlar bekleniyor, kod yazılmadı** (2026-12-25). Taslak: `docs/gorsel-koordinasyon-taslak.png` (deneme şehri üstüne çizildi; son hâl değil, kartlardaki yıldız ve “…” değerleri örnektir).

## Amaç
Bugün çocuk şehri kurar, ekipler yolunu kendi bulur. Bu modda şehir hazırdır; çocuk ekipleri yönetir: doğru ekibi seçer, yolunu belirler, sonucu görür, eksik olanı tamamlar.
Öğrettiği şey: **en kısa yol her zaman en hızlı yol değildir** ve **iyi yere konan bir merkez bütün şehre yarar**.

## Akış
1. **Çağrı gelir.** Kamera olay yerini gösterir. Çocuk ekibi seçer (bugünkü “Hangi ekip gitsin?” kartı).
2. **Rota.** Çocuk yolu belirler (karar B), “Gönder” der. Araç gerçekten o yoldan gider.
3. **Varış.** Olay çözülür, 1-3 yıldız gelir. Seçilen yol ile en hızlı yol yan yana gösterilir.
4. **Karne.** Bir vardiya 6 çağrıdır, yaklaşık 4-6 dakika. Sonunda yıldızlar ve tek cümlelik bir tespit çıkar.
5. **Yatırım.** Üç seçenekten biri kurulur; sonraki vardiyada farkı “önce / sonra” diye görünür.

## Ölçümler (deneme şehri, 750 bina, 3.378 nüfus)
Betikler: scratchpad `olcum-koord.test.ts.txt`, `olcum-koord2.test.ts.txt`.

| Soru | Sonuç |
|---|---|
| Ekip ne kadar sürede varıyor? | Ortanca 15-17 sn, en uzaklar 26-35 sn |
| Kısa görünen yol en hızlıdan ne kadar geç? (itfaiye, 94 ev) | Ortanca %22, onda birinde %47 ve üstü |
| Bugün oyunun kendi seçtiği rota en hızlıdan ne kadar geç? | Ortanca %16 |
| İyi yere ikinci itfaiye | Ortalama varış 17,4 → 8,7 sn |
| Doğal olay sıklığı | Oyun gününde (6 dk) yaklaşık 6 ekip olayı |

- **Rota seçmek anlamlı.** Fark yol türünden geliyor: ekip caddede sokaktakinin 1,7 katı hızlı gider.
- **Trafiğin ekipleri yavaşlatması gerekmiyor.** Bugün sirenli araç kuyruğa takılmaz. “Takılsın” diye denedik: fark %22’den ancak %23-25’e çıktı. Kural değişmeyecek.
- **Fark saniye olarak küçük** (genelde birkaç saniye). Yıldız bu yüzden saniyeye değil, en hızlı yola oranla verilmeli; yoksa yakın olay hep kolay, uzak olay hep zor olur.
- **Ders açık:** ikinci merkez süreyi yarıya indiriyor. Yatırımın sonucu gözle görülür.
- **Yan bulgu:** oyunun kendi rotası, sirenli aracın takılmayacağı kalabalıktan da kaçındığı için gereksiz uzuyor. Bu moddan bağımsız küçük bir düzeltme (SORULAR 218).

## Adımlar (her biri ayrı birleştirme)
1. **Rota çizme ve yıldız.** Tek çağrı; rota seçme/çizme, varış, karşılaştırma. Deneme şehrinde denenir. En riskli parça bu: eğlenceli değilse burada dururuz.
2. **Mod, hazır şehir, vardiya ve karne.** Başlangıç ekranından giriş, düzenli bir hazır şehir, 6 çağrı, karne.
3. **Yatırım ve ikinci araç.** Üç seçenek, önce/sonra karşılaştırması, rozet.
4. **Otobüs hattı.** Durakları sırayla seçme, bir turun süresi, binen yolcu. En büyük parça; ilk üç adım denendikten sonra yeniden konuşulur.

## Çelişki denetimi
- **Kendi şehri:** mod ayrı bir şehirde oynanır. Çocuğun şehri, otomatik kaydı ve “önceki şehir” yedeği değişmez; çıkınca kaldığı yerden sürer. En önemli kural bu, testle korunacak.
- **Kurma menüleri:** modda kapalı. Açık kalsa çocuk ikinci itfaiyeyi kendisi kurar, yatırım adımı anlamsız kalır. Geri al da gizlenir.
- **Kendiliğinden gönderme:** bugün ekip 12 saniye sonra kendisi yola çıkar. Modda bu bekleme olmaz, çocuk hazır olana dek beklenir. Normal oyunda değişmez.
- **Kendiliğinden geçme:** olaylar bugün 50-120 saniyede kendi kapanır. Modda çağrı kapanmaz.
- **⏩ hızlı düğmesi:** yıldız oyun içi süreye göre verilir, hızlandırmak avantaj ya da ceza olmaz.
- **Öteki olay ve haberler:** komşu olayları, düğün, maç, oylama, kedi izi ve görev kartı modda çıkmaz; ekran yalnızca çağrılara kalır.
- **Rota çizerken harita kaydırma:** telefonda tek parmak sürükleme haritayı kaydırır. Bu yüzden rota sürüklenerek değil, yola dokunularak belirlenir.
- **Araca, binaya, eve dokunma:** rota kartı açıkken takip ve bina kartı açılmaz.
- **Yol kuralları:** tek yön, katlı kavşak, tünel, açılır köprü ve hemzemin geçit rotada da geçerli. Geçilemeyen yere dokununca nedeni söylenir. İnik bariyerde beklemek yıldızı düşürmez.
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
