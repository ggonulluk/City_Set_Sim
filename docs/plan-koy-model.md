# Cami, çiftlik, tarla ve traktör: daha güzel modeller (SORULAR 308)

Durum: ✅ A-F onaylandı ve yapıldı (2026-12-30). Taslak: `docs/gorsel-koy-taslak.png`, oyundaki hâli: `docs/gorsel-koy-model.png`.

| Model | Bugün | Taslak (üçgen) | Yenilik |
|---|---|---|---|
| Cami | 638 | 3.216 | Pencereli kasnak, köşe kuleleri, üç kubbeli son cemaat yeri, taç kapı, şerefeli minare, şadırvan, avlu |
| Çiftlik | 540 | 4.326 (4 inek dahil) | Kırık çatılı ahır, iki silo, direkli çit, otlayan inekler ve buzağı, balyalar, sebze bahçesi |
| İnek | 60 | 488 | Yuvarlak gövde, benekler, boynuz, burun. Şehirdeki yürüyen inek 1.952, çiftliğe ağır |
| Tarla | 210 | 2.954 | Dalgalı buğday, başaklar, korkuluk, yatık balyalar, çit |
| Traktör | 276 | 1.214 | Jantlı ve dişli tekerlek, çamurluk, direkli kabin, ızgara |

**Ölçülen yük:** örnek şehirde kare başına 890.611 → 925.431 üçgen (%3,9, gölge dahil), çizim çağrısı 481, değişmedi. 10 cami, 10 çiftlik, 20 tarla aynı anda ekrandaysa hesapla +275.000 (yaklaşık %30). Bu yüzden B kararı önemli. Telefonda ölçülmedi.

## Kararlar (öneri)
- **A.** Modeller taslaktaki gibi; başaklar biraz daha yumuşatılır.
- **B.** Uzaktan bakınca bugünkü sade modeller çizilir (`LOD.uzak`), düşük grafikte daha erken.
- **C.** İnekler ilk adımda durur; ikinci adımda çit içinde yavaşça yürür ve otlar.
- **D.** 1900 çiftliği kendi ahırını korur, yalnızca inekleri yenilenir.
- **E.** Zemin hatası da düzeltilir: hizmet yapılarının tabanı ile renkli zemini aynı yükseklikte, bu yüzden zemin uzaktan gri ve çizgili görünüyor (`BASE` kutusu 0,6 → 0,59; en az 34 satır). Ayrı kayıt.
- **F.** Sıra: zemin hatası, cami, çiftlik ve inekler, tarla ve traktör. Her biri ayrı kayıt, tek satırla kapanır.

## Yapılanlar
- Kapatma: `src/render/koyModel.ts` `KOY_MODEL` (cami, ciftlik, tarla, traktor, gezen); false olunca o parça eski hâline döner.
- Uzaklık: `LOD.bina` 18, düşük grafikte `LOD.binaDusuk` 12. Aynı örnek kümesi yalnızca biçim değiştirir, çizim çağrısı artmaz.
- Gezen inekler: `src/render/inekView.ts`; her hayvanın kendi otlağı var, gece dururlar. Bacakları oynamaz.
- Zemin çizgilenmesi: hizmet yapılarının neredeyse hepsinde vardı (yaklaşık 85 model); `tests/zemin-cakisma.test.ts` yenisini yakalar.
- Bulunan eski hatalar: çalışan traktörün gölgesi eski yerinde kalıyordu; otomatik kalite düzeyi değişince ekran bir kare boş kalıyordu.
- Ölçüm (örnek şehir, yüksek grafik, çiftliğin üstünde): yakında 731.200 → 764.900 üçgen (%4,6), çizim 327 → 331; uzakta fark yok. Telefonda ölçülmedi.
