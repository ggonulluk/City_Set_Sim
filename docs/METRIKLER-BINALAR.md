# Bina metrikleri: hangi bina ne sağlıyor?

**Bu dosya elle yazılmaz.** Oyunun kendi verisinden çıkar; denge sayıları değişince `npm run metrikler` yeniler. Neyin neyi etkilediği: [METRIKLER.md](METRIKLER.md).

## Evler, dükkânlar, fabrikalar
Vergi, normal vergi kademesinde ve bir aydadır. Evde herkesin işi olduğu, iş yerinde bütün işlerin dolduğu, dükkânda yeterli müşteri bulunduğu varsayılır. Gerçek ekonomide şehrin kendi vergisinin %35’i devlet payıyla yer değiştirir; o sütun olağan dönem içindir ve fabrikada dışarı satış farkını içermez.

| Yapı ve seviye | Kaç | Aylık vergi (basit) | Aylık vergi (gerçek) | Su / elektrik | Bu seviye için gereken |
|---|---|---|---|---|---|
| Ev 1 | 4 kişi | 5,6 | 3,6 | 4 / 4 | yol (en çok 3 kare) |
| Ev 2 | 12 kişi | 16,8 | 10,9 | 12 / 12 | Su, Elektrik, Eğitim, Sağlık |
| Ev 3 | 30 kişi | 42 | 27,3 | 30 / 30 | Su, Elektrik, Eğitim, Hastane, Güvenlik, İtfaiye, Mutluluk, Ekmek |
| Dükkân 1 | 3 iş | 9,1 | 5,9 | 2,4 / 3,6 | yol (en çok 3 kare) |
| Dükkân 2 | 8 iş | 24,4 | 15,9 | 6,4 / 9,6 | Su, Elektrik, Güvenlik |
| Dükkân 3 | 20 iş | 61 | 39,7 | 16 / 24 | Su, Elektrik, Güvenlik, İtfaiye, Ekonomi, Tamir, Mal, Paket |
| Fabrika 1 | 5 iş | 6,3 | 4,1 | 7,5 / 7,5 | yol (en çok 3 kare) |
| Fabrika 2 | 12 iş | 15 | 9,8 | 18 / 18 | Su, Elektrik, İtfaiye |
| Fabrika 3 | 25 iş | 31,3 | 20,3 | 37,5 / 37,5 | Su, Elektrik, İtfaiye, Güvenlik, Yakıt, Ham madde |

İhtiyacın “yeterli” sayılması için kapsam gücü en az 0,25 olmalı. Hizmet bekleyen her ev, refahın “Hizmetler” parçasını düşürür.

## Hizmet yapıları
- **Kapsam (kare, güç):** en uzak etki ve yapının yanındaki güç.
- **Turizm:** aynı türden ilk yapının aylık geliri. İkincisi yarısını, üçüncüsü üçte birini getirir; her farklı tür toplamı %6 artırır (en çok %48). Şehir dışına bağlantı yoksa sıfırdır.
- **Ayda net (küçük / büyük):** turizm − bakım. Büyük şehirde (3.000 kişi ve üstü, gerçek ekonomi) bakıma %70 yenileme payı eklenir. Özel gelirler (pazar, liman, uçuş, paket), çeşit artışı ve çalışan vergisi bu sayıda yoktur.
- **Büyütür:** bu ihtiyacı isteyen yapı ve ulaşacağı seviye.
- **Refah:** etkilediği refah parçaları.

