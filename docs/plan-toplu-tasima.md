# Toplu taşıma kampanyası (SORULAR 148)

Taslak görsel: `docs/gorsel-kampanya-kredi-taslak.png` (sayılar örnek). Kararlar 2026-12-22 önerildiği gibi onaylandı; her adım ayrı ayrı main’e.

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

**Yapıldı (2026-12-22), plandan farkı:** zorla girişe sınır koymak şehri tümden kilitledi (biten yolculuk 285 → 57). Zorla giriş tümüyle kaldırıldı, yerine "çıkışı dolu kavşağa girme" kuralı geldi (`TRAFIK.akanPay`, `vazgec`, `tavanEnAz`; `traffic.serit/ayrilan/aracTavani`). Rota yenileme ve yayaya sıra denendi, ölçülebilir etkisi olmadığı için konmadı. Bekçi: `tests/kavsak-yigilma.test.ts`.

| Biten yolculuk | Önce | Sonra |
|---|---|---|
| Deneme şehri, bir gün (3 deneme ortalaması) | 287 | 642 |
| Yol ver kavşağı (yoğun) | 372 | 385 |
| Işıklı kavşak (yoğun) | 801 | 803 |
| Göbek (yoğun) | 640 | 691 |
| Katlı kavşak (yoğun) | 1.102 | 1.076 |

### 2. Ağ yeterliliği
- Ölçü: evlerin yüzde kaçı işe yarayan bir durağa yürüme uzaklığında (tren, tramvay, metro, vapur). Hesap `computeRailShare` içinde zaten var, dışarı açılacak.
- Danışman kartında "🚏 Durağa yakın evler" çubuğu ve 📍 en çok evi durağa uzak olan yer.

**Yapıldı (2026-12-23).** `data/topluTasima.ts`, `traffic.durakAgi`, `tests/durak-agi.test.ts`. Otobüs sayılmıyor (oyunda otobüs durağı yok, otobüs payı belediyeden gelir). Düzeltme: yukarıdaki %32 kaba ölçümdü (her durak, 4 kare); işe yarayan duraklar ve her türün kendi uzaklığıyla deneme şehri %27, yani %30 eşiğinin biraz altında.

### 3. Kampanya
- Danışman kartında 🚋 **Arabasız gün** düğmesi. Su kampanyası gibi 12 saat sürer, 12 saat ara verir.
- Evlerin en az %30'u durağa yakınsa başlar; değilse kart "önce durak kur" der ve yeri gösterir.
- Etkisi ağa bağlı: durağa yakın evlerde raylı pay 1,5 katına çıkar, uzak evlerde değişmez. Çocuk ağ kurmanın değerini görür.
- Görüntü: duraklarda daha çok yaya. Bitince sabit cümle: "Bugün daha çok kişi trenle geldi." Rozet: 🚋 Yolcu dostu.

## Kararlar
- **A.** Önce kavşak yığılması düzelsin mi? Öneri: evet. Kampanyadan bağımsız olarak da bütün şehirlerin trafiğini iyileştirir.
- **B.** Eşik %30 olsun mu? Öneri: evet, deneme şehri (%32) sınırı az farkla geçiyor.
- **C.** Kampanya bedava mı? Öneri: bedava; su kampanyasıyla aynı kural.

**3. adım yapıldı (2026-12-23).** Plandan farkı: bitiş cümlesi "trenle geldi" yerine "toplu taşımaya bindi" (yalnızca vapuru olan şehirde de doğru olsun).

| 11 oyun saati, 3 deneme ortalaması | Olağan gün | Arabasız gün |
|---|---|---|
| Raylı ve vapur payı | %12 | %18 |
| Sokaktaki araç | 189 | 171 |
| Durağa yürüyen yaya | 21 | 39 |
| Akıcılık puanı | 0,36 | 0,35 |

Deneme şehrinin durağa uzak birkaç evi kaldırılarak (oran %31) ölçüldü. Ölçümün tamamı kampanya süresi içinde.
