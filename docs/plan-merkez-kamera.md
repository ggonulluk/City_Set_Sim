# Görev Merkezi: kontrol odası ve canlı olay yeri (SORULAR 219)

Durum: **A-D önerildiği gibi onaylandı (2026-12-25).** Dört adım da bitti (`gorsel-merkez-ambulans.png`, `gorsel-merkez-ekipler.png`, `gorsel-merkez-oda.png`, `gorsel-merkez-sehir.png`). Görsel: `gorsel-merkez-kamera-taslak.png`.
Görsel birleştirme: şehir ve olay yeri oyunun kendi çizimi, çerçeve ve yerleşim çizim taslağı (simgeler ve cümleler birbirini tutmuyor).

## İstek
1. Oyuncu bir koordinasyon merkezinde oturuyor gibi olsun, şehri kameradan izlesin.
2. Ekip olay yerinde gerçekten çalışsın: ambulans varır, görevliler iner, hastayı sedyeyle araca alır. Şehrin insanları da oradadır.

## Olur mu
- **Olay yeri sahnesi: olur.** İnsan ve araç modelleri yakından yeterince düzgün. Eksik olan: olay yerinde park eden araç (bugün varan araç kayboluyor), sedye, ekip kıyafeti ve adım adım hareket.
- **Kontrol odası görünümü: olur.** Koyu çerçeve ve “Canlı kamera” etiketi yalnızca arayüzdür, çizim maliyeti yoktur.
- **Aynı anda birden çok canlı ekran: pahalı.** Yakın kamera şehrin neredeyse tamamı kadar yük getiriyor.

| Görünüm (deneme bilgisayarı) | Çizim çağrısı | Üçgen |
|---|---|---|
| Bütün şehir | 261 | 554 bin |
| Sokak kamerası | 203-237 | 595-621 bin |
| Olay yeri kamerası | 165 | 393 bin |

Yani ikinci bir canlı pencere, her karede çizilirse yükü yaklaşık iki katına çıkarır.

## Öneri
- **Tek kamera, iki görünüm:** 🗺️ Şehir ve 🎥 Canlı kamera. Aynı anda biri çizilir, ek yük olmaz. Telefonda da rahat.
- **Küçük canlı pencere** yalnızca bilgisayarda ve Orta/Yüksek grafikte, saniyede yaklaşık 10 kare, en çok bir tane. Gerçek cihazda ölçülmeden açılmaz.
- **Sahne süreye uyar:** iş zaten ekip başına 14 sn. Sahne bu süreyi doldurur, çağrıyı uzatmaz.
- **Ekip sayısı görünür olur:** iki hastaya tek ambulans gittiyse ikinci hasta kapıda bekler. Çocuk neden destek gerektiğini gözüyle görür.
- **Dil:** hasta sakin, el sallayabilir; kan ya da korku yok. Komşular uzaktan bakar.

| Ekip | Sahne |
|---|---|
| 🚑 Ambulans | İki görevli iner, sedye çıkar, hasta yatar, ambulansa alınır |
| 🚒 İtfaiye | Hortum açılır, su alevi küçültür |
| 🚓 Polis | Sokakta aranır, kedi bulunup sahibine verilir |
| 🛠️ Tamirci | Dubalar konur, boru onarılır, su çekilir |
| 🐾 Veteriner | Yavru battaniyeye sarılır, araca alınır |

## Adımlar (her biri ayrı main'e)
1. ✅ Ambulans sahnesi, olay yerinde park eden araçlar (bütün ekipler) ve 🎥 / 🗺️ geçişi.
2. ✅ Öteki dört ekibin sahnesi (`docs/gorsel-merkez-ekipler.png`).
3. Kontrol odası çerçevesi, bilgisayarda küçük canlı pencere (ölçümle).
4. ✅ Kendi şehrinde “Ekipleri ben yöneteyim” (önceki planın 2c adımı): aynı sahneler orada da görünür. (Sahneler kendi şehrine öne alındı, ✅ SORULAR 221; ekip yönetimi SORULAR 228.)

## Çelişki riski
- **Üst üste çağrılar:** çocuk kamerayı izlerken öteki çağrı bekler. Çağrı düğmeleri kamerada da görünür kalmalı, süre payı yeniden ölçülmeli.
- **Trafik:** park eden araç yolu kapatmamalı; kaldırım kenarında durur, öteki araçlar yanından geçer.
- **Yer:** bazı evin önü dar ya da arkada kalır. Kamera açısı evin yola bakan yüzüne göre seçilmeli, öndeki yüksek bina görüşü kapatmamalı.

## Kararlar
- **A. Kamera:** tek ekranda geçiş (öneri) mi, hep açık küçük pencere mi?
- **B. Kameraya geçiş:** ekip varınca kendiliğinden mi, düğmeyle mi? Öneri: başka çağrı beklemiyorsa kendiliğinden, bekliyorsa düğmeyle.
- **C. Sıra:** ambulansla başlayıp sonra ötekiler (öneri).
- **D. Çerçeve:** koyu kontrol odası görünümü yalnızca Görev Merkezi'nde (öneri), kendi şehrinde olmaz.

## 3. adım ölçümü (2026-12-25)

Yazılımla çizen test ortamı, 1280×720; süreler yalnızca birbirine göre anlamlıdır. Ekip yoldayken:

| Grafik | Ana kare | Pencerenin bir çizimi | Pencere içeriği |
|---|---|---|---|
| Orta | 217 ms | 56 ms (%26) | 68 çizim, 344 bin üçgen |
| Yüksek | 310 ms | 68 ms (%22) | 57 çizim, 333 bin üçgen |

60 karelik bir saniyede 10 çizim, ortalama yükte yaklaşık %4 artış demektir; yük altı karede bir gelir. Gerçek ekran kartında ölçülmedi. Bu yüzden oyun kendisi ölçer (`PencereOlcum`): pencere en az 45 FPS’te açılır, 36’nın altında kapanır. `?debug` satırı durumu ve süreyi yazar. `MERKEZ_ODA.acik: false` her şeyi, `pencere: false` yalnızca pencereyi kaldırır.