### Eğitim, sağlık, güvenlik
| Yapı | Fiyat | Bakım | Turizm | Ayda net (küçük / büyük) | Çalışan | Açılır (kişi) | Sağladığı | Büyütür | Refah | Özel etki |
|---|---|---|---|---|---|---|---|---|---|---|
| 🏫 İlkokul | 1.000 | 150 |  | −150 / −255 | 10 |  | Eğitim (10 kare, 0,8) | Eğitim → Ev 2 ve 3 |  |  |
| 🎒 Lise | 1.500 | 200 |  | −200 / −340 | 14 | 250 | Eğitim (14 kare, 1) | Eğitim → Ev 2 ve 3 |  |  |
| 🎓 Üniversite | 4.000 | 500 |  | −500 / −850 | 40 | 800 | Eğitim (24 kare, 1); Ekonomi (12 kare, 0,6) | Eğitim → Ev 2 ve 3; Ekonomi → Dükkân 3 |  |  |
| 🏥 Hastane | 2.500 | 300 |  | −300 / −510 | 30 | 100 | Sağlık (14 kare, 1); Hastane (14 kare, 1) | Sağlık → Ev 2; Hastane → Ev 3 |  |  |
| 🚒 İtfaiye | 1.200 | 150 |  | −150 / −255 | 12 |  | İtfaiye (12 kare, 1) | İtfaiye → Ev 3, Dükkân 3, Fabrika 2 ve 3 |  |  |
| 👮 Karakol | 1.200 | 150 |  | −150 / −255 | 12 |  | Güvenlik (12 kare, 1) | Güvenlik → Ev 3, Dükkân 2 ve 3, Fabrika 3 |  |  |
| 📚 Kütüphane | 500 | 30 |  | −30 / −51 | 4 | 100 | Eğitim (8 kare, 0,5); Mutluluk (6 kare, 0,4) | Eğitim → Ev 2 ve 3; Mutluluk → Ev 3 | Mutluluk |  |
| 🩺 Sağlık ocağı | 600 | 80 |  | −80 / −136 | 6 |  | Sağlık (8 kare, 0,8) | Sağlık → Ev 2 |  |  |

### Su ve elektrik
| Yapı | Fiyat | Bakım | Turizm | Ayda net (küçük / büyük) | Çalışan | Açılır (kişi) | Sağladığı | Büyütür | Refah | Özel etki |
|---|---|---|---|---|---|---|---|---|---|---|
| 💧 Su kulesi | 500 | 60 |  | −60 / −102 | 2 |  | 1.200 su | Su → Ev 2 ve 3, Dükkân 2 ve 3, Fabrika 2 ve 3 | Su ve elektrik | Usta Başkan’da yer altı suyu yalnızca 3 kuleye yeter |
| 🚰 Su arıtma | 2.000 | 200 |  | −200 / −340 | 8 | 500 | 5.000 su | Su → Ev 2 ve 3, Dükkân 2 ve 3, Fabrika 2 ve 3 | Su ve elektrik | Usta Başkan’da yazın dere azalınca yarıya iner |
| 🌬️ Rüzgâr gülü | 600 | 50 |  | −50 / −85 | 1 |  | 1.000 elektrik | Elektrik → Ev 2 ve 3, Dükkân 2 ve 3, Fabrika 2 ve 3 | Su ve elektrik, Doğa |  |
| ☀️ Güneş paneli | 2.000 | 150 |  | −150 / −255 | 3 | 250 | 4.000 elektrik | Elektrik → Ev 2 ve 3, Dükkân 2 ve 3, Fabrika 2 ve 3 | Su ve elektrik, Doğa |  |
| 🏭 Buhar santrali | 1.500 | 120 |  | −120 / −204 | 10 | 250 | 4.000 elektrik | Elektrik → Ev 2 ve 3, Dükkân 2 ve 3, Fabrika 2 ve 3 | Su ve elektrik, **−Gürültü** | Kirli elektrik: doğa puanını düşürür |
| ♻️ Geri dönüşüm merkezi | 900 | 60 |  | −60 / −102 | 10 | 250 |  |  | Doğa | Doğa puanının beşte biri: 14 kare içindeki evlerin atığını toplar |
| 🏞️ Baraj | 5.000 | 250 |  | −250 / −425 | 10 | 500 | 6.000 su | Su → Ev 2 ve 3, Dükkân 2 ve 3, Fabrika 2 ve 3 | Su ve elektrik | Usta Başkan’da kışın dolar, yazın verir; kurak yılda azalır |
| 🌧️ Yağmur suyu deposu | 250 | 10 |  | −10 / −17 | 1 | 100 | 500 su | Su → Ev 2 ve 3, Dükkân 2 ve 3, Fabrika 2 ve 3 | Su ve elektrik | Usta Başkan’da çevredeki çatılar kadar toplar; su baskınını azaltır |

