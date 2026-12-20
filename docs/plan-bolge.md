# Bölge planı (Not 112)

Taslak görsel: `docs/gorsel-bolge-plani.png`.

## Bugün
- **Bölge boyama (ev, dükkân, fabrika)** var. Ama bu yalnızca hangi binanın çıkacağını belirler; çocuğun "burası okul mahallem olacak" diye plan yapacağı bir yer yok.
- **Mahalle puanı (Not 104)** şehri 8×8 karelik sabit parçalara böler (`sim/mahalle.ts`). Çocuğun mahalle anlayışıyla örtüşmeyebilir: bir mahalle iki parçaya bölünebilir.
- Hazır parçalar: köy alanı vurgusu (`cityView.setKoyView`, yarı saydam kare katmanı), yer etiketi (`hud.yerEtiketi`), kameranın yere gitmesi (`rig.odakla`). Görünüm için yeni bir teknik gerekmiyor.

## Öneri
1. **✏️ Planla aracı** (Düzenle grubunda):
   - Sürükleyerek dikdörtgen boya (bölge boyamasıyla aynı hareket); 🧽 silgi.
   - İlk boyamada küçük kart: ad seç ve renk seç.
   - Hazır adlar: 🏙️ Merkez, 🏫 Okul mahallesi, 🏭 Sanayi, 🎡 Eğlence, 🌾 Köy, 🌳 Doğa. "⌨️ Kendi adım" ile serbest ad (şehir adı gibi uzunluk sınırı).
   - Renkler: 8 sabit renk.
   - Seçili bölge varken boyamak o bölgeyi büyütür.
2. **Veri:**
   - `world.plan`: kare başına bölge numarası (0 = yok). Bir kare tek bölgede.
   - `world.planlar`: ad, renk, ikon, hazır ad mı.
   - Kayda girer. Eski kayıtlarda boş.
3. **Görünüm:**
   - Yarı saydam renk, kesik kenar çizgisi, ortada ad etiketi.
   - Yalnızca Planla aracında ya da "Bölgelerim" açıkken görünür; normal oyunda şehri kapatmaz.
4. **🗺️ Bölgelerim kartı** (sağ şeritte):
   - Her satır: renk, ad, mahalle yıldızı, 📍.
   - Dokununca kamera oraya gider, alan parlar.
   - ✏️ adı değiştir, 🗑️ sil (binalara dokunmaz). 👁️ Hepsini göster.
   - Satırı açınca kısa bilgi: nüfus, iş, eksik hizmet simgeleri (Not 95 erişim bilgisinden).
5. **Mahalle puanı bağlantısı:**
   - Evi yeterli bir plan bölgesi varsa mahalle puanı o bölgeye göre hesaplanır. Planlanmamış evler eskisi gibi 8×8 parçalarda kalır.
   - "Örnek mahalle" rozeti aynı kuralla çalışır, yani kendi çizdiği mahalleyi üç yıldıza çıkarmak çocuğa hedef olur.
6. **Uyum ipucu (zorlamasız):**
   - Hazır adlı bölgelerde oyun bölgenin ne için olduğunu bilir.
   - Örnek: "Sanayi" bölgesine ev boyanırsa bir kez yumuşak bir cümle: "Burayı sanayi diye planlamıştın. Evler fabrikaya yakın olunca gürültü olur."
   - Oyunun kuralı değişmez, hiçbir şey engellenmez.
7. **Seslendirme:**
   - Hazır adlar ve bütün cümleler sabit olur, kaydedilir.
   - Çocuğun yazdığı serbest ad okunmaz (kaydı olamaz); kartta görünür, okunan hâl "Senin bölgen" olur.

## Performans
- Kare başına 1 bayt; 128'lik haritada 16 KB. Kayıt dosyasında sıkışık yazılır.
- Katman yalnızca açıkken çizilir, bölge değişince yeniden kurulur.
- Bölge bilgileri yalnızca kart açıkken hesaplanır.

## Kararlar (kullanıcı)
- A. En çok kaç bölge: **8** (öneri; 8 renk) / daha çok.
- B. Mahalle puanı plan bölgelerine geçsin mi: **evet, plan varsa plana göre** (öneri) / hep 8×8 kalsın.
- C. Uyum ipucu: **evet, bölge başına bir kez** (öneri) / hiç.
- D. Araç yeri: **Düzenle grubunda ✏️ Planla** (öneri) / Bölgeler grubunda.
- E. Sıra, her adım ayrı main'e:
  1. veri, Planla aracı, görünüm, kayıt;
  2. Bölgelerim kartı ve bölge bilgileri;
  3. mahalle puanı bağlantısı ve uyum ipucu.
