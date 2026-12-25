# Küçük hikâyeler ve mevsim izleri planı (Yaşayan şehir G)

Durum: A-D önerildiği gibi onaylandı (2026-12-25). 1. adım (`docs/gorsel-mevsim-izleri.png`) ve 2. adım (`docs/gorsel-kayip-kedi.png`) yapıldı; 3. adım sırada. Taslak: `docs/gorsel-hikaye-taslak.png` (oyunun içine geçici konmuş nesneler; son hâl değil).

## Bugün ne var
- 29 olay türü var. Çoğu bir simge ve bir dokunuş; çocuğun baştan sona izleyebileceği bir hikâye az.
- G listesinden hazır olanlar: gökkuşağı, semt pazarının kurulması, havuzun kışın kapanması. Kayıp kedi de var ama kediyi polis buluyor, çocuk aramıyor.
- Ölçüm (deneme şehri, 3.326 kişi, 6 oyun günü): 64 olay, 118 haber. Bir oyun günü 6 dakika olduğuna göre normal hızda yaklaşık 34 saniyede bir olay, 18 saniyede bir haber (balondaki bütün haberler, hepsi sesli okunmaz).

Sonuç: eksik olan yeni olay türü değil. **Var olanlar izlenebilir olmalı, haber sayısı artmamalı.**

## Adımlar (her biri ayrı birleştirme)
1. **Mevsim izleri.**
   - Kış: kar örtüsü yerleşince parklarda kardan adam ve çevresinde çocuklar. Kar eridikçe küçülür. Yeni takvim yazılmaz, var olan kar eğrisi kullanılır.
   - Sonbahar: parklarda yaprak yığınları. Var olan “Gönüllü günü” olayı bu aylarda yaprak toplamaya döner; dokununca gönüllüler yığını toplar.
2. **Kayıp kedi.** Olaya dokununca evden kediye parlayan pati izleri çıkar. Çocuk izleri takip edip kediye dokunur, kedi eve döner.
3. **Düğün konvoyu.** Süslü dört araba gerçek yollarda bir tur atar. Dokununca kamera konvoyu izler (var olan takip).

## Çelişki denetimi
- **Kayıp kedi ile ekip seçme kartı:** bugün kediye dokununca “hangi ekip?” kartı açılıyor. İki davranış aynı dokunuşta olamaz. Bkz. karar B.
- **Haber kalabalığı:** kardan adam ve yaprak için yeni haber yok. Konvoy haberi başka haber varken bekler.
- **Olay torbası, sakin açılış, ilk adımlar, ders:** yeni olay türü eklenmediği için kurallar aynı kalır. Konvoy bu anlarda çıkmaz.
- **Trafik:** konvoy gerçek araç olursa sıkışıkta bölünebilir ve trafiği azıcık artırır; yalnızca görüntü olursa öteki araçların içinden geçer. Öneri gerçek araç; ilk iş olarak denenip ölçülecek.
- **Park modelleri:** kardan adam ve yığın süslerin, oyun alanının, havuzun üstüne gelmemeli; boş yer bulunamayan parkta çıkmaz.
- **Bayrak ve ampuller:** 29 Ekim ve yılbaşı süsleri yol boyunda, mevsim izleri park içinde; aynı yere gelmez.
- **Telefon:** yeni düğme ve kart yok. İz ve kedi parmakla dokunulacak kadar büyük olmalı, geniş dokunma alanı verilecek.
- **Kayıt ve geri al:** planda “kayda yeni alan gerekmez” yazıyordu; 1. adımda gerekti. Toplanan yığın oyun kapanıp açılınca ya da geri alınca yeniden belirirdi, bu yüzden toplanan parklar kayda yazılır.
- **Performans sınırı:** her öğe en çok 2 çizim çağrısı ve 20 bin üçgen, yalnızca etkinken sahnede. Düşük grafik ayarında parktaki çocuklar çizilmez.
- **Ses:** yeni cümleler paket 06’ya girer; 05 kayıtta, değişmez.

## Kararlar (önerildiği gibi onaylandı)
- **A. Sıra?** Öneri: mevsim izleri, kayıp kedi, düğün konvoyu. En az riskli olan önce, trafiğe dokunan en son.
- **B. Kediyi kim bulsun?** Öneri: çocuk. Yalnızca bu olayda ekip kartı açılmaz. Çocuk ilgilenmezse polis bugünkü gibi kendiliğinden bulur, olay yarım kalmaz.
- **C. Konvoy ne sıklıkta?** Öneri: ilkbahar ve yazın, ayda en çok bir kez. Şehirde yeterince ev ve bağlı yol yoksa çıkmaz.
- **D. Çocuğa ödül?** Öneri: para değil; kedi bulununca var olan “komşu sevinci” ve Şehir Günlüğü satırı. Kardan adam ve yaprakta kaçırma baskısı yok.