### Üretim ve ekmek
| Yapı | Fiyat | Bakım | Turizm | Ayda net (küçük / büyük) | Çalışan | Açılır (kişi) | Sağladığı | Büyütür | Refah | Özel etki |
|---|---|---|---|---|---|---|---|---|---|---|
| 🌾 Buğday tarlası | 300 | 15 |  | −15 / −25,5 | 4 | 100 | 800 buğday | Ekmek → Ev 3 |  | Köy dışında yarım ürün; çölde yarım ürün; kışın az |
| 🛖 Ambar | 250 | 10 |  | −10 / −17 | 2 | 100 |  |  |  | Yazın artan buğdayı kışa saklar |
| 🥖 Fırın | 500 | 30 |  | −30 / −51 | 5 | 100 | 2.000 ekmek | Ekmek → Ev 3 |  |  |
| 🛒 Market | 600 | 40 |  | −40 / −68 | 6 | 100 | Ekmek (9 kare, 1) | Ekmek → Ev 3 |  |  |
| 🪨 Taş ocağı | 800 | 60 |  | −60 / −102 | 8 | 100 | 600 ham madde | Ham madde → Fabrika 3; Mal → Dükkân 3 |  | Yakınında kayalık yoksa yarım ürün |
| ⛏️ Maden | 2.000 | 150 |  | −150 / −255 | 15 | 250 | 1.500 ham madde | Ham madde → Fabrika 3; Mal → Dükkân 3 |  | Dağdaki kayalığa kurulur |
| 🐄 Çiftlik | 600 | 40 |  | −40 / −68 | 5 | 100 | 800 süt |  | Sofra | Köy dışında yarım ürün |
| 🍎 Meyve bahçesi | 500 | 30 |  | −30 / −51 | 4 | 100 | 800 meyve |  | Sofra | Köy dışında yarım ürün |
| 🎣 Balıkçı | 400 | 30 |  | −30 / −51 | 4 | 100 | 700 balık |  | Sofra |  |

### Yönetim, ekonomi, ulaşım
| Yapı | Fiyat | Bakım | Turizm | Ayda net (küçük / büyük) | Çalışan | Açılır (kişi) | Sağladığı | Büyütür | Refah | Özel etki |
|---|---|---|---|---|---|---|---|---|---|---|
| 🏛️ Belediye | 2.000 | 200 |  | −200 / −340 | 20 | 100 | Mutluluk (16 kare, 0,5); Ekonomi (10 kare, 0,4) | Mutluluk → Ev 3; Ekonomi → Dükkân 3 | Mutluluk | Kredi almak ve otobüs hattı kurmak için gerekir; belediye otobüslerinin bir kısmı bedava olur |
| 🏦 Banka | 800 | 50 |  | −50 / −85 | 8 | 100 | Ekonomi (8 kare, 1) | Ekonomi → Dükkân 3 |  |  |
| 📮 Postane | 600 | 40 |  | −40 / −68 | 6 | 100 | Ekonomi (7 kare, 0,6); Mutluluk (5 kare, 0,2) | Ekonomi → Dükkân 3; Mutluluk → Ev 3 | Mutluluk |  |
| 📦 Kargo deposu | 1.500 | 120 |  | −120 / −204 | 14 | 250 | Ekonomi (12 kare, 0,8) | Ekonomi → Dükkân 3; Paket → Dükkân 3 |  | 14 kare çevreye paket dağıtır (Dükkân 3 paket ister); paket başına 2 🪙 gelir, kamyonet başına 40 🪙 bakım |
| 🚌 Otogar | 1.500 | 150 | 100 | −50 / −155 | 15 | 500 | Ekonomi (10 kare, 0,5) | Ekonomi → Dükkân 3 | Turizm | Şehir dışına yol varsa ev isteği +0,05, dükkân isteği +0,08 |
| ⚓ Liman | 1.500 | 60 |  | −60 / −102 | 24 | 150 |  |  |  | Uğrayan gemi başına 160 🪙, dükkânlara mal; dışarı satışta en ucuz taşıma |
| ⛽ Benzinci | 700 | 50 |  | −50 / −85 | 6 | 100 | Yakıt (12 kare, 1) | Yakıt → Fabrika 3 |  |  |
| 🔧 Tamirci | 400 | 30 |  | −30 / −51 | 4 | 100 | Tamir (10 kare, 1) | Tamir → Dükkân 3 |  |  |
| ✈️ Havalimanı | 6.000 | 200 | 80 | −120 / −260 | 60 | 1000 | Ekonomi (16 kare, 0,6) | Ekonomi → Dükkân 3 | Turizm, **−Gürültü** | Ayda 4 uçuş × 70 🪙; turizm geliri ×1,3; yakın evlerin mutluluğu azalır |
| 🍅 Semt pazarı | 350 | 25 |  | −25 / −42,5 | 8 | 100 | Mutluluk (7 kare, 0,5); Ekonomi (6 kare, 0,5) | Mutluluk → Ev 3; Ekonomi → Dükkân 3 | Mutluluk | Ayda 45 🪙 + şehirde üretilen her taze ürün için 20 🪙; yakında 60 kişi oturuyorsa tam |
| 🏨 Otel | 1.500 | 40 |  | −40 / −68 | 15 | 250 | Ekonomi (8 kare, 0,4) | Ekonomi → Dükkân 3 |  | Dolu otel turizmi en çok %25 artırır (oda sınırı 75 turist); en çok 3 otel dolar, her biri ayrı bir gezilecek yer ister |
| 🔬 Teknoloji merkezi | 6.000 | 300 |  | −300 / −510 | 40 | 1000 | Ekonomi (12 kare, 0,6) | Ekonomi → Dükkân 3 |  | Uydu projesi (3 aşama, her biri 2.000 🪙) |
| 🚀 Fırlatma rampası | 4.000 | 100 |  | −100 / −170 | 20 | 1000 | Ekonomi (10 kare, 0,4) | Ekonomi → Dükkân 3 | **−Gürültü** | Uyduyu fırlatır |
| 🚂 Tren garı | 900 | 20 |  | −20 / −34 | 10 | 250 |  |  |  | Dışarı bağlı hatta turist getirir; dışarı satışta ucuz taşıma |

