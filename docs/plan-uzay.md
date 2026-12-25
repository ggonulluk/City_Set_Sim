# Teknoloji merkezi ve uydu planı (SORULAR 207)

Durum: A-E önerildiği gibi onaylandı (2026-12-25). 1. adım yapıldı (`docs/gorsel-teknoloji-merkezi.png`); 2. adım yapıldı (`docs/gorsel-firlatma.png`); 3. adım bekliyor. Taslak: `docs/gorsel-uzay-taslak.png` (oyunun içine geçici konmuş nesneler; son hâl değil).

## Amaç
Büyüyen şehre uzun soluklu bir hedef: çocuk bir şeyi planlar, bekler, dener ve sonunda gökyüzüne gönderir. Bugün en son açılan yapı 1.200 nüfustaki stadyum; ondan sonra yeni hedef az.

## Akış
1. **🔬 Teknoloji merkezi** (3×3). Üniversite ve yeterli nüfus ister. Şehirde bir tane olur.
2. **🛰️ Uydu yapımı.** Üç aşama: tasarım, montaj, deneme. Her aşama bir oyun ayı (normal hızda 6 dakika) ve bütçeli oyunda para. Çocuk uydunun rengini seçer.
3. **🚀 Fırlatma rampası** (3×3). Uydu hazır olunca roket rampaya gelir. Çocuk düğmeye basar, geri sayım olur, roket kalkar.
4. **Uydu gökte.** Geceleri şehrin üstünden geçer ve şehre faydası olur (karar A).

## Ölçümler
- **Hava tahmini doğru çıkar.** Oyunda hava tohumdan hesaplanır, gelecekteki hava şimdiden bellidir. Tahmin için yeni bir hava sistemi gerekmez.
- **Kurak yaz da önceden bellidir** (yazların yarısı). Bugün oyuncu kuraklığı başladığında öğreniyor; uydu haziranda haber verirse su biriktirmeye zaman kalır. Faydanın oyundaki gerçek karşılığı bu.
- **Fırlatma havası.** “Yalnızca açık havada, gündüz” dersek bekleme ortalama 1-3 dakika, ama en kötü durumda 24 dakika (60 harita, 6 yıl). Bu çok uzun. Öneri: yalnızca gece, yağmur ve kar bekletsin; bulut bekletmesin.
- **Para.** 1.000 kişilik şehir ayda +1.000 ile +2.000 arası biriktiriyor (`tests/butce-denge.test.ts`).

| Kalem | Fiyat | Aylık bakım |
|---|---|---|
| Teknoloji merkezi | 6.000 | 300 |
| Uydunun üç aşaması | 3 × 2.000 | – |
| Fırlatma rampası | 4.000 | 100 |
| Toplam | 16.000 | 400 |

Orta şehirde kabaca 10-20 aylık birikim (1-2 saat oyun), büyük şehirde birkaç ay. Fiyatlar 1. adımda denge testiyle yeniden ölçülecek.

## Adımlar (her biri ayrı birleştirme)
1. Teknoloji merkezi, uydu aşamaları ve kartı.
2. Fırlatma rampası, geri sayım, kalkış, kutlama.
3. Uydunun faydası: hava tahmini, kurak yaz uyarısı, uydudan fotoğraf, rozet, gece gökte geçen uydu.

## Çelişki denetimi
- **Çağ:** 1900 ve 1950’de çıkmaz. Çağ ilerlemesiyle günümüze gelen şehirde açılır.
- **Gelecek çağı (40):** o çağ planlanırsa uzay üssü oraya kalır; bu paket yalnızca bir uydu gönderir.
- **Geri al:** ilerleme ve seçilen renk geri alınmaz (takımların emeği gibi). Ödenen aşama parası da geri dönmez.
- **Yıkma ve taşıma:** merkez yıkılırsa yapım durur, silinmez; yeniden kurulunca kaldığı yerden sürer. Geri sayım sırasında rampa yıkılamaz ve taşınamaz.
- **Para bitmesi:** aşama kendiliğinden başlamaz, çocuk başlatır. Kasa yetmiyorsa düğme nedenini söyler. Başlayan aşama yarıda kesilmez.
- **Elektrik kesintisi, arıza:** yapımı yalnızca bekletir, geri götürmez.
- **Ses ve evler:** kalkış yüksek sesli. Rampa yakınındaki evleri havalimanı gibi rahatsız eder, bu yüzden şehrin kenarına önerilir. Ses kısa ve ses ayarına bağlı olur.
- **Kamera:** kalkışta kamera rampaya yalnızca çocuk düğmeye bastığı için gider. Araç takibi ve başka kart kapanır.
- **Uçak, leylek, havai fişek:** kalkış bunlarla çakışabilir; roket ayrı çizilir, sorun beklenmez, 2. adımda bakılacak.
- **“Yarın” sözü:** oyunda bir gün bir aya denk. Tahmin “yarın” değil, “sabah, öğlen, akşam” ve “gelecek ay” diye verilir. Taslaktaki “Yarın sabah” yazısı değişecek.
- **Hava kapalı ayarı:** oyuncu hava olaylarını kapattıysa tahmin kartı bunu söyler ve fırlatma hava beklemez.
- **Haber kalabalığı:** en çok dört haber (merkez, uydu hazır, kalkış, kurak yaz); başka haber varken bekler.
- **Menü ve telefon:** 🔬 Bilim adında yeni bir Hizmetler sekmesi. Kartlar var olan bina kartının içinde; yeni üst düğme yok.
- **Kayıt:** yeni alan gerekir (aşama, renk, uydu gökte mi). Eski kayıtlar etkilenmez.
- **Performans:** roket ve duman yalnızca kalkışta sahnede; en çok 2 çizim çağrısı ve 20 bin üçgen.
- **Ses paketi:** yeni cümleler paket 06’ya girer.

## Kararlar
- **A. Uydunun faydası ne olsun?** Öneri: hava tahmini, kurak yaz uyarısı ve albüme uydudan şehir fotoğrafı. Para kazandırmasın; ödül para olursa uydu bir fabrikaya döner.
- **B. Şartlar ne olsun?** Öneri: 1.000 nüfus, bir üniversite, yeterli elektrik.
- **C. Bekleme küçük yaşta farklı olsun mu?** Öneri: 5-8 yaşta her aşama yarım ay (3 dakika), 9 yaş ve üstünde bir ay. Serbest türde para yok, süre aynı.
- **D. Fırlatma başarısız olabilsin mi?** Öneri: hayır. Deneme aşamasında küçük bir eksik bulunur ve düzeltilir; “önce dene, sonra gönder” fikri ceza olmadan anlatılır.
- **E. Birden çok uydu?** Öneri: şimdilik tek uydu. Beğenilirse ikinci görev (ör. Ay aracı) sonra konuşulur.

**Durum (2026-12-25):** 3. adım (uydunun faydaları) yapıldı, plan bitti. `docs/gorsel-uydu-fayda.png`
