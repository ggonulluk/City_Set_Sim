# Meyve bahçesi ve semt pazarı: daha gerçekçi modeller (SORULAR 316)

Durum: 📝 taslak, karar bekliyor (2026-12-31). Görsel: `docs/gorsel-pazar-taslak.png`. Oyunda henüz değişen bir şey yok.

| Model | Bugün (her uzaklıkta) | Taslak yakın | Uzak (hedef) | Yenilik |
|---|---|---|---|---|
| Meyve bahçesi | 1.172 | 4.044 | en çok 700 | Elma, armut, kiraz sıraları; çapalı toprak; ahşap çit; tahta depo; arı kovanları; merdiven, bahçıvanlar, el arabası; satış tezgâhı |
| Semt pazarı | 1.272 | 4.412 | en çok 700 | Çizgili brandalar, eğik tezgâhta öbek öbek ürün, fiyat etiketi, pazarcılar, pazar arabalı müşteri, karpuzlar |

Ölçüm (örnek şehir, yüksek grafik, kamera pazarın üstünde, yazılımla çizim): kare süresi eski 115,5 ve 112,6 ms, taslak 114,4 ve 116,7 ms; fark ölçüm oynaması içinde. Telefonda ölçülmedi.

## Kararlar (öneri)
- **A.** Modeller taslaktaki gibi.
- **B.** Uzaktan sade model, en çok 700 üçgen. Bugün ikisinin de uzak modeli yok; uzaktan bakınca çizim bugünkünden azalır.
- **C.** Pazar akşam yine toplanır: aynı yerde istiflenmiş kasalar ve sarılmış brandalar (bugünkü davranış, yeni görünüme uydurulur).
- **D.** 1900 bahçesi olduğu gibi kalır (1900 modelleri bekliyor). Pazarın 1900 biçimi bugün de yok, her çağda yenisi görünür.
- **E.** Bahçe mevsimle değişsin: ilkbaharda çiçekli, yaz ve sonbaharda meyveli, kışın çıplak dallı. Yalnızca görüntü, üretim değişmez. Ayrı adım.
- **F.** Sıra: bahçe, pazar, mevsim. Her biri ayrı kayıt, tek satırla kapanır. Sonra okul ve hastanenin taslağı.

Korunacaklar: pazarın saatleri ve geliri, bahçenin üretimi, Yık vurgusu, döndürme, kar örtüsü.
