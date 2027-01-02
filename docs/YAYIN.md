# Yayın planı ve kontrol listesi

Oyunu telefon ve tablette, Google Play, App Store ve Steam'de yayımlamak için konuştuklarımız burada toplanır.
**Durum (2026-12-25): yalnızca plan. Bu dosyadaki hiçbir iş kullanıcı onayı olmadan koda geçmez.**

## Bu dosya nasıl kullanılır

- Kullanıcı yayınla ilgili bir soru sorunca cevap verilir, çıkan kural ya da iş ilgili bölüme yazılır, 9. bölümdeki soru defterine bir satır eklenir.
- İşaretler: `[ ]` yapılacak, `[x]` hazır, `[~]` kısmen.
- Mağaza kuralları sık değişir. Güven notu: **(resmî)** mağazanın ya da ürünün kendi sayfasından, **(ikincil)** başka sitelerden, **(kontrol)** doğrulanmadı.
- Kurallar 2026-12-25'te arama sonuçlarından okundu, sayfaların tamamı tek tek incelenmedi. **Mağazaya başvurmadan önce hepsi kaynağından yeniden kontrol edilir.** Bu dosya hukuk görüşü değildir.

## 1. Önce çözülmesi gerekenler

1. [ ] **Gemini sesleri ve yaş şartı (en önemli).** Seslendirmeler Gemini ile üretildi. Güncel Gemini API ek şartları, hizmetin 18 yaş altına yönelik uygulamaların içinde kullanılmasını yasaklıyor **(resmî)**. Bizde Gemini oyunun içinde çalışmıyor, yalnızca önceden üretilmiş ses dosyaları var. Bunun yasağa girip girmediğine dair resmî bir cevap bulunamadı; aynı soru Google'ın geliştirici forumunda sorulmuş, bağlayıcı yanıt yok.
   - Sesler **Google AI Studio'nun ücretli katmanında** üretildi (kullanıcı, 2026-12-25). Faturalı hesapla kullanılan AI Studio "ücretli hizmet" sayılır ve Gemini API ek şartlarına girer; Google bu girdileri ürün geliştirmede kullanmaz **(resmî)**. Google üretilen içerik üzerinde sahiplik iddia etmez **(resmî, Ekim 2025 sürümü)**.
   - Ücretli olması yaş maddesini kaldırıyor mu: buna dair bir metin bulunamadı, kaldırmadığı varsayılır **(kontrol)**.
   - Çocuk uygulamasında hazır ses dosyası sorusu forumda en az beş kez sorulmuş. Görülebilen tek Google cevabı: forumda hukuki yorum yapamayız, şartlara bakın.
   - [ ] Google'a yazılı soru (metin 11. bölümde). [ ] Şartların tam metni okunup o günkü kopyası saklansın (bu oturumdan siteye erişilemedi). [ ] Üretim kanıtı saklansın: fatura, tarih, kullanılan model ve ses adı.
   - Yedek yol: başka bir seslendirme hizmeti ya da insan sesi. Google Cloud Text-to-Speech ayrı şartlara bağlı; belgesi üretilen dosyaların uygulamalarda kullanılabileceğini yazıyor **(resmî)**, ama orada da 18 yaş koşulu olup olmadığı doğrulanmadı **(kontrol)**. Hangi hizmet seçilirse seçilsin çocuk uygulaması izni önceden okunur. Metin listesi ve dosya düzeni hazır olduğu için kod değişmez, yalnızca kayıtlar yenilenir (yaklaşık 1.700 kayıt).
   - **Kullanıcı kararı (2026-12-25): seslendirmeye devam edilir, metinler paket paket biriktirilir. Bu madde yayın hazırlığına (aşama 0) bırakıldı, o zamana kadar yeniden hatırlatılmaz.**
2. [ ] **Apple'ın "web sitesinin kopyası" kuralı (4.2).** Uygulama, paketlenmiş bir web sitesinden fazlasını sunmalı **(resmî)**. Bizim önlemimiz: bütün oyun paketin içinde olsun ve internetsiz çalışsın, titreşim ve cihaza kayıt gibi yerel özellikler kullanılsın. Yine de onay garantisi yoktur.
3. [ ] **Hedef kitle kararı.** Çocuklara yönelik uygulama saymak, Apple'da Çocuklar kategorisini ve Google'da Aile politikasını getirir. Oyun 5-8, 9-11 ve 12+ yaş seçimi sunduğu için bu karar mağaza formlarından önce verilir.
4. [ ] **Kim adına yayımlanacak:** kişi mi, şirket mi. Kişisel Apple hesabında satıcı adı olarak gerçek ad görünür **(resmî)**.

