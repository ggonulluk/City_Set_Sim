# Köprü türleri planı (Not 125 + Not 123)

Taslak görsel: `docs/gorsel-kopru-turleri.png`.

## Bugün
- Köprü türü seçilmiyor. Görüntü açıklık uzunluğundan kendiliğinden geliyor (`render/kopru.ts`): 4 kare ve üstü asma, 2-3 kare fenerli, kısa açıklık düz.
- Kural her köprüde aynı: yol suda köprü olur.
- Gemiler her köprünün altından geçiyor; köprü gemi yolunu kesmiyor.
- Asma köprüde yol lambası direkleri de çıkıyor (Not 123'te istenmeyen).

## Öneri
1. **Seçici:** Yol aracında hazır parçalar gibi bir alt sıra.
   - Seçenekler: Kendiliğinden (varsayılan, bugünkü kural) ve altı tür.
   - Seçilen tür suya çizilen köprüye yazılır.
   - Var olan köprünün üstüne çizmek türünü değiştirir.
2. **Kayıt:** `world.kopruTur` kare başına tür. Eski kayıtlarda 0 = kendiliğinden, yani görünüm değişmez.
3. **Türler:**

| Tür | Açıklık | Çağ | Fiyat çarpanı | Not |
|---|---|---|---|---|
| Düz beton | her uzunluk | 1950, günümüz | ×1 | en ucuz |
| Kemerli taş | en çok 3 kare | her çağ | ×1,3 | 1900'ün köprüsü |
| Fenerli | her uzunluk | her çağ | ×1,2 | Galata gibi, fener sırası |
| Açılır kapanır | en az 2 kare | her çağ | ×2 | gemi geçerken ortası kalkar |
| Asma | en az 4 kare | 1950, günümüz | ×3 | askılarda renkli ışıklar, direk yok (Not 123) |
| Kafes çelik | en çok 6 kare | her çağ | ×1,5 | tren köprüsü olarak da |

4. **Uymayan seçim:** Neden balonu çıkar, örneğin "Asma köprü için açıklık çok kısa". Cümle sabit ve sayısız, okunur.
5. **Açılır kapanır köprü:**
   - Gemi ya da vapur köprüye yaklaşınca ortadaki iki kanat kalkar. Araçlar kenarda bekler; bu, hemzemin geçitteki bekleme kuralının aynısı.
   - Gemi geçince köprü kapanır.
   - İlk açılışta haber: "Köprü açılıyor, gemi geçsin diye."
6. **Asma köprü ışıkları (Not 123):**
   - Askılarda minik ışıklar akşam ve gece yanar; sarı, kırmızı ve mavi arasında yavaşça değişir.
   - Renk değişimi tohumlu, rastgele işlev kullanılmaz.
   - Düşük grafikte ışık sabit sarıdır.
   - Asma köprü karelerinde yol lambası direği çıkmaz; kayıttaki lamba silinmez, yalnızca çizilmez.
7. **Kafes çelik köprüde tren:** Ray köprüsü bugün nasılsa öyle kalır. Kafes görüntüsü ray köprüsüne de uygulanabilir (isteğe bağlı, sonra).

## Kararlar (kullanıcı)
- A. Tür sayısı: **6 tür + Kendiliğinden** (öneri) / daha az tür.
- B. Gemi kuralı:
  - **Öneri:** Gemiler bugünkü gibi her köprünün altından geçer. Açılır köprü yalnızca gemi geçerken açılır, araçlar bekler. Çocuk için basit, var olan şehirler bozulmaz.
  - Diğer seçenek: Alçak köprüler (düz, kemerli, fenerli, kafes) gemi yolunu keser; limana gemi gelsin diye asma ya da açılır köprü gerekir. Daha öğretici ama limanı istemeden kapatma riski var.
- C. Açıklık sınırları ve fiyat çarpanları yukarıdaki gibi (öneri).
- D. Sıra:
  1. veri, seçici ve kayıt;
  2. altı türün görüntüsü;
  3. açılır köprü (açılma, bekleme, gemi);
  4. asma ışıkları (Not 123).

  Her adım ayrı main'e.

## Seslendirme
Yeni ad, ipucu ve neden cümleleri açık pakette birikir.
