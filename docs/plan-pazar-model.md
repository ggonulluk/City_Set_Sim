# Meyve bahçesi ve semt pazarı: daha gerçekçi modeller (SORULAR 316)

Durum: ✅ A-F onaylandı ve yapıldı (2026-12-31). Taslak: `docs/gorsel-pazar-taslak.png`, oyundaki hâli: `docs/gorsel-pazar-model.png`.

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

## Yapılanlar
- Modeller `src/render/pazarModel.ts`; kapatma `PAZAR_MODEL` (bahce, pazar) ve `BAHCE_MEVSIM.acik` (src/data/mevsim.ts).
- Uzak modeller: bahçe 616, pazar 684 üçgen (önce her uzaklıkta 1.172 ve 1.272). Sınır `LOD.bina`. Pazarın akşam hâli 898 üçgen, tek model.
- Bahçe: Mart-Mayıs çiçekli, Haziran-Kasım meyveli ve hasatta, Aralık-Şubat çıplak dallı; kışın çalışan yok, tezgâh ve kasalar boş.
- Bilinen: üretim yıl boyu aynıdır (kışın da meyve gelir, depodan sayılır); 1900 bahçesi eski hâlinde ve mevsimsizdir.