## 2. Bugünkü durum

| Konu | Durum | Kalan iş |
|---|---|---|
| Kayıt | Şehir cihazda, dosyaya yedek var | Mağaza sürümünde uygulamanın kendi dosya alanına yazmak |
| Çevrimdışı | Yok: açılış internete bağlı | Web için service worker; mağaza sürümünde dosyalar paketin içinde |
| Tam ekran | Ana ekrana eklenince adres çubuğu yok | Saat ve pil çubuğunu gizlemek mağaza sürümünde |
| Ses | İlk dokunuştan sonra çalışıyor | Arka plana geçiş ve sessiz mod gerçek cihazda denenecek |
| Titreşim | Yok | Android web'de olabilir; iPhone tarayıcısında yok **(resmî, W3C raporu)**, mağaza sürümünde yerel eklentiyle |
| Dokunma | Tek ve iki parmak, telefon düzeni var | Akıcılık gerçek cihazlarda ölçülecek |
| Bellek | Şehir değişince görünümler temizleniyor | Telefonda ölçüm |
| Gizlilik | Oyun hiçbir bilgi göndermez, reklam ve satın alma yok | Yazılı gizlilik politikası sayfası |
| Boyut | Yaklaşık 88 MB, 84'ü konuşma sesi | Ses dosyalarını küçültme denenebilir, kalite dinlenerek |

## 3. Teknik iş listesi (bütün platformlar)

**Bellek**
- [x] Doku sızıntısı (2027-01-01 düzeltildi: arazinin boya dokusu, `tests/doku-sizinti.test.ts`). Eski ölçüm: her şehir yüklemesinde bir doku temizlenmiyor (8 yüklemede 27 → 34; geometri 253'te, oyun belleği 50 MB'ta sabit). Hangi doku olduğu aranacak, düzeltilince sayımı denetleyen bir ölçüm kalacak. Ölçüm: `renderer.info.memory`, `oyun.reloadWorld()`.
- [ ] Büyük şehirde (128 harita) telefonda bellek ve kare hızı ölçümü. Araç hazır: `?olcum` (64 deneme şehri; 128 harita ve bellek ayrıca bakılacak). Asıl risk geçişler değil, tek büyük şehir olabilir.
- [ ] Kural: yeni görünüm eklenince `dispose()` yazılır ve `showWorld` listesine girer.
- Not: "Hiç kapanmaz" sözü verilemez, sınırı işletim sistemi koyar. Ekran kaybında oyun kaydetmeyi dener ve yeniden açma düğmesi gösterir (var).

**Çevrimdışı (web)**
- [ ] Service worker: önce oyun, sonra sesler (isteğe bağlı) indirilir.
- [ ] Yeni sürüm bildirimi: eski sürüm önbellekte takılı kalmasın. Bu yüzden iş, geliştirme durulunca yapılır.

**Titreşim**
- [ ] Yalnızca anlamlı yerlerde kısa titreşim (kurma, olmaz, kutlama) ve Ayarlar'da kapatma düğmesi.

**Yayın temizliği**
- [ ] 🧪 Deneme şehri menüden kalkar; `?demo`, `?debug`, K tuşu ve `oyun` konsol nesnesi yayın paketinde kapanır.
- [ ] 🔊 Ses dinleme sayfası (`sesler.html`) `vite.config.ts` girişlerinden çıkarılır.
- [ ] Sürüm numarası düzeni (şimdi 0.1.0) ve değişiklik listesi.
- [ ] Eski kayıtlar yeni sürümde açılıyor mu, her sürümde denenir.
- [ ] Hakkında'daki "Tarayıcıda çalışır" gibi cümleler mağaza sürümüne göre düzeltilir.

