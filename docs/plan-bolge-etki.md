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
