# Planlanan bölgenin etkisi (SORULAR 175, 176)

Soru: plan yalnızca görmek için mi? Bugüne kadar öyleydi (Not 112). Kullanıcı planın bir işe yaramasını istiyor.

## Bugün olan
- 🌾 Köy: **yapıldı** (175). Köy planının içine tarla, çiftlik, bahçe ve ambar kurulur.
- 🏭 Fabrika isteği şehir geneli sayılır. Fabrikanın evlere uzaklığı isteği karşılamayı değiştirmez; uzakta kurulan da sayılır. Oyun bunu oyuncuya söylemiyor.
- Eve yakın fabrika mahalle puanını düşürür, yani fabrikayı uzağa kurmak zaten daha iyi.
- Sanayi planının kazanca ve trafiğe etkisi yok.

## Öneri: 🏭 Organize sanayi
Sanayi diye planlanan, içinde yeterince fabrika olan ve yola bağlı bölge "organize sanayi" olur.
1. **Kazanç:** içindeki fabrikaların geliri biraz artar (yalnızca bütçeli oyunda).
2. **Trafik:** işçiler servisle gelir, bölgeye giden otomobil azalır.
3. **Anlatım:** fabrika isteği gelince "Fabrikaları evlerden uzağa, yola bağlı bir sanayi bölgesine kurabilirsin" denir. Bölgelerim kartında durum görünür.
4. Plan dışındaki fabrikalar bugünkü gibi çalışır, ceza yok. Eski şehirler bozulmaz.

Oranlar önce deneme şehrinde ölçülür, sonra yazılır.

## Sonraya
Merkez, Okul, Eğlence ve Doğa için benzer küçük etkiler. Önce sanayi denenir; hepsi birden dengeyi izlenemez yapar.

## Kararlar (kullanıcı)
- A. Organize sanayi: en az 5 fabrika (öneri) / fabrika sayısına bakılmasın.
- B. Kazanç ve trafik birlikte (öneri) / yalnızca biri.
- C. Önce yalnızca sanayi (öneri) / bütün hazır adlar.

## İlerleme
- 2026-12-23: kullanıcı önerildiği gibi onayladı (A: en az 5, B: ikisi birlikte, C: önce sanayi). Yapıldı. Oranlar `src/data/organize.ts`.
- Ölçüm (deneme şehri, iki gün): plansız araç 185, trafik puanı 0,375, gelir 12.841; Sanayi planıyla araç 171, puan 0,395, gelir 12.955; bütün fabrikalar organize olsa araç 151, puan 0,401, gelir 13.295.
- Ek kural: bölgede fabrika evden çok olmalı.

# 2. bölüm: Merkez, Okul mahallesi, Eğlence, Doğa (2026-12-24 onaylandı; 1. adım Merkez, 2. adım Okul, 3. adım Eğlence yapıldı)

## İlkeler
- Her tür tek bir şey öğretir, tek bir etkisi olur. Para yalnızca Merkez ve Eğlence'de.
- Koşul tutmazsa ceza yok; plansız şehir aynı çalışır.
- Koşul Bölgelerim kartında satır olarak görünür (organize sanayideki gibi), tamamlanınca bir kez kutlanır.
- Aynı türden ikinci bölge para getirmez: bütün şehri Merkez boyamak kazandırmasın.

| Plan | Koşul | Etki | Öğrettiği |
|---|---|---|---|
| 🏙️ Merkez → Çarşı | Yola bağlı en az 6 dükkân ve bir buluşma yeri (semt pazarı, belediye, banka, AVM ya da otel); fabrika yok | Dükkânların iş yeri geliri %25 artar (öneri %10'du, ölçümde az kaldı) (bütçeli oyun) | Yan yana dükkânlar birbirine müşteri getirir |
| 🏫 Okul mahallesi → Yürünen okul | Bir okul ya da lise, ona yürüme mesafesinde en az 8 ev; fabrika yok | Bu okulun çocukları servis yerine yürür: servis aracı azalır, sabah yürüyen çocuk çoğalır | Okul eve yakınsa araba gerekmez |
| 🎡 Eğlence → Eğlence semti | Yola bağlı 3 ayrı tür eğlence yeri | Turizmde fazladan üç çeşit sayılır (+%18; öneri birdi, ölçümde az kaldı); öğleden sonra gezmeye gelen çoğalır | Farklı yerler bir arada daha çok ziyaretçi çeker |
| 🌳 Doğa → Koruluk | En az 25 ağaçlı kare; park dışında bina yok | Temiz hava bir kare daha uzağa ulaşır, şehirliler yürüyüşe gelir | Korunan orman çevresine de iyi gelir |

## Çelişki denetimi
- Çarşı ile organize sanayi: ikisi ayrı bölge türü, aynı bina iki ek almaz.
- Eğlence ile otel (193): otelin ek turisti odasıyla sınırlı, artış üst üste büyümez.
- Eğlence ile çeşit bonusunun tavanı (%48): büyük şehir tavandaysa para artmaz, yalnızca ziyaretçi artar; kart bunu söylemeli.
- Koruluk ile temiz hava (117): yeni bir mutluluk eki değil, var olanın menzili.
- Yürünen okul ile yaz tatili: tatilde okul yolculuğu zaten yok.
- Denge bekçisi (`tests/butce-denge.test.ts`): deneme şehrinde Merkez planı zaten çizili; üst sınıra yakın, sınır gevşetilmez, gerekirse oran küçülür.

## Sıra
Dört ayrı adım: Merkez, Okul, Eğlence, Doğa. Her adım önce ve sonra ölçülür.

## Karar soruları
- A. Etkiler ve koşullar tablodaki gibi (öneri) / değişiklik.
- B. Sırayla dört adım (öneri) / hepsi birden.
