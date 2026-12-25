# Ebeveyn özeti planı (Yaşayan şehir H, SORULAR 212)

Durum: A-D önerildiği gibi onaylandı (2026-12-25). 1. adım yapıldı (`docs/gorsel-ebeveyn.png`); 2. adım bekliyor. Taslak: `docs/gorsel-ebeveyn-taslak.png` (oyunun içine geçici çizildi, sayılar örnek).

## Amaç
Büyük, bir dakikada iki şeyi görsün: çocuk bu hafta oyunda ne yaptı ve bununla ilgili onunla ne konuşabilir. Karne değil: puan, sıralama, “geride kaldı” yok.

## Bugünkü durum
- Günlük ve yıl özeti oyun takvimine göre (bir oyun günü bir ay); gerçek haftayı bilen kayıt yok.
- Ekran molası sayacı gerçek saniye sayar ama oyun kapanınca silinir.
- Rozet, ders ve görevler şehir kaydında, tarihsiz duruyor. Bu yüzden **özet yalnızca yayınlandığı günden sonrasını gösterebilir**; geçmiş haftalar doldurulamaz.

## Sayfa
1. **Süre:** kaç gün, toplam ne kadar; yedi günlük çubuk.
2. **🧱 Neleri denedi:** kurduklarının konulara göre sayısı (ulaşım, evler, hizmet, doğa, üretim, para).
3. **💡 Hangi konularla karşılaştı:** biten ders, rozet, oylama, kampanya. “Öğrendi” denmez: oyun bunu ölçemez, yalnızca karşılaştığını bilir.
4. **💬 Sofrada sorabilirsiniz:** o haftanın konularından en çok iki açık uçlu soru. Doğru cevabı olan sınav sorusu değil.

## Kayıt
- Cihazda ayrı bir anahtar (`minik-sehir:hafta`), şehir kaydına girmez. Son 28 gün; dolu dolu 28 gün yaklaşık 4,6 KB.
- Süre, oyun görünürken ve son 3 dakikada dokunulmuşsa sayılır (açık unutulan tablet sayılmasın).
- Hazır deneme şehri sayılmaz. Geri alınan iş sayıdan düşer.

## Çelişki denetimi
- ⚙️ Hakkında'daki “Oyun hiçbir bilgi toplamaz ve göndermez” cümlesi bu özellikle eksik kalır. Aynı adımda düzeltilir: “Hiçbir bilgi göndermez. Şehirler, ayarlar ve haftalık özet yalnızca bu cihazda saklanır.”
- Ekran molası sayacı ayrı kalır; özetin süresi onu etkilemez.
- Sayfa büyükler için, sesli okunmaz: ses paketi büyümez.
- Aynı cihazda oynayan çocuklar ayrılamaz (profil yok). Sayfada açıkça yazılır.
- Dosyaya kaydedilen şehirle başka cihaza taşınmaz.

## Adımlar (her biri ayrı birleştirme)
1. Haftalık kayıt, süre ve “Neleri denedi”, silme düğmesi, Hakkında cümlesi.
2. “Hangi konularla karşılaştı” ve sofra soruları.

## Kararlar
- **A. Ebeveyn sorusu:** sayfa çarpma sorusunun arkasında olsun mu? Öneri: evet, deneme şehri ve mola süresi gibi.
- **B. Süre:** oynama süresi gösterilsin mi? Öneri: evet, yorumsuz. “Çok oynadı” gibi bir yargı yazılmasın.
- **C. Çocuk bilsin mi?** Öneri: evet. Düğmenin altında “Büyükler bu hafta neler kurduğunu görebilir” yazsın; gizli izleme olmasın.
- **D. Ne kadar geriye?** Öneri: bu hafta ve önceki üç hafta; eskisi kendiliğinden silinsin.