### Mahalle ve eğlence
| Yapı | Fiyat | Bakım | Turizm | Ayda net (küçük / büyük) | Çalışan | Açılır (kişi) | Sağladığı | Büyütür | Refah | Özel etki |
|---|---|---|---|---|---|---|---|---|---|---|
| 🌳 Park | 100 | 20 |  | −20 / −34 | 2 |  | Mutluluk (5 kare, 0,7) | Mutluluk → Ev 3 | Mutluluk, Doğa |  |
| 🕌 Cami | 800 | 30 |  | −30 / −51 | 3 |  | Mutluluk (9 kare, 0,8) | Mutluluk → Ev 3 | Mutluluk |  |
| ⛪ Kilise | 800 | 30 |  | −30 / −51 | 3 |  | Mutluluk (9 kare, 0,8) | Mutluluk → Ev 3 | Mutluluk |  |
| 🎡 Lunapark | 4.000 | 400 | 240 | −160 / −440 | 25 | 800 | Mutluluk (22 kare, 1) | Mutluluk → Ev 3 | Mutluluk, Eğlence çeşidi, Turizm, **−Gürültü** |  |
| 🏟️ Stadyum | 5.000 | 400 | 160 | −240 / −520 | 30 | 1200 | Mutluluk (18 kare, 0,8); Ekonomi (10 kare, 0,5) | Mutluluk → Ev 3; Ekonomi → Dükkân 3 | Mutluluk, Eğlence çeşidi, Turizm, **−Gürültü** | Maç akşamı trafik; takımın sahası |
| 🍽️ Dağ restoranı | 900 | 60 | 48 | −12 / −54 | 6 | 250 | Mutluluk (6 kare, 0,6) | Mutluluk → Ev 3 | Mutluluk, Eğlence çeşidi, Turizm |  |
| ⛷️ Kayak merkezi | 3.000 | 320 | 200 | −120 / −344 | 12 | 800 | Mutluluk (12 kare, 0,8) | Mutluluk → Ev 3 | Mutluluk, Eğlence çeşidi, Turizm |  |
| 🍦 Dondurmacı | 300 | 20 |  | −20 / −34 | 3 |  | Mutluluk (5 kare, 0,5) | Mutluluk → Ev 3 | Mutluluk, Eğlence çeşidi |  |
| 🍝 Lokanta | 500 | 30 | 24 | −6 / −27 | 6 | 100 | Mutluluk (5 kare, 0,4); Ekonomi (4 kare, 0,3) | Mutluluk → Ev 3; Ekonomi → Dükkân 3 | Mutluluk, Eğlence çeşidi, Turizm |  |
| 🎬 Sinema | 900 | 60 | 32 | −28 / −70 | 8 | 100 | Mutluluk (8 kare, 0,6) | Mutluluk → Ev 3 | Mutluluk, Eğlence çeşidi, Turizm |  |
| 🛍️ Alışveriş merkezi | 2.500 | 280 | 120 | −160 / −356 | 40 | 500 | Mutluluk (10 kare, 0,5); Ekonomi (10 kare, 0,6) | Mutluluk → Ev 3; Ekonomi → Dükkân 3 | Mutluluk, Eğlence çeşidi, Turizm |  |
| 🎵 Konser salonu | 2.000 | 200 | 100 | −100 / −240 | 15 | 500 | Mutluluk (14 kare, 0,8) | Mutluluk → Ev 3 | Mutluluk, Eğlence çeşidi, Turizm, **−Gürültü** |  |
| 🐾 Hayvan barınağı | 600 | 40 |  | −40 / −68 | 6 | 100 | Mutluluk (6 kare, 0,3) | Mutluluk → Ev 3 | Mutluluk |  |
| 🏀 Basketbol sahası | 300 | 15 |  | −15 / −25,5 | 1 |  | Mutluluk (6 kare, 0,5) | Mutluluk → Ev 3 | Mutluluk, Eğlence çeşidi |  |
| 🎾 Tenis kortu | 500 | 25 |  | −25 / −42,5 | 2 | 100 | Mutluluk (7 kare, 0,5) | Mutluluk → Ev 3 | Mutluluk, Eğlence çeşidi |  |
| 🏊 Açık yüzme havuzu | 1.200 | 80 |  | −80 / −136 | 6 | 250 | Mutluluk (10 kare, 0,7) | Mutluluk → Ev 3 | Mutluluk, Eğlence çeşidi |  |

