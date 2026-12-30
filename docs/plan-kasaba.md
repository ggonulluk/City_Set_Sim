# Kasaba dönemi: ilk ayları yavaşlatmak (SORULAR 294)

**Durum (2026-12-30): yalnızca plan, ölçüm ve taslak. Kod yok, onay bekliyor.** Taslak: `docs/gorsel-kasaba-taslak.png` (karttaki sayılar örnek).

## Sorun
Yeni ev çıkmasını yalnızca "istek" sınırlıyor, boş şehirde istek en yüksekte. Çok arsa boyayan oyuncu ilk ayda (6 dakika) 480 kişiye çıkıyor, sonraki 11 ayda yalnızca 130 kişi ekleniyor. Bakım indirimi, sırayla açılan yapılar ve görevler kasaba için kurulu, ama o dönem birkaç dakika sürüyor.

## Öneri: aileler sırayla taşınsın
İlk 40 kişi bugünkü gibi hemen gelir. Sonra her ay en çok **60 + nüfusun %25'i** kadar kişi taşınır. 600 kişide sınır tamamen kalkar. Dükkân ve fabrika sınırlanmaz.

## Ölçüm
Oyunun ayrı bir kopyasında, `tam` planı, tohum 5 / 7, 12 ay. Deneme oyuncusu insandan hızlıdır; süreler alt sınır sayılmalı.

| Aylık sınır | 1. ay nüfus | 250 kişi (ay) | 500 kişi (ay) | 12. ay nüfus | 1. ay net |
|---|---|---|---|---|---|
| Yok (bugün) | 488 / 464 | 0,3 / 0,3 | 1 / 2 | 588 / 628 | 868 / 823 |
| 80 + %35 | 156 / 148 | 1,6 / 1,7 | 5 / 5 | 572 / 588 | 164 / 173 |
| **60 + %25 (öneri)** | 120 / 116 | 2,2 / 2,3 | 6 / 6,1 | 564 / 568 | 62 / 69 |
| 45 + %20 | 100 / 96 | 2,9 / 3 | 8 / 7 | 564 / 560 | 18 / 6 |

- Hiçbirinde kasa eksiye düşmedi, belediye desteği gerekmedi. Kasa en az 422 / 404 (bugün 160 / 237).
- Bir yıl sonraki şehir yaklaşık %7 küçük. Bir yıldan sonrası ölçülmedi.
- Şehir Başkanı türünde ve gerçek oyuncuyla ölçülmedi.

## Kararlar
- **A. Kime?** Öneri: Usta Başkan ve Şehir Başkanı'nda, 9 yaş ve üstüne. Serbest Kur ve 5-8 yaş aynı kalır.
- **B. Hız:** öneri 60 + %25.
- **C. Var olan şehirler:** öneri yalnızca yeni kurulan şehirler; kayıtlı şehrin temposu değişmez.
- **D. Durak kartları:** 100, 250 ve 500 kişide bir kısa kart; her biri tek bir bütçe kalemini anlatır. Öneri: evet, bir kez çıkar.
- **E. Aceleci oyuncu:** yeni şehir kurarken "Hızlı başlangıç" seçeneği. Öneri: evet, seçilmemiş gelir.
- **F. Sıra:** 1) geliş sınırı ve "aileler yolda" bilgisi, 2) durak kartları. Her biri ayrı `main`.

## Çelişki denetimi (kodlarken bakılacak)
- Ev isteği göstergesi yüksekken ev çıkmaz: boş arsa ve "Ne istiyorlar?" kartı "aileler yolda" demeli. Yoksa oyuncu boşuna arsa boyar.
- 100, 250 ve 500 kişi görevleri uzar; arada boşluk kalıp kalmadığı ölçülmeli.
- Ev teşviki sınırın içinde kalırsa boşa para olur: teşvikle gelen aile sınırdan düşmemeli.
- İlk ayda iş, kişiden çok (161 iş, 120 kişi): "işçi yok" uyarısı fazla çıkmamalı.
- Fırtına, güneş paneli ve turizm nüfusa bağlı: hepsi yaklaşık yarım saat geç gelir.
- Kapalıyken eski davranış birebir dönmeli (tek anahtar ve testi).
