# Görev Modu: yatırımlar (SORULAR 229)

Durum: **plan, onay bekliyor.** Kod yok. Görsel: `gorsel-yatirim-taslak.png` (şehir oyunun kendi çizimi, kartlar ve noktalar taslak; “21 sn” örnek, öteki sayılar ölçüm).
Betikler scratchpad’de: `yt.cjs`, `olcum-yatirim.test.ts.txt`.

## Amaç
Çocuk vardiyada geç kalan ekibi görür, nedenini bulur ve şehri değiştirir. Sonra aynı şehrin hızlandığını sayıyla görür. Öğrenilen şey: **yapının nerede durduğu, sayısı kadar önemlidir.**

## Akış
1. Karneden sonra kart açılır: “Şehre bir yatırım seç”. En uzun yolu hangi ekibin gittiği yazar.
2. Çocuk türü seçer, sonra haritada yeri dener. Her denemede noktalar renk değiştirir: yeşil 10 saniyede varılan bina, turuncu daha geç varılan.
3. Kartta önce ve sonra yan yana durur. “Başka yer” ile yeniden dener, “Kur” ile kurar.
4. Sonraki vardiyada kazanılan süre çağrı kartında ve karnede görünür: “Yeni istasyon 8 sn kazandırdı”.
5. İsteyen “Yatırımsız devam” der; ceza yoktur.

## Ölçüm (hazır şehir, 373 bina, siren hızıyla ortalama yol)

**İkinci istasyon** (çağrı çıkabilen evler; ekip başına denenen yerlerin en iyisi, ortası, en kötüsü):

| Ekip | Bugün | En iyi yer | Orta | En kötü |
|---|---|---|---|---|
| İtfaiye | 16,8 sn | 7,3 | 10,2 | 16,3 |
| Hastane | 11,9 | 7,7 | 8,9 | 11,6 |
| Polis | 11,7 | 7,6 | 9,5 | 11,5 |
| Belediye | 14,9 | 7,0 | 10,6 | 14,7 |
| Barınak | 11,4 | 6,9 | 8,9 | 11,3 |

Taslaktaki üç yer (bütün binalar, itfaiye; 10 saniyede varılan bina 74, ortalama 14,9 sn):

| Yer | 10 saniyede varılan bina | Ortalama |
|---|---|---|
| A, eski istasyonun yanı | 77 | 14,4 sn |
| B, ırmağın öbür yakasının ortası | 317 | 6,6 sn |
| C, batı ucu | 108 | 12,0 sn |

**Yollar** (tek ekibin ortalamasındaki azalma):
- Bir sokağı caddeye çevirmek: 0,1-2,2 sn. Çoğunlukla tek ekibe yarar.
- Irmağa köprü, o hattın tamamı cadde olarak: en iyisi itfaiyeye 3,3, polise 1,3, hastaneye 0,7 sn. Birkaç ekibe birden yarar. Köprünün ve genişletmenin payı ayrı ölçülmedi.
- Bütün sokakları genişletmek bile itfaiyede yalnızca 2,6 sn kazandırır.

Yani istasyon güçlü, köprü orta, geniş yol zayıf. Kart bunu gizlemez; çocuk farkı kurmadan önce görür.

## Kural: hedef süre değişmez
Çağrının yeri ve hedef süresi bugün en yakın istasyona göre seçiliyor. İyi bir ikinci istasyondan sonra evlerin yalnızca %35-59’u bu kurala uyuyor: çağrılar uzağa kayar, hedef de kısalır, yatırım işe yaramamış görünür.
**Çözüm:** yer ve hedef hep **ilk** istasyonlara ve ilk yollara göre seçilir. Kazanılan süre çocuğundur. Yolda bekleyen ekipte (🅿️ Hazırlık) aynı yöntem zaten çalışıyor.

## Adımlar (her biri ayrı commit ve ayrı main)
1. **İkinci istasyon.** Seçim kartı, noktalı harita, önce/sonra, kurma, “kazandırdı” satırı. Kapatma: `YATIRIM.acik`.
2. **Yeni köprü.** Haritada işaretli birkaç yerden biri.
3. **Geniş yol.** Haritada işaretli bir sokak.
4. **Cihazda kalma ve rozet.** (C kararı)

Eski plandaki “ikinci araç” çıkıyor: her merkezde tek araç kuralı uygulanmadı, çağrılara zaten 1-3 ekip gidiyor.

## Bulunan trafik hatası
Hazır şehirde bir ev (22, 33) hiçbir merkezden ulaşılamıyor. Irmak kıyısında kalan tek yol karesi (23, 33) öteki yollara bağlı değil. Bugün o evden çağrı çıkmıyor, yani çocuğu etkilemiyor. 1. adımda düzeltilmeli, çünkü noktalı haritada hep turuncu kalır.

## Çelişki denetimi
- **Kurma menüleri** modda kapalı kalır; yatırım yalnızca kendi kartından kurulur.
- **Kurma anı:** yalnızca vardiyalar arasında. Yolda araç varken yol değişmez.
- **Kayıt:** çocuğun kendi şehrine dokunmaz; mod oto kaydına yazmaz.
- **Rekor:** yatırımlı şehirde karne daha kolay iyi olur. En iyi vardiya yatırımlı ve yatırımsız ayrı tutulmalı.
- **Kontrol odası:** noktalar açıkken canlı pencere kapanır, harita bütün şehre açılır.
- **Telefon:** dik ekranda şehrin doğu ucu taslakta taşıyor; kurarken kamera kartın üstünde kalan alana sığdırılacak.
- **Renk körlüğü:** yalnızca yeşil/turuncu yetmez; iki nokta biçimce de ayrılacak.
- **Ses:** okunan cümlelerde sayı olmaz; sayılar yalnızca ekranda.
- **Ekipler ben yöneteyim (kendi şehri):** etkilenmez.

## Kararlar
- **A. Üç seçenek hangileri?** Öneri: ikinci istasyon, yeni köprü, geniş yol.
- **B. Yer nasıl seçilsin?** Öneri: 5-8 yaşta üç işaretli yer (A, B, C); 9 yaş ve üstünde istasyon için uygun her yer.
- **C. Yatırım kalsın mı?** Öneri: 1-3. adımlarda oyun kapanana kadar. 4. adımda cihazda saklanır, “Şehri baştan başlat” düğmesi gelir.
- **D. Kaç yatırım?** Öneri: her vardiyadan sonra bir tane, en çok üç. Sınır olmazsa bütün şehir yeşil olur ve oyun biter.
- **E. Kendi şehrinde de olsun mu?** Öneri: hayır. Orada çocuk istasyonu ve yolu zaten kendisi kuruyor.
