# Kasaba dönemi: ilk ayları yavaşlatmak (SORULAR 294)

**Durum (2026-12-30): A-F önerildiği gibi onaylandı. 1. adım ✅ (geliş sınırı, "aileler yolda", hızlı başlangıç; `docs/gorsel-kasaba.png`). 2. adım ✅ (durak kartları; `docs/gorsel-kasaba-durak.png`).** Taslak: `docs/gorsel-kasaba-taslak.png`.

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

**Dört yıllık ölçü (1. adım bitince):**

| | 12. ay | 24. ay | 36. ay | 48. ay |
|---|---|---|---|---|
| Hızlı başlangıç, tohum 5 / 7 | 588 / 628 | 1.000 / 1.088 | 1.144 / 1.428 | 1.892 / 1.900 |
| Kasabadan başla, tohum 5 / 7 | 544 / 576 | 928 / 968 | 1.188 / 1.376 | 1.540 / 1.560 |

3. yılda iki şehir aynı yerde; 4. yıldaki fark, son sıçramanın gecikmesi. Kasa hiç eksiye düşmedi, destek gerekmedi.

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

## Durak kartları (2. adım)
| Nüfus | Konu | Gösterdiği |
|---|---|---|
| 100 | Para nereden geliyor? | çalışan, iş yeri ve alışveriş vergisi |
| 250 | Para nereye gidiyor? | bina bakımı, küçük kasaba indirimi, yol bakımı |
| 500 | İndirim bitiyor, dengeyi kur | gelir, gider, kalan, indirim |

- Sayılar o anki bütçeden gelir. Her kart şehir başına bir kez çıkar; geri al ve kayıt yeniden çıkarmaz.
- Oyuncu 4 saniyedir dokunmuyorsa ve başka kart, ders, tur, menü, takip ya da yardım bekleyen olay yoksa açılır. İki kart arasında en az 1 dakika var.
- Yalnızca kasabadan başlayan şehirde; hızlı başlangıçta ve eski şehirde yok. Kapatma: `KASABA.durak.acik`.