### Turistik yapılar
| Yapı | Fiyat | Bakım | Turizm | Ayda net (küçük / büyük) | Çalışan | Açılır (kişi) | Sağladığı | Büyütür | Refah | Özel etki |
|---|---|---|---|---|---|---|---|---|---|---|
| 🏺 Müze | 2.200 | 160 | 140 | −20 / −132 | 10 | 500 | Mutluluk (10 kare, 0,6); Eğitim (8 kare, 0,4) | Mutluluk → Ev 3; Eğitim → Ev 2 ve 3 | Mutluluk, Eğlence çeşidi, Turizm |  |
| 🗿 Heykel | 200 | 5 | 12 | +7 / +3,5 | 1 |  | Mutluluk (3 kare, 0,3) | Mutluluk → Ev 3 | Mutluluk, Eğlence çeşidi, Turizm |  |
| 🗽 Anıt | 800 | 20 | 40 | +20 / +6 | 1 | 250 | Mutluluk (6 kare, 0,5) | Mutluluk → Ev 3 | Mutluluk, Eğlence çeşidi, Turizm |  |
| 🕰️ Saat kulesi | 1.200 | 30 | 60 | +30 / +9 | 1 | 250 | Mutluluk (6 kare, 0,4) | Mutluluk → Ev 3 | Mutluluk, Eğlence çeşidi, Turizm |  |
| 🗼 Büyük anıt | 3.000 | 60 | 160 | +100 / +58 | 4 | 800 | Mutluluk (12 kare, 0,7) | Mutluluk → Ev 3 | Mutluluk, Eğlence çeşidi, Turizm |  |

