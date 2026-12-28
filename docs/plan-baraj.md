# Baraj gölü: duvar, arkasında gerçek göl (SORULAR 269)

**Durum (2026-12-28): plan onaylandı (“Bu tasarımla başla”, A-F önerildiği gibi). 1. adım (göl ve duvar) ve 2. adım (canlı su) yapıldı; plan bitti.** Taslak: `docs/gorsel-baraj-taslak.png` (oyunun içinde deneme çizimi; Nehir vadisi, harita 42). Bugünkü hâl: `docs/gorsel-baraj-bugun.png`.

## Sorun
Barajın suyu modelin içinde küçük bir kutu. Yanındaki nehirden yüksekte, yan duvarlı ve çevresinden kopuk. Doluluk (`world.baraj`) yalnızca kartta görünüyor; şehirde bir şey değişmiyor.

## Öneri
- Baraj duvarı suya bakar, **arkasındaki araziye göl yatağı açılır** (26 kare).
- Göl **doluluğu gösterir**: yağmurda kıyıya kadar dolar, kurak yazda çekilir ve kumlu dibi görünür.
- Savaktan çıkan su küçük bir dereyle nehre ya da göle ulaşır.
- Kurarken göl yatağı (mavi) ve duvarın yeri (yeşil) önceden görünür.

## Ölçülenler
Boş haritalarda sayıldı (her tür 3 tohum, İstanbul 1; suya bakan ve üç kareye yer olan kıyılar).

| Yöntem | Sonuç |
|---|---|
| Yalnızca doğal vadiyi kapatmak (duvar en çok 7 kare, su 0,6 birim yüksek) | Harita başına çoğu zaman 1-6 ayrı bölge; Geniş ova’da 10 haritanın 3’ünde hiç yok. Su 1 birim yükselince ova’da 10 haritanın 9’unda yok |
| Alçak yerleri setle çevirmek (en çok 0,6 birim) | Kıyıların %0-7’si; göl set halkasıyla çevrili, doğal durmuyor |
| **Yatağı oymak + en çok 0,25 birim toprak set** | Vadi %55-73, ova %62-72, dağ %42-68, ada %43-51, İstanbul %38 |

Seçilen üçüncü yöntem. Hazır deneme şehri dolu olduğu için orada 359 kıyı yerinden yalnızca 9’u uyuyor: **kalabalık şehirde baraja yer bulmak zorlaşır.**

## Kararlar
- **A. Gölü kim çizer?** Oyun, dokunulan yere göre kendisi yerleştirir; çocuk yalnızca yer seçer. (Öneri) Öbür seçenek göl alanını elle çizmek: 5-8 yaş için zor.
- **B. Eski barajlar** olduğu gibi kalır; yıkıp yeniden kurunca yeni göl gelir. (Öneri) Kendiliğinden çevirmek oyuncunun evini ya da yolunu su altında bırakabilir.
- **C. Göl alanında ev ya da yol varsa** baraj oraya kurulmaz, nedeni söylenir. (Öneri) Ağaçlar kesilir.
- **D. Yer yoksa** daha küçük göl denenir (en az 12 kare), o da olmazsa “Burada göle yer yok” denir. (Öneri) Küçük gölün ne kadar yer açtığı henüz ölçülmedi; ilk adımda ölçülecek.
- **E. Yıkınca** arazi eski hâline döner, kesilen ağaçlar dönmez. (Öneri)
- **F. Denge değişmez:** fiyat, bakım ve su üretimi aynı; yalnızca görüntü ve yer kuralı değişir. (Öneri)

## Dikkat edilecek çelişkiler
- Oyunda bütün sular tek yükseklikte. Baraj gölü daha yüksekte olduğu için kendi su yüzeyi olmalı; vapur, gemi, plaj ve balıkçı onu deniz saymaz.
- Göl karelerine bina, yol, süs konmaz; arazi fırçası gölü bozamaz; tünel altından geçemez (metro geçer: yer altındadır, 2. adımda düzeltildi).
- Göl ve kazılan arazi kayda girer; geri al ikisini birlikte alır.
- Kıyı yolunu su basması (262) kuralının baraj gölünü sayıp saymayacağına ayrıca bakılır; öneri: saymaz.
- ✋ Taşı ve ↻ döndür: yön suya göre seçildiği için döndürme kapalı; taşımak yeni göl kazmak demek, ilk sürümde kapalı.
- Boru görünümündeki damla, su dersi, 🔍 bul ve kar görüntüsü yeni duvarla denenir.

## Adımlar (her biri ayrı main’e, tek satırla kapanır; kapalıyken bugünkü baraj)
1. **Göl ve duvar:** yer bulma, önizleme, kazı, kayıt, geri al, yıkma; göl sabit dolulukta.
2. **Canlı su:** doluluğa göre yükselip çekilme, savak ve dere, yağmurda ve kurakta haber metni.

## 1. adım: yapılan
- Ayarlar `src/data/baraj.ts` (`GOL`, `acik: false` eski barajı kurar; var olan göller kalır). Yer bulma ve kazı `src/sim/baraj.ts`, görüntü `src/render/barajView.ts`.
- Göl kareleri barajın kendi alanı sayılır (`World.buildingAt`): üstüne ev, yol, süs, ray konmaz; arazi fırçası bozamaz; göle dokununca barajın kartı açılır.
- **Karar D ölçüldü:** önce 24, sonra 18, sonra 12 karelik göl denenir; ayrıca parmağın 2 kare çevresine bakılır. Ölçümde uygun yer: vadi %68-72, ova %80-82, ada %62-63, dağ %57-65, İstanbul %47. Küçük göllerin katkısı az (yerlerin %5-23'ü).
- Göl kıyı sayılmaz (liman ve balıkçı gölü deniz sanmaz); yıkınca arazi ve dereler geri gelir, sonradan yapılan yolun zemini oynamaz.
- Hazır deneme şehrinin barajı da göllü kuruldu (yola bağlı).

## 2. adım: yapılan
- Ayarlar `GOL.canli` (`acik: false`: göl hep dolu görünür, eski haber kalır). Göl `world.baraj` doluluğuna göre en çok 0,44 birim alçalır (`golCekilme`), savak ve dere 5 basamakta incelir (`golAkis`). Su üretimi ve doluluk hesabı değişmedi.
- Ölçüm (vadi, 4 tohum, 4'er yıl): doluluk %5 ile %95 arasında oynuyor; “çekildi” ve “doldu” haberleri yılda yaklaşık birer kez.
- Haberler barajı gösterir (📍). “Çekildi” haberi eski baraj haberinin yerine geçer, ek haber değildir; “doldu” haberi göl önce %60'ın altına inmeden yinelenmez.
- Yer altındaki metro artık baraj kurmaya engel değil.
- Görsel: `docs/gorsel-baraj-canli.png`.