**Lisans ve haklar**
- [ ] Sesler (1. bölüm), Freesound kayıtları (CC0), İstanbul yükseklik verisi atıfları, Twemoji simgeleri (CC BY 4.0), Three.js ve öteki paketlerin lisans listesi. Başlangıç: `public/KAYNAKLAR.md`.
- [ ] Oyun simgesinin ve mağaza görsellerinin nasıl üretildiği yazılsın.
- [ ] "Minik Şehir" adı mağazalarda ve marka kaydında kullanılıyor mu.
- [x] (2026-12-28, hastane H, ambulans kalp) Hastanenin çatısındaki kırmızı haç kalksın: işaret Cenevre Sözleşmeleri ile korunuyor, izinsiz kullanılmaz (`docs/plan-saglik.md` karar E; hukuki görüş değildir).
- [ ] Takım adları gerçek kulüplere benzemiyor mu.

**Cihaz denemesi**
- [ ] En az: eski ve yeni iPhone, iPad, ucuz bir Android telefon, Android tablet. 30 dakika oyun, arka plana alıp dönme, internet kapalı açılış, düşük pil.

## 3b. Güvenlik (kullanıcı notu, 2026-12-27; SORULAR 263)

Bugünkü durum: hesap, şifre, sohbet, ödeme ve oyuncu verisi tutan sunucu yok; kayıtlar cihazda; oyun kodu dışarıya veri göndermiyor. Yayına giren tek kütüphane three.js. **Claude her maddeyi zamanı gelince kullanıcıya hatırlatır.**

**Şimdi (kullanıcı yapar)**
- [ ] GitHub hesabında iki adımlı doğrulama, benzersiz şifre, kurtarma kodlarının güvenli yerde saklanması.
- [x] `main` dalına koruma: zorla gönderme ve silme kapalı (kullanıcı kurdu, 2026-12-28 denetlendi: kural etkin, istisna yok).

**Her ay ya da kütüphane eklenince (Claude yapar)**
- [ ] `npm audit`; yeni kütüphane gerçekten gerekli mi; sürümler kilit dosyasında sabit. Son bakış 2027-01-01: 0 açık.

**Mağaza ya da herkese açık duyurudan önce (hatırlat)**
- [ ] Sayfaya içerik güvenliği kuralı (CSP): yalnızca kendi dosyalarımız çalışsın.
- [ ] Şehir dosyası denetimi sıkılaşsın: dosya boyu sınırı, harita boyu sınırı, sayı olması gereken alanların sayı olduğu, bozuk dosyada anlaşılır mesaj. Şehir ve bölge adı bugün zararsız yazıya çevriliyor.
- [ ] GitHub Actions adımları sürüm etiketi yerine sabit kimlikle çağrılsın; izinler en az.
- [ ] Tek resmî adres oyunda ve mağaza sayfasında yazsın (sahte kopyaya karşı).
- [ ] Depoda gizli anahtar taraması.

**Electron sürümünde (hatırlat)**
- [ ] `contextIsolation` ve `sandbox` açık, `nodeIntegration` kapalı, dış sayfa açılmaz, güncelleme imzalı, Electron sürümü güncel.

**Hesap, çevrimiçi oyun, reklam, ölçüm ya da ödeme düşünülürse (önce konuş)**
- [ ] Risk belirgin artar; oyuncular çocuk olduğu için KVKK, GDPR ve COPPA incelenmeden başlanmaz. Tercih: hiç veri toplamamak.
- [ ] Kayıtlar başka cihazda da istenirse (SORULAR 328) önce **isimsiz şehir kodu**: ad, e-posta, şifre yok; kodu bilen şehri açar. Yine sunucu, süre sınırı, boyut sınırı, kötüye kullanım koruması ve gizlilik metni ister; kod kaybolursa şehir geri gelmez. Şehir adı gibi serbest yazılar kişisel bilgi taşıyabilir.
- [ ] **Alan adına geçiş:** tarayıcı kayıtları adrese bağlıdır, eski adresteki şehirler yeni adreste görünmez. Geçmeden önce oyunculara "Dosyaya kaydet" duyurulur. Alan adı ne kadar erken alınırsa o kadar az oyuncu etkilenir.

## 3c. Kendi sitende yayın (2027-01-01; SORULAR 328, 329)

Karar değil, hazırlık notu. Alan adı henüz alınmadı.

**Nasıl çalışır:** Oyuncu giriş yapmadan tarayıcısında oynar. Şehri kendi tarayıcısında otomatik kaydedilir, isterse dosya olarak indirir ve başka cihazda açar. Site yalnızca oyunun dosyalarını gönderir; oyuncunun şehri siteye gelmez.

