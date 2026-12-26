# Görev Modu: yatırımlar (SORULAR 229)

Durum: **A-E önerildiği gibi onaylandı (2026-12-26). 1. adım bitti** (`gorsel-yatirim.png`; main’de, da090ac). **2. adım bitti** (`gorsel-yatirim-kopru.png`; main’de, e9ea791). **3. adım bitti** (`gorsel-yatirim-genis.png`; main’de, 6f8b1ef). **4. adım bitti** (`gorsel-yatirim-kalici.png`; main’e alınması onay bekliyor). Plan tamam. Taslak: `gorsel-yatirim-taslak.png` (şehir oyunun kendi çizimi, kartlar ve noktalar taslak; “21 sn” örnek, öteki sayılar ölçüm).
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

(3. adımda düzeltildi: istasyonun kapısından başlayan sokak tek ekibe köprüden çok yarıyor, aşağıda.) Yani istasyon güçlü, köprü orta, geniş yol zayıf. Kart bunu gizlemez; çocuk farkı kurmadan önce görür.

## Kural: hedef süre değişmez
Çağrının yeri ve hedef süresi bugün en yakın istasyona göre seçiliyor. İyi bir ikinci istasyondan sonra evlerin yalnızca %35-59’u bu kurala uyuyor: çağrılar uzağa kayar, hedef de kısalır, yatırım işe yaramamış görünür.
**Çözüm:** yer ve hedef hep **ilk** istasyonlara ve ilk yollara göre seçilir. Kazanılan süre çocuğundur. Yolda bekleyen ekipte (🅿️ Hazırlık) aynı yöntem zaten çalışıyor.

## Adımlar (her biri ayrı commit ve ayrı main)
1. **İkinci istasyon.** Seçim kartı, noktalı harita, önce/sonra, kurma, “kazandırdı” satırı. Kapatma: `YATIRIM.acik`.
2. **Yeni köprü.** Haritada işaretli birkaç yerden biri.
3. **Geniş yol.** Haritada işaretli bir sokak.
4. **Cihazda kalma ve rozet.** (C kararı)

Eski plandaki “ikinci araç” çıkıyor: her merkezde tek araç kuralı uygulanmadı, çağrılara zaten 1-3 ekip gidiyor.

## 1. adımda plandan ayrılanlar
- Ayrı bir “Yatırımsız devam” kartı yok: karnede “🏗️ Yatırım yap” ve “Yeni vardiya” yan yana durur, istemeyen çocuk fazladan karta uğramaz.
- 9 yaş ve üstünde yan yana yerlerden birer tane gösterilir (`YATIRIM.seyrek`); 75 yer parmakla seçilemeyecek kadar sıkıştı.
- Kurulduktan sonraki ilk çağrı o ekibin olur ve yeni istasyonun işe yaradığı bir evden gelir. Kazanç az da olsa gerçek sayıdır.
- Yeni istasyonun yakınında iki yol arasındaki fark kuralı esnetildi, yoksa çağrılar yine uzağa kayıyordu. Ölçüm: en iyi yere kurulunca 30 çağrının 26-30’u yeni istasyondan çıkıyor, ortalama 4-10 sn kazanıyor.

## 2. adım: yeni köprü
Irmakta kesilen dört sokak (y = 18, 24, 35, 40) aday; köprü iki şeritli cadde olur, sokağın gerisi sokak kalır. Ölçüm (köprünün en az 1 sn kısalttığı bina sayısı):

| Yer | 🚒 | 🚑 | 🚓 | 🛠️ | 🐾 | Köprüden geçen çağrı (100’de) |
|---|---|---|---|---|---|---|
| A (18) | 220 | 22 | 42 | 15 | 22 | 32 |
| B (24) | 215 | 31 | 22 | 12 | 31 | 24 |
| C (35) | 0 | 13 | 5 | 62 | 5 | 14 |
| D (40) | 0 | 8 | 4 | 83 | 4 | 13 |

- Köprüden geçen çağrı ortalama 1,5-2 sn kazanır: istasyondan (4-10 sn) belirgin zayıf. Kart sayıları gizlemez.
- **3. adım için bulgu:** A’da köprüyle birlikte sokağın tamamı cadde olursa itfaiyenin ortalama kazancı 1,2’den 3,0 sn’ye çıkar. Geniş yol, köprünün devamı olarak önerilmeli.
- Hedef süre köprüsüz ağa göre kalır (`sirenRota(.., haric)`); ilk çağrı köprünün yolunu kısalttığı bir evden gelir. Küçük yaşta en iyi iki yer ve en zayıfı görünür. `YATIRIM.kopru: false` yalnızca köprüyü kapatır.

