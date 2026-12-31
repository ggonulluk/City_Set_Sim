# Fırın, balıkçı ve benzinci: daha gerçekçi modeller (SORULAR 316)

Durum: 📝 taslak, karar bekliyor (2026-12-31). Görsel: `docs/gorsel-esnaf-taslak.png` (solda bugünkü, sağda taslak). Oyunun kodu değişmedi.

| Model | Bugün (her uzaklıkta) | Taslak yakın | Uzak (hedef) | Yenilik |
|---|---|---|---|---|
| Fırın | 84 üçgen | 2.034 | en çok 500 | Yanda ateşi görünen tuğla fırın ve baca, odun yığını, ekmek tezgâhı, simit sehpası, çizgili tente, FIRIN tabelası, fırıncı, un çuvalları |
| Balıkçı | 116 üçgen | 1.721 | en çok 500 | Buzlu balık tezgâhı, kızağa çekilmiş tekne, kuruyan ağ, BALIK tabelası, can simidi, balıkçı, kedi, martı |
| Benzinci | 196 üçgen | 3.126 | en çok 700 | İki ada ve dört pompa, ışıklı saçak, camlı market, oto yıkama, fiyat levhası, iki araba, pompacı |

Yakın model sınırı 4.500 (`KOY_BUTCE.yakin`).

## Kararlar (öneri)
- **A.** Modeller taslaktaki gibi.
- **B.** Uzak modeller yeni biçime uydurulur (yakınla aynı boy ve renk); yakınlaşınca biçim sıçramasın.
- **C.** Benzincideki iki araba, oto yıkama ve pompacı süstür: araba gelip yakıt almaz, fırçalar dönmez. Gerçek araçların uğraması trafiği etkiler; istenirse ayrı planlanır.
- **D.** Hiçbir gerçek marka, logo ya da marka rengi düzeni kullanılmaz; fiyat levhasında okunan sayı yok, yalnızca ışıklı kutucuklar.
- **E.** 1900'ün modelleri ve 1950 benzincisi olduğu gibi kalır. Fırının ayrı bir 1900 modeli yok (bugün de her çağda aynı); yenisi de her çağda görünür, taş fırın eski çağa da uyar.
- **F.** Sıra: fırın, balıkçı, benzinci. Her biri ayrı kayıt, tek satırla kapanır (`ESNAF_MODEL`). Sonra kare süresi ölçülür.

Korunacaklar: kapsama alanı, ekmek ve balık zinciri, ekmek arabalarının çıkışı, balıkçının kıyıya dönük yönü (su tarafı arka), Yık vurgusu, döndürme, kar örtüsü.

Bilinen: taslak fotoğrafları aynı boş arsada çekildi; balıkçı oyunda yalnızca kıyıya kurulur, kıyıdaki görünüşüne uygulamada bakılacak. Gece görünüşüne ve telefona henüz bakılmadı.
