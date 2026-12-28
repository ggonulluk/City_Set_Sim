# İstanbul nesneleri (SORULAR 232 + 245)

Taslak: `docs/gorsel-vapur-taslak.png`, model kodu `src/render/klasikVapur.ts`. Kararlar 2026-12-27’de önerildiği gibi onaylandı.

## Kategoriler (öneri)
Ayıran soru: çocuk bunu kendisi mi kuruyor, yoksa şehir mi getiriyor?

| Kategori | Nerede | Örnek nesneler |
|---|---|---|
| 1. Kendiliğinden gelenler | Menüde yok; var olan aracın İstanbul görünümü | klasik vapur, kırmızı nostaljik tramvay, dolmuş, martılar |
| 2. Sokak nesneleri | Peyzaj > Süs içinde yeni “🌉 İstanbul” sekmesi, yalnızca İstanbul haritasında | simit tezgâhı, kestaneci, kedi evi, çay bahçesi, balık ekmek teknesi (kıyıya) |
| 3. Büyük yapılar | Hizmetler > 🌉 İstanbul (bugün var) | Ayasofya, Galata Kulesi, Haydarpaşa ve ötekiler |

Bir nesne hem 1 hem 2 olmaz: aynı şey iki menüde aranmasın.

## İlk örnek: klasik vapur
- Siyah borda, kırmızı su kesimi, beyaz salon, ahşap güverte ve banklar, küpeşte, can simitleri, filikalar, kaptan köşkü, sarı baca, ay yıldızlı bayrak.
- Şirket adı ve arması konmaz; oyundaki adı “Vapur” kalır.
- Üçgen: şimdiki 1.072, A 2.264, B 2.474. Hat başına en çok 3 vapur var.

## Kararlar (onaylı)
- A. Model: tek başlı klasik. İskeleden ayrılırken yavaşça döner; dönüş yalnızca görüntü, tarife ve yolcu değişmez.
- B. Yalnızca İstanbul haritasında, 1950 ve günümüzde; öteki haritalarda şimdiki sade vapur, 1900’de yandan çarklı kalır.
- C. Gece salon pencereleri yanar (bugün vapurun camları gece karanlık).
- D. Yukarıdaki üç kategori.

## Sıra (her biri ayrı commit ve ayrı birleştirme)
1. ✅ Klasik vapur (tek satırla kapanır, kapalıyken şimdiki vapur döner). 2. ✅ “İstanbul” süs sekmesi ve ilk nesne: simit tezgâhı. 3. Beğenilirse sıradaki nesneler: ✅ kedi evi, ✅ kestaneci. Kalan: çay bahçesi, balık ekmek teknesi.

## Denetlenecek
Dönerken iskeleye ve kıyıya çarpma, inip binen yolcunun yeri, takip kamerası, düşük grafik ayarı, üçgen bütçesi testi.

## Değişen karar (2026-12-28, SORULAR 268)
Simit tezgâhı, kestaneci, kedi evi ve çay bahçesi bütün haritalarda, genel “Sokak” grubunda (ilk üçü ✅ 2026-12-28; çay bahçesi sırada). İstanbul grubu yalnızca oraya özgü nesneler için.