## 3. adım: geniş yol
Bir sokak çizgi boyunca cadde olur (hız 1,2 → 2,0 kare/sn). Kesilmeden giden yolun sokak kareleri birlikte genişler; 8 kareden kısa sokak gösterilmez (`YATIRIM.sokak`). 9 yaş ve üstünde her ekibe en çok yarayan sokak, yeni köprüye çıkan sokak ve en zayıf sokak; 5-8 yaşta üç sokak.

| Sokak | En çok yarayan ekip | Daha çabuk varılan bina | O ekibin ortalama kazancı | Sokaktan geçen çağrı (100’de) | Geçen çağrının kazancı |
|---|---|---|---|---|---|
| x = 34 | 🚓 | 361 | 2,1 sn | 44 | 1,6 sn |
| x = 17 güney | 🛠️ | 352 | 1,7 | 30 | 1,5 |
| x = 39 | 🚑 | 318 | 1,4 | 38 | 1,6 |
| x = 45 | 🐾 | 151 | 1,3 | 40 | 1,3 |
| x = 17 kuzey | 🚒 | 341 | 1,1 | 22 | 1,1 |
| y = 18 doğu (zayıf) | 🐾 | 8 | 0,1 | 4 | 0,9 |

- **Bulgu:** en çok yarayan sokak, istasyonun kapısından başlayandır; ekip onu her görevde kullanır. Her ekibin 60 çağrısının 60’ı kendi sokağından geçti.
- **Köprünün devamı:** köprüden sonra aynı sokak genişlerse kazanç katlanır (y = 18: itfaiyeye 0,9 yerine 1,8 sn; y = 35: tamirciye 0,4 yerine 1,7 sn). Bu sokak listede hep vardır ve kartta “Bu sokak yeni köprüye çıkıyor” yazar.
- Hedef süre, sokak hâlâ darmış gibi ölçülür (`sirenRota/idealSure(.., dar)`). Geniş sokağı yalnızca karşıdan karşıya geçen çağrı ondan yararlanmış sayılmaz.
- `YATIRIM.genis: false` yalnızca geniş yolu kapatır.
- Görünüş: oyunda sokak ve cadde aynı enlidir, fark sarı çift çizgidir.

## 4. adım: cihazda kalma ve rozet
- Yatırımlar kurulunca cihaza yazılır (`minik-sehir:merkez-sehir`); mod açılınca hazır şehir kurulur, yatırımlar yapıldıkları sırayla yeniden kurulur. Artık uymayan ya da bozuk kayıt atlanır. Cihazda tek şehir vardır, yaş aralıkları ortak kullanır (rekorlar ayrı).
- “🔄 Baştan başlat” karnede ve vardiyanın ilk sakin arasında durur, önce sorar; soru açıkken çağrı bekler. Rekorlar ve rozet kalır.
- **Şehir Planlamacısı rozeti:** yatırımların bir vardiyada kazandırdığı süre 10, 15, 20 sn (×1, ×2, ×3). Ölçüm (üç yatırım, kurulum başına 300 vardiya; vardiyaların yüzdesi):

| Yatırımların yeri | 10 sn | 15 sn | 20 sn |
|---|---|---|---|
| En iyi | %23-92 | %2-71 | %0-39 |
| Orta | %0-57 | %0-25 | %0-5 |
| Zayıf | yaklaşık %0 | %0 | %0 |

- Rozet şehir albümünde değil karnede durur: albüm çocuğun kendi şehrine aittir ve şehirle saklanır, bu rozet cihazda (`minik-sehir:merkez-rozet`). Haftalık ebeveyn özetine de yazılır.
- `YATIRIM.kalici: false` saklamayı, düğmeyi ve rozeti kapatır; yatırımlar yine oyun kapanana kadar sürer.

## Bulunan trafik hatası (düzeltildi)
Hazır şehirde bir ev (22, 33) hiçbir merkezden ulaşılamıyordu. Irmak kıyısında kalan iki yol karesi (23, 33 ve 23, 34) öteki yollara bağlı değildi. `buildMerkezSehir` artık ana ağa bağlanmayan parçayı kaldırır; o ev de kalktı.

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
