# Toplu taşıma kampanyası (SORULAR 148)

Taslak görsel: `docs/gorsel-kampanya-kredi-taslak.png` (sayılar örnek). Kod yazılmadı, karar bekliyor.

## Bugün (ölçüldü, 2026-12-22, deneme şehri, 3.300 nüfus)
- Arabasız yolculuk payı: yürüme %14, raylı %10, belediye otobüsü %10, bisiklet %2. Bunlar yola çıkan otomobil sayısını azaltıyor (`traffic.spawnTrips`).
- Evlerin %32'si bir raylı durağa 4 kareden yakın.
- Belediye otobüsünün durağı ve hattı yok: pay yalnızca belediye sayısına bağlı.
- **Paya %20 eklemek trafiği düzeltmedi:** akıcılık puanı 0,21'de kaldı. Sokaktaki araç sayısı performans için 300'de tutuluyor ve bu tavan sürenin %95'inde dolu; azalan yolculuğun yerini hemen başka araç alıyor.
- **Asıl tıkanıklık kavşakta (SORULAR 152):** 20 saniye bekleyen araç dolu kavşağa zorla giriyor (`TRAFIK.azamiBekleme`), kavşak yavaşlıyor, daha çok araç zorla giriyor. 3 araçlık kavşak karesinde 59 araç görüldü.

Sonuç: su kampanyası gibi yalnızca bir oranı değiştiren kampanya, büyük şehirde hiçbir şey hissettirmez.
Ölçümün sınırı: tek şehirde, tarayıcısız yapıldı. Küçük ve orta şehirde etkisi 1. adımda ölçülecek.

## Öneri: üç adım, ayrı ayrı main'e

### 1. Kavşak yığılması (SORULAR 152)
- Zorla girişe sınır: kavşak kapasitesinin çok üstündeyse araç beklemeye devam eder. Karşılıklı kilitlenmeyi çözmek için çok uzun bekleyen araç rotasını yeniler, olmazsa sessizce kaldırılır.
- Araç tavanı toplu taşımayla orantılı düşer; böylece payın etkisi büyük şehirde de görünür.
- Bekçi test: hiçbir karede kapasitenin birkaç katından çok araç olmaz; arabasız pay artınca akıcılık artar.
- Trafik puanı ev talebini etkilediği için şehirler biraz hızlı büyüyebilir; `butce-denge` testi yeniden bakılacak.

### 2. Ağ yeterliliği
- Ölçü: evlerin yüzde kaçı işe yarayan bir durağa yürüme uzaklığında (tren, tramvay, metro, vapur). Hesap `computeRailShare` içinde zaten var, dışarı açılacak.
- Danışman kartında "🚏 Durağa yakın evler" çubuğu ve 📍 en çok evi durağa uzak olan yer.

### 3. Kampanya
- Danışman kartında 🚋 **Arabasız gün** düğmesi. Su kampanyası gibi 12 saat sürer, 12 saat ara verir.
- Evlerin en az %30'u durağa yakınsa başlar; değilse kart "önce durak kur" der ve yeri gösterir.
- Etkisi ağa bağlı: durağa yakın evlerde raylı pay 1,5 katına çıkar, uzak evlerde değişmez. Çocuk ağ kurmanın değerini görür.
- Görüntü: duraklarda daha çok yaya. Bitince sabit cümle: "Bugün daha çok kişi trenle geldi." Rozet: 🚋 Yolcu dostu.

## Kararlar
- **A.** Önce kavşak yığılması düzelsin mi? Öneri: evet. Kampanyadan bağımsız olarak da bütün şehirlerin trafiğini iyileştirir.
- **B.** Eşik %30 olsun mu? Öneri: evet, deneme şehri (%32) sınırı az farkla geçiyor.
- **C.** Kampanya bedava mı? Öneri: bedava; su kampanyasıyla aynı kural.
