# Fırın, balıkçı ve benzinci: daha gerçekçi modeller (SORULAR 316)

Durum: ✅ A-F onaylandı, üçü de kodlandı (2026-12-31). Oyundaki hâli: `docs/gorsel-esnaf.png`. Görsel: `docs/gorsel-esnaf-taslak.png` (solda bugünkü, sağda taslak).

| Model | Bugün (her uzaklıkta) | Taslak yakın | Uzak | Yenilik |
|---|---|---|---|---|
| Fırın | 84 üçgen | 2.034 | 280 | Yanda ateşi görünen tuğla fırın ve baca, odun yığını, ekmek tezgâhı, simit sehpası, çizgili tente, FIRIN tabelası, fırıncı, un çuvalları |
| Balıkçı | 116 üçgen | 1.721 | 333 | Buzlu balık tezgâhı, kızağa çekilmiş tekne, kuruyan ağ, BALIK tabelası, can simidi, balıkçı, kedi, martı |
| Benzinci | 196 üçgen | 3.126 | 536 | İki ada ve dört pompa, ışıklı saçak, camlı market, oto yıkama, fiyat levhası, iki araba, pompacı |

Yakın model sınırı 4.500 (`KOY_BUTCE.yakin`).

## Kararlar (öneri)
- **A.** Modeller taslaktaki gibi.
- **B.** Uzak modeller yeni biçime uydurulur (yakınla aynı boy ve renk); yakınlaşınca biçim sıçramasın.
- **C.** Benzincideki iki araba, oto yıkama ve pompacı süstür: araba gelip yakıt almaz, fırçalar dönmez. Gerçek araçların uğraması trafiği etkiler; istenirse ayrı planlanır.
- **D.** Hiçbir gerçek marka, logo ya da marka rengi düzeni kullanılmaz; fiyat levhasında okunan sayı yok, yalnızca ışıklı kutucuklar.
- **E.** 1900'ün modelleri ve 1950 benzincisi olduğu gibi kalır. Fırının ayrı bir 1900 modeli yok (bugün de her çağda aynı); yenisi de her çağda görünür, taş fırın eski çağa da uyar.
- **F.** Sıra: fırın, balıkçı, benzinci. Her biri ayrı kayıt, tek satırla kapanır (`ESNAF_MODEL`). Sonra kare süresi ölçülür.

Korunacaklar: kapsama alanı, ekmek ve balık zinciri, ekmek arabalarının çıkışı, balıkçının kıyıya dönük yönü (su tarafı arka), Yık vurgusu, döndürme, kar örtüsü.

Ölçüm (yazılımla çizen deneme tarayıcısı, örnek şehir, kare süresi ms, ikişer kez): eski 221 / 200, yeni 212 / 201. Çizim çağrısı aynı (313), üçgen yaklaşık %1 fazla. Gerçek telefonda denenmedi.

Bilinen: fırının ağzındaki ateş gece pencereler gibi yanar, titremez. Balıkçının karakteri, kedisi ve benzincinin pompacısı kıpırdamaz.