**Yük:** Hesap oyuncunun cihazında yapılır, aynı anda oynayan sayısı siteyi pek etkilemez. Belirleyici olan aylık indirme:
- Açılıştaki ana dosyalar sıkıştırılmış yaklaşık 0,9 MB (derlemeden ölçüldü). Konuşmaların tamamı 116 MB, cümle başına ortalama 53 KB ve gerektikçe iner.
- Yeni oyuncu başına ilk oturum 3-5 MB **(tahmin, ölçülmedi)**: 1.000 oyuncu 3-5 GB, 5.000 oyuncu 15-25 GB, 20.000 oyuncu 60-100 GB.

**Barındırma (2027-01-01'de resmî sayfalara bakıldı; SORULAR 331). Kullanıcı: oyun ücretsiz, barındırma da cepten para istememeli.**
- **Cloudflare Pages, ücretsiz katman (tercih):** hazır dosya istekleri ücretsiz ve sınırsız **(resmî)**; site başına 20.000 dosya, dosya başına 25 MiB **(resmî)**. Oyun 2.215 dosya, en büyüğü 2,6 MB: sığıyor. "Functions" eklenirse günlük 100.000 istek sınırı başlar; oyunun buna ihtiyacı yok. https://developers.cloudflare.com/pages/platform/limits/ · https://developers.cloudflare.com/pages/functions/pricing/
- **GitHub Pages (bugünkü yer):** ayda 100 GB esnek sınır, site en çok 1 GB **(resmî)**. Ücretsiz oyun için uygun; ticari iş için değil. https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits
- Tek zorunlu olmayan gider alan adının yıllık ücreti. İstenmezse Cloudflare'in verdiği `….pages.dev` adresi ücretsiz. Ücretli plana geçilmez, kart eklenmez.

**Depo gizli (private) olacaksa (2027-01-02'de resmî sayfalara bakıldı; SORULAR 332). Karar verilmedi.**
- GitHub Free'de Pages yalnızca herkese açık depoda çalışır **(resmî)**: depo gizlenirse bugünkü site kapanır. Gizli depoda Pages için GitHub Pro gerekir (fiyat: https://github.com/pricing). Site her iki durumda da herkese açıktır.
- Ücretsiz yol: depo gizli + Cloudflare Pages. Gizli depo destekleniyor **(resmî)**; ayda 500 derleme, derleme başına 20 dakika. Cloudflare'e yalnızca bu depo için izin verilir.
- [ ] Sıra: Cloudflare kurulur ve denenir → oyunculara yeni adres ve "Şehrini dosyaya kaydet" denir → süre verilir → depo en son gizlenir.
- Gizlenince kaybedilen: ücretsiz planda `main` koruması çalışmaz. Testlerin GitHub'da koşması aylık kotadan yer (Free: 12 dolarlık kullanım, yaklaşık 2.000 dakika); bir yayın 8-9 dakika, Aralık'ta en az 194 yayın oldu, yani sınıra yakın. Notlar toplu gönderilir ya da yalnızca belge değişince yayın çalışmaz.
- Gizlemek oyunun tarayıcıya inen kodunu gizlemez; yalnızca kaynak kodu, geçmişi ve notları gizler. Daha önce kopyalanmış olan geri alınamaz.

**Geçiş sırası:**
- [ ] Alan adı oyuncular çoğalmadan alınır; site `https` ile açılır.
- [ ] Geçmeden önce oyunculara "Şehrini dosyaya kaydet" denir (istenirse oyuna geçici uyarı konur). Şehirler, fotoğraflar ve ayarlar eski adreste kalır; şehir dosyayla taşınır, fotoğraflar ve ayarlar taşınmaz. Hazır haritalar (İstanbul, İzmir) oyunla gelir.
- [ ] Eski adres hemen yönlendirilmez: yönlendirilirse oyuncu oradaki şehrini alamaz. GitHub Pages'e özel alan adı bağlanınca eski adres kendiliğinden yönlenir **(kontrol)**, o yüzden duyuru önce yapılır.
- [ ] Yeni adreste açılış, ses ve dosyadan açma iPhone'da ve bilgisayarda denenir; ilk oturumda inen veri ölçülür.

**Önerilen tarayıcılar (SORULAR 330).** Gerçek cihazda ölçülen tek şey iPhone'da Chrome (52-60 kare/sn) Redmi Note 13 Pro'da Chrome (Orta 55-60, Yüksek 33-42) ve kısmen Redmi Note 8 Pro'da (yakın görünümde 38; SORULAR 333); gerisi genel bilgi **(kontrol)**.
- Bilgisayar: Chrome ya da Edge (aynı motor). Kayıt deposu Chromium'da yaklaşık 5,2 milyon karakter ölçüldü.
- iPhone ve iPad: Safari, ana ekrana ekleyerek. Oradaki Chrome da Safari'nin motoruyla çalışır.
- Android: Chrome. Firefox'un çalışması beklenir, denenmedi.
- Önerilmez: Instagram, WhatsApp gibi uygulamaların içindeki pencere. Dosya indirme çalışmayabilir, kayıt asıl tarayıcıdan ayrı durur.
- "Takılıyor" diyene sorulacaklar: donanım hızlandırma açık mı, düşük güç modu kapalı mı, cihaz ne kadar eski.
- [ ] Yayından önce farklı cihaz ve tarayıcılardan 4-5 `?olcum` sonucu toplanır: Windows Chrome/Edge, Mac Safari, Android Chrome, Firefox, iPad.
- [ ] Oyunun sayfasına kısa bir "Chrome, Edge ya da Safari ile aç" notu konur.

## 4. Hangi teknoloji

| Hedef | Öneri | Neden | Ötekiler |
|---|---|---|---|
| Android ve iOS | **Capacitor** | Var olan oyun yeniden yazılmadan pakete girer; titreşim, dosya ve tam ekran için eklentileri var; tek proje iki mağaza | TWA (yalnızca Android, siteye bağlı); Tauri mobil (daha az denenmiş); baştan yazmak |
| Windows, macOS, Linux (Steam) | **Electron** | Kendi Chromium'uyla gelir, her bilgisayarda aynı motor; Steam katmanı için hazır araçlar var **(ikincil)** | Tauri: paket küçük ama sistemin web görünümünü kullanır, Steam katmanında sorun bildirilmiş **(ikincil)** |
| Daha gerçekçi ayrı oyun | **Godot** | Kullanıcı kararı: bu proje bitince, ayrı sürüm | – |

Tek kaynak kod korunur: `dist/` klasörü hem siteye hem paketlere girer. Platforma özel işler (titreşim, kayıt, başarımlar) ince bir ara dosyada toplanır.

Sürüm bilgisi: Capacitor belgeleri 9'u güncel sürüm sayıyor; iOS 16 ve üstü ile Xcode 27 ve üstünü istiyor **(resmî)**. Başlarken en güncel sürüm yeniden bakılır.

## 5. Google Play

**Derleme:** `npm run build` → `npx cap sync android` → Android Studio'da imzalı **AAB** dosyası.

- [ ] Geliştirici hesabı: bir kez 25 dolar **(resmî)**.
- [ ] **Kapalı test:** 13 Kasım 2023'ten sonra açılan kişisel hesapta yayından önce en az 12 kişi kesintisiz 14 gün testte olmalı **(resmî)**. Takvime en az 3-4 hafta payı konur, kişiler önceden bulunur.
- [ ] Hedef sürüm: 31 Ağustos 2026'dan beri yeni uygulama ve güncellemede Android 16 (API 36) **(resmî)**. Her yıl yükselir.
- [ ] 16 KB bellek sayfası desteği; Android sayfası 1 Şubat 2027'den sonra desteklemeyen güncellemelerin çıkamayacağını yazıyor **(resmî, tarih daha önce değişmiş)**.
- [ ] Boyut: ana paket için bulunan sınırlar 200 MB ve 500 MB, kaynaklar çelişiyor **(kontrol)**. Biz yaklaşık 88 MB'ız, ikisinin de altında.
- [ ] Hedef kitle bölümü ve Aile politikası: çocuk seçilirse kurallara uyum şart, veri toplama bildirilir **(resmî)**.
- [ ] Veri güvenliği formu, içerik derecelendirme anketi, gizlilik politikası adresi.
- [ ] İmza anahtarı güvenli yerde yedeklenir, depoya konmaz.

## 6. App Store (iPhone ve iPad)

**Derleme:** `npm run build` → `npx cap sync ios` → Xcode'da arşiv → App Store Connect. **Mac gerekir** (kendi bilgisayarın ya da kiralık/bulut Mac).

- [ ] Apple Developer Program: yılda 99 dolar **(resmî)**. Şirket hesabı için D-U-N-S numarası **(resmî)**.
- [ ] 28 Nisan 2026'dan beri yüklemeler Xcode 26 ve iOS 26 SDK ile yapılmalı **(resmî)**; Nisan 2027'de iOS 27 SDK bekleniyor **(ikincil)**.
- [ ] Çocuklar kategorisi: dışarı çıkan bağlantı ve satın alma ebeveyn kapısının arkasında olmalı **(resmî)**; üçüncü taraf ölçüm ve reklam olmamalı **(ikincil)**. Bizde ebeveyn sorusu var, reklam ve ölçüm yok; dış bağlantılar taranacak.
- [ ] Yaş derecelendirme anketi, gizlilik etiketi ("veri toplanmıyor"), gizlilik politikası adresi.
- [ ] iPad ve iPhone ekran görüntüleri; güncel boyutlar başvuruda bakılır.
- [ ] TestFlight ile deneme.
- [ ] 4.2 kuralı için inceleme notu: oyun tamamen paketin içinde ve internetsiz çalışır.

## 7. Steam

**Derleme:** `npm run build` → Electron paketi (Windows; isteğe göre macOS ve Linux) → SteamPipe ile yükleme.

- [ ] Uygulama başına 100 dolar; 1.000 dolar gelirden sonra geri ödenir **(resmî)**.
- [ ] Ücretten sonra en az 30 gün bekleme **(resmî)**. "Yakında" sayfasının en az iki hafta açık kalması **(kontrol)**.
- [ ] **Yapay zekâ bildirimi:** oyunla gelen ve yapay zekâ ile üretilen içerik (seslerimiz dahil) içerik anketinde bildirilir, çoğu mağaza sayfasında görünür **(resmî)**.
- [ ] Fare ve klavye rahatlığı, pencere ve tam ekran, çıkış düğmesi, büyük ekran yazıları.
- [ ] Kayıtlar dosyada ve Steam Cloud'da; rozetler Steam başarımlarına bağlanabilir.
- [ ] Oyun kolu ve Steam Deck: ayrı iş, önce ihtiyaç mı karar verilir.
- [ ] Masaüstüne özel zengin grafik (SORULAR 168): önce birkaç binayla ölçüm.
- [ ] İngilizce olmadan Steam'de kitle dar kalır; dil kararı 8. bölümde.

## 8. Önerilen sıra

| Aşama | İş | Bitti sayılır |
|---|---|---|
| 0 | 1. bölümdeki dört konu, özellikle sesler | Her birinin yazılı cevabı var |
| 1 | Doku sızıntısı, telefonda ölçüm | Sayım sabit, 30 dakika sorunsuz |
| 2 | Oyun içeriği durulur, yayın temizliği, lisans listesi | Liste tamam |
| 3 | Web'de çevrimdışı ve sürüm bildirimi | Uçak modunda açılıyor |
| 4 | Capacitor ile Android, kapalı test | 12 kişi 14 gün |
| 5 | iOS, TestFlight, inceleme | Onay |
| 6 | Electron ve Steam | "Yakında" sayfası, sonra yayın |

Android'in önce gelmesi önerilir: ücreti düşük, Mac gerekmez ve gerçek telefonlarda erken geri bildirim verir.

### Web kalırken mağazalar (kullanıcı notu, 2027-01-02; SORULAR 334)

Web yayını sürer, mağazalar ona eklenir. Tek oyun, tek `dist/`, üç ayrı paket; oyun yeniden yazılmaz.

| | Android | iPhone / iPad | Steam |
|---|---|---|---|
| Paketleme | Capacitor | Capacitor | Electron |
| Gider | Bir kez 25 $ | Her yıl 99 $ | Bir kez 100 $ |
| Ek şart | Yeni kişisel hesapta 12 kişi, 14 gün | Mac | Ücretten sonra en az 30 gün |
| Asıl zorluk | Çocuk uygulaması kuralları | 4.2 "web sitesinin kopyası" reddi | Yalnızca Türkçe olursa dar kitle |

- Oyun ücretsiz olacağı için bu giderler geri dönmez (Steam'in iadesi 1.000 $ gelir ister). Bedava tek yol web; en ucuz ek adım Android.
- Sıra: ses izni → kullanıcı kararları → yayın temizliği ve gizlilik politikası → internetsiz çalışma, uygulama kaydı, titreşim → Android paketi ve kapalı test (takvimde 3-4 hafta) → ilgi olursa iPhone ya da Steam.
- Ses izni sorusu herkese duyurulacak web yayını için de geçerlidir, yalnızca mağazalar için değil.
- Web'deki şehirler uygulamaya kendiliğinden geçmez; oyuncu "Dosyaya kaydet" ve "Dosyadan aç" ile taşır. Mağaza sürümünde bu iki düğme çalışır kalmalı.
- Ücretler ve kurallar başlarken yeniden doğrulanır. Başlama kararı kullanıcıda; kod yok.

**Kullanıcının vereceği kararlar:** ~~ücretli mi ücretsiz mi~~ (ücretsiz, 2027-01-01) · yalnızca Türkçe mi, İngilizce de mi · kişi mi şirket mi · hedef yaş grubu · ses yolu · Mac nasıl sağlanacak.

Ücretli olursa vergi, banka ve satış sözleşmeleri ayrıca araştırılacak **(kontrol)**. Türkiye'de KVKK ve satılan ülkelerin çocuk verisi kuralları (COPPA, GDPR) için hukukçuya danışılması önerilir; veri toplamamak işi çok kolaylaştırır ama formları kaldırmaz.

## 9. Soru defteri

| Tarih | Soru | Kısa cevap | Bölüm |
|---|---|---|---|
| 2026-12-10 | Oyun bitince nasıl yayınlanmalı? (SORULAR 48) | itch.io, web, mağazalar | 4, 8 |
| 2026-12-23 | Steam için kurulabilir oyun (SORULAR 168) | En sona, Electron | 4, 7 |
| 2026-12-23 | Ana ekrana ekleme ve güncellenme (SORULAR 177, 178) | Çalışıyor; çevrimdışı gelince sürüm bildirimi de gerekir | 3 |
| 2026-12-25 | Mobilde çevrimdışı, tam ekran, titreşim, ses, dokunma ve `dispose()` sağlanabilir mi? | Büyük kısmı evet; bir doku sızıntısı bulundu, düzeltme onay bekliyor | 2, 3 |
| 2026-12-25 | Steam, Android ve iOS için nasıl derlenir, hangi teknoloji? | Mobilde Capacitor, masaüstünde Electron | 4-7 |
| 2026-12-25 | Sesler AI Studio ücretli katmanda üretildi, yeterli mi? | Sahiplik ve gizlilik için iyi; yaş maddesi açık kaldı, Google'a yazılı sorulmalı | 1, 11 |
| 2027-01-01 | Alan adı alıp girişle kayıtları sitede tutmak (SORULAR 328) | Alan adı mantıklı; girişli kayıt şimdilik değil. Çocuk verisi, şifre sıfırlama, yedek ve sızıntı sorumluluğu getirir; sorunu dosya zaten çözüyor. | 3b |
| 2027-01-01 | Girişsiz oynanır ve kayıt dosyası indirilir mi; binlerce kişi oynarsa site kaldırır mı? (SORULAR 329) | Evet, ikisi de. Sınır aylık indirme; çok büyürse ya da satılırsa GitHub Pages yerine Cloudflare Pages benzeri | 3c |
| 2027-01-01 | En iyi hangi tarayıcıda çalışır? (SORULAR 330) | Bilgisayarda Chrome/Edge, iPhone'da Safari, Android'de Chrome; çoğu henüz ölçülmedi | 3c |
| 2027-01-01 | Ücretsiz oyun için Cloudflare iyi mi? (SORULAR 331) | Evet, ücretsiz katman yeter; tek gider istenirse alan adı | 3c |
| 2027-01-02 | Web yayını dursun, ek olarak mobil mağazalar ya da Steam için ne yapmalı? | Aynı `dist/` üç yere gider: site, Capacitor (Android, iOS), Electron (Steam). Oyun yeniden yazılmaz. Sıra: Android, sonra karar. Oyun ücretsiz olacağı için giderler geri dönmez: Google bir kez 25 $, Steam bir kez 100 $, Apple her yıl 99 $ ve Mac. Kayıtlar platformlar arasında kendiliğinden geçmez; dosyaya kaydet/dosyadan aç ile taşınır | Öneri; kod yok, kullanıcı kararı bekliyor (SORULAR 334) |
| 2027-01-02 | Electron ile paketlersek cihazda performans artar mı? (SORULAR 335) | Kare hızı Chrome'dakiyle hemen hemen aynı kalır: Electron'un içi de Chromium. Kazanç dolaylı: dosyalar yerelden açılır, sekme ve eklenti yükü yok, herkeste aynı motor, iki ekran kartlı dizüstünde güçlü kart istenebilir. Bedeli: daha büyük paket ve kendi Chromium'unun belleği. Yalnızca bilgisayar içindir, telefona etkisi yok. Ölçülmedi | 4, 7 |
| 2027-01-02 | Godot ile alternatif yapılabilir mi? (SORULAR 336) | Evet, ama paketleme değil ikinci bir oyun. Aynen taşınır: sesler, metinler, denge sayıları, kurallar, haritalar. Çevrilir: benzetim ve veri (yaklaşık 30 bin satır, Three.js'e bağlı değil). Baştan yazılır: görüntü, arayüz, ana döngü (yaklaşık 29 bin satır; modeller kodla üretiliyor). İki ayrı kod, her geliştirme iki kez. Hız kazancı garanti değil, küçük denemeyle ölçülür. C# seçilirse web ve mobil çıktı desteği başlarken bakılır **(kontrol)** | 4; TASARIM "Godot sürümü" |

## 10. Kaynaklar (2026-12-25)

- Gemini API ek şartları: https://ai.google.dev/gemini-api/terms · ilgili forum sorusu: https://discuss.ai.google.dev/t/gemini-api-terms-pre-generated-tts-audio-in-an-app-whose-audience-includes-under-18s/196200
- Apple: inceleme kuralları https://developer.apple.com/app-store/review/guidelines/ · çocuklar https://developer.apple.com/app-store/kids-apps/ · SDK https://developer.apple.com/news/upcoming-requirements/ · üyelik https://developer.apple.com/programs/enroll/
- Apple 2027 beklentisi (ikincil): https://visualinnovate.com/en/updates/apple/app-store-sdk-minimum-requirement/
- Google Play: kapalı test https://support.google.com/googleplay/android-developer/answer/14151465 · hedef sürüm https://support.google.com/googleplay/android-developer/answer/11926878 · aile politikası https://support.google.com/googleplay/android-developer/answer/9893335 · boyut https://support.google.com/googleplay/android-developer/answer/9859372 · hesap https://support.google.com/googleplay/android-developer/answer/6112435 · 16 KB https://developer.android.com/guide/practices/page-sizes
- Steam: ücret https://partner.steamgames.com/doc/gettingstarted/appfee · süreç https://partner.steamgames.com/steamdirect · içerik anketi https://partner.steamgames.com/doc/gettingstarted/contentsurvey
- Capacitor: https://capacitorjs.com/docs/main/reference/support-policy · https://capacitorjs.com/docs/ios
- Electron, Tauri ve Steam katmanı (ikincil): https://www.npmjs.com/package/steamworks.js · https://github.com/MicrosoftEdge/WebView2Feedback/discussions/4019
- Titreşim desteği: https://w3c.github.io/vibration/reports/implementation.html
- Google Cloud Text-to-Speech: https://cloud.google.com/text-to-speech/quotas

## 11. Google'a sorulacak metin

Faturalı Google Cloud hesabının destek ya da satış kanalından gönderilir, cevap yazılı saklanır. Göndermeden önce hesap ve proje bilgisi eklenir.

> Subject: Gemini API Additional Terms, Age Requirements: static pre-generated TTS audio in a children's game
>
> I am an adult developer. Using Google AI Studio on a paid, billing-enabled project, I generated Turkish speech audio files during development. The finished audio files are shipped as static assets in a city-building game that is directed to children (ages 5 and up). The game does not call the Gemini API, contains no API key, and sends no data to Google or anyone else. Players never interact with a Google service.
>
> 1. Does the "Age Requirements" clause, which prohibits using the Services as part of an application directed towards individuals under 18, apply to static audio output generated offline by an adult?
> 2. If it does, is there another Google product (for example Cloud Text-to-Speech) whose terms allow shipping generated audio in an app for children?
> 3. Is any attribution or AI disclosure required for the audio?