### Yalnızca bir şehir haritasında
| Yapı | Fiyat | Bakım | Turizm | Ayda net (küçük / büyük) | Çalışan | Açılır (kişi) | Sağladığı | Büyütür | Refah | Özel etki |
|---|---|---|---|---|---|---|---|---|---|---|
| 🕌 Ayasofya | 1.500 | 35 | 100 | +65 / +40,5 | 12 | 250 | Mutluluk (14 kare, 1) | Mutluluk → Ev 3 | Mutluluk, Eğlence çeşidi, Turizm |  |
| 🕌 Sultanahmet Camii | 1.500 | 35 | 100 | +65 / +40,5 | 12 | 250 | Mutluluk (14 kare, 1) | Mutluluk → Ev 3 | Mutluluk, Eğlence çeşidi, Turizm |  |
| 🕌 Süleymaniye Camii | 1.200 | 30 | 80 | +50 / +29 | 10 | 250 | Mutluluk (12 kare, 1) | Mutluluk → Ev 3 | Mutluluk, Eğlence çeşidi, Turizm |  |
| 🗼 Galata Kulesi | 800 | 20 | 60 | +40 / +26 | 4 | 100 | Mutluluk (8 kare, 0,8) | Mutluluk → Ev 3 | Mutluluk, Eğlence çeşidi, Turizm |  |
| 🏝️ Kız Kulesi | 800 | 20 | 60 | +40 / +26 | 4 | 100 | Mutluluk (8 kare, 0,8) | Mutluluk → Ev 3 | Mutluluk, Eğlence çeşidi, Turizm |  |
| 🏰 Topkapı Sarayı | 1.800 | 40 | 112 | +72 / +44 | 12 | 250 | Mutluluk (14 kare, 1) | Mutluluk → Ev 3 | Mutluluk, Eğlence çeşidi, Turizm |  |
| 🏛️ Dolmabahçe Sarayı | 1.600 | 40 | 100 | +60 / +32 | 10 | 500 | Mutluluk (12 kare, 1) | Mutluluk → Ev 3 | Mutluluk, Eğlence çeşidi, Turizm |  |
| 🏛️ Beylerbeyi Sarayı | 1.000 | 25 | 68 | +43 / +25,5 | 8 | 250 | Mutluluk (10 kare, 0,8) | Mutluluk → Ev 3 | Mutluluk, Eğlence çeşidi, Turizm |  |
| 🚂 Haydarpaşa Garı | 1.600 | 40 | 100 | +60 / +32 | 12 | 500 | Mutluluk (12 kare, 1) | Mutluluk → Ev 3 | Mutluluk, Eğlence çeşidi, Turizm | Önüne ray gelirse trenler durur |
| 🕰️ İzmir Saat Kulesi | 800 | 20 | 60 | +40 / +26 | 4 | 100 | Mutluluk (8 kare, 0,8) | Mutluluk → Ev 3 | Mutluluk, Eğlence çeşidi, Turizm |  |
| 🔼 Tarihî Asansör | 800 | 20 | 60 | +40 / +26 | 4 | 100 | Mutluluk (8 kare, 0,8) | Mutluluk → Ev 3 | Mutluluk, Eğlence çeşidi, Turizm |  |
| 🏰 Kadifekale | 1.200 | 30 | 80 | +50 / +29 | 8 | 250 | Mutluluk (12 kare, 1) | Mutluluk → Ev 3 | Mutluluk, Eğlence çeşidi, Turizm |  |
| 🏛️ Anıtkabir | 2.000 | 40 |  | −40 / −68 | 12 | 250 | Eğitim (14 kare, 0,5) | Eğitim → Ev 2 ve 3 |  |  |
| 🏰 Ankara Kalesi | 1.500 | 35 | 92 | +57 / +32,5 | 8 | 250 | Mutluluk (14 kare, 1) | Mutluluk → Ev 3 | Mutluluk, Eğlence çeşidi, Turizm |  |
| 📜 Birinci Meclis | 900 | 25 | 64 | +39 / +21,5 | 6 | 100 | Eğitim (10 kare, 0,5); Mutluluk (10 kare, 0,6) | Eğitim → Ev 2 ve 3; Mutluluk → Ev 3 | Mutluluk, Eğlence çeşidi, Turizm |  |

## Refah parçaları
| Parça | En çok | Nasıl artar |
|---|---|---|
| 😊 Mutluluk | 14 | Evlerin yakınına park, süs, eğlence yeri koy |
| 🏥 Hizmetler | 16 | Büyümek isteyen evler bir hizmet bekliyor: simgelere bak |
| 🌳 Doğa | 10 | Evlerin yanına ağaç, park ve çiçek koy; bisiklet yolu, tramvay ve geri dönüşüm merkezi kur |
| ♿ Herkes için | 8 | Yaşlılar ve tekerlekli sandalye için evlerin yanına bank, ağaç ve yaya geçidi koy |
| 🎭 Eğlence çeşidi | 10 | Farklı eğlence yerleri kur: dondurmacı, sinema, konser salonu… |
| 🍽️ Sofra | 9 | Sofralar zenginleşsin: çiftlik 🐄, meyve bahçesi 🍎 ve kıyıya balıkçı 🎣 kur |
| 🚗 Trafik | 12 | Sıkışan yollar için 🚗 trafik danışmanına dokun |
| 💧 Su ve elektrik | 12 | Su kulesi ve elektrik santrali ekle |
| 📷 Turizm | 9 | Müze, anıt, saat kulesi kur; şehir dışına giden yol olsun |
