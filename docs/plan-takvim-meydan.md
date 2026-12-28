# Takvimde gün, 10 Kasım, mahya, kent meydanı ve bando (SORULAR 251 + 252)

**Durum (2026-12-27): A-F önerildiği gibi onaylandı; beş adım da yapıldı (2026-12-28), plan bitti.** Taslak: `docs/gorsel-takvim-meydan-taslak.png` (oyunun içinde, gerçek modellerle; bando, direk ve mahya deneme çizimi).

## Temel zorluk
Bir oyun günü bir ay sürer (6 dakika), yıl 72 dakikadır. Günü gerçek yapmak bütçeyi, tarımı, mevsimi ve maçları bozardı. Bu yüzden gün **yalnızca görünen tarihtir**: saatten hesaplanır, kayda yazılmaz, hiçbir kuralı değiştirmez.

**Değişti (kullanıcı, 2026-12-27):** gün sayılmaz, çünkü güneş bir kez batarken tarih 30 gün ilerliyordu.
- Sıradan ayda yalnızca ay ve yıl yazar (Ağustos 2026).
- Önemli günde tarih yazar (23 Nisan 2026) ve o oyun günü boyunca, gece yarısından gece yarısına aynı kalır.
- Taslaktaki sağ alt çizelge bu yüzden geçersizdir.

## 10 Kasım
- 07:00 kısa haber: neden durulduğu bir cümleyle anlatılır (çocuk sirenden korkmasın). Bayraklar yarıya iner.
- 09:05: yumuşak siren, sağ üstte **1881 – ∞**. Oyun 10 gerçek saniye durur: araç, yaya, tren, vapur ve olay süreleri birlikte bekler. ⏩ süreyi kısaltmaz, kamera serbesttir.
- **Trafik:** bütün simülasyon durduğu için kuyruk birikmez, kaldığı yerden sürer. Yalnızca araçlar durdurulsaydı yeni araçlar çıkıp tıkanma yapardı.
- O gün müzik, havai fişek, bando, düğün konvoyu ve kutlama yok. Meydanın çevresinde sessizce duran insanlar kent meydanı adımına (4) kaldı.
- 1939’dan itibaren (1900 çağında yok). Siren, ses panelindeki Olaylar ayarına uyar.

## Ramazan ve mahya
- Tarih gerçek takvime uyar: her yıl yaklaşık 11 gün geri kayar, iki aya yayılabilir, bazı yıllarda iki kez başlar. Basit formül 1902-2097 arasında 202 Ramazan için denendi: 138’i tam, ötekiler en çok 1 gün farklı.
- Mahya yalnızca gece yanar; İstanbul haritasında Sultanahmet, Süleymaniye ve Ayasofya’da, iki minare arasında.
- Yazılar kısa olmalı ki okunsun: SEVGİ, BARIŞ, PAYLAŞ, son gece ELVEDA. Her oyun saatinde değişir.
- 1929’dan önce yazı yerine resim (hilal, yelkenli, lale): yeni harfler Kasım 1928’de kabul edildi.
- Bir Ramazan toplam yaklaşık 6 dakika, mahyanın yandığı gece kısmı yaklaşık 2-2,5 dakika sürer.

## Kent meydanı
- Yeni bina yok. Tanım: yan yana en az **9 meydan taşı** (3×3) + bitişiğinde ya da üstünde çeşme, heykel, anıt ya da saat kulesi + yola bağlantı. Önce 12 kare önermiştim; taslakta 10 kişilik bando 3×3’e rahat sığdı ve oyuncuların kurduğu küçük meydanlar da sayılır.
- İstek görevi `meydan`: 300 nüfustan sonra, bir kez. Var olan meydan görevi baştan tamamlar.

## Bando
- 10 kişi: şef, 3 trampet, 2 davul, 3 boru, 1 zil. Kırmızı üniforma; el kol altyapısı hazır (249).
- 23 Nisan ve 29 Ekim’de 10:00-12:00 ile 14:00-16:00 arası çalar; çevreye en çok 24 izleyici gelir (yalnızca görüntü, trafiğe ve yaya sayısına girmez).
- Müzik kodla üretilen özgün marş; telif derdi yok. Kamera meydana yaklaşınca duyulur, seslendirmede kısılır, ayrı kapatılabilir.
- Meydan yoksa bayram bugünkü gibi sürer. Birden çok meydan varsa en büyüğü.

## Kararlar (onaylı)
- A. Gün yalnızca önemli günlerde yazar, gece yarısı değişir (ilk karar olan ilerleyen gün kaldırıldı).
- B. 10 Kasım’da bütün oyun 10 saniye durur (yalnızca araçlar değil).
- C. Mahya yazıları: SEVGİ, BARIŞ, PAYLAŞ, ELVEDA. Yaş ayrımı yok.
- D. Kent meydanı eşiği 9 kare + bir simge + yol.
- E. Bando için iki bayram daha eklensin: 19 Mayıs ve 30 Ağustos (yalnızca birer veri satırı ve haber).
- F. Bando müziği özgün; İstiklal Marşı ve bilinen marşlar kullanılmaz (İstiklal Marşı’nda herkesin ayakta durması gerekir, oyun içinde fon müziği olması uygun düşmez).

## Sıra (her biri ayrı commit, ayrı birleştirme, tek satırlık kapatma)
1. ✅ Önemli günde tarih (`TARIH.acik`). 2. ✅ 10 Kasım (`ANMA.acik`; `docs/gorsel-10-kasim.png`). 3. ✅ Mahya (`MAHYA.acik`; `docs/gorsel-mahya.png`). 4. ✅ Kent meydanı ve görevi, 10 Kasım’da meydanda duranlar (`KENT_MEYDANI.acik`; `docs/gorsel-kent-meydani.png`). 5. ✅ Bando, müzik, 19 Mayıs ve 30 Ağustos (`BANDO.acik`; `docs/gorsel-bando.png`).

## Denetlenecek
Telefonda saat kutusunun genişliği (tarih uzuyor); 1881 – ∞ yazısının sağ şerit ve görev rozetiyle çakışması; 09:05’te açık kart, ders, tur, bisiklet turu, takip ve kendi şehrindeki ekip çağrısı; saat atlayan ⏩; kayıttan 09:05 sonrasında açılış (tören tekrar etmesin); çağ geçişinde yıl; karlı ve kapsam görünümü; üçgen bütçesi (bando ve izleyici tek çizim çağrısı). Tarihler (arandı, 2026-12-27): 19 Mayıs 3466 sayılı kanunla 20 Haziran 1938’de bayram oldu, yani ilk resmî kutlama 1939; 30 Ağustos 1926 tarihli kanunla (ataturkansiklopedisi.gov.tr). 10 Kasım’ın 1939 başlangıcı ilk ölüm yıldönümü olduğu içindir; o yılki sirenin kaynağı bulunamadı.
