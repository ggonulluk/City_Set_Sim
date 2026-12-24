# Şehrin takımları (SORULAR 203)

Taslak görsel: `docs/gorsel-takim-taslak.png` (sayılar örnek). **Kararlar A-E önerildiği gibi onaylandı (2026-12-24).**

## Bugün
- Basketbol sahası, tenis kortu, açık havuz ve stadyum var; yaptıkları iş yalnızca mutluluk (stadyumda turizm de).
- Stadyumda iki ayda bir maç akşamı var: trafik, otopark ve haber çalışıyor. Ama takım, rakip ve sonuç yok; “Maç bitti” deniyor, kim kazandı bilinmiyor.

## Öneri
Tesis açılır → çocuklar çalışır → şartlar tamamsa takım kurulur → maça çıkar → galibiyet para, neşe ve kupa getirir.

| Takım | Tesis | Maç yeri | Sezon |
|---|---|---|---|
| ⚽ Futbol | Stadyum | Stadyum (bugünkü maç akşamı) | Temmuz dışında |
| 🏀 Basketbol | Basketbol sahası | Saha | Bütün yıl |
| 🎾 Tenis | Tenis kortu | Kort | Bütün yıl |
| 🏊 Yüzme | Açık havuz | Havuz | Yalnızca havuz açıkken |

Spor başına bir takım; ikinci saha yeni takım değil, daha çok sporcu demektir.

### Takım kurma şartları (kartta ✅ / ⬜ görünür)
1. **Tesis çalışıyor:** yola ya da patikaya bağlı.
2. **Sporcu:** tesisin çevresinde yeterli ev (öneri 100 kişi, futbolda 600).
3. **Okul:** çevredeki evlerin okulu var (futbolda lise). Sporcu önce öğrencidir.
4. **Emek:** şartlar tamken 6 ay çalışma. Şart bozulursa süre silinmez, bekler.

### Takımın gücü (1-5 ⭐)
Tohumlu ve açık bir hesap; şansın payı küçük: antrenman süresi, ikinci tesis, çevredeki sağlık hizmeti, şehrin refahı ve 📣 şehir desteği. Kartta “neden 3 yıldız” ve “ne yaparsan 4 olur” yazar.

### Maç ve sonuç
- Her takım iki ayda bir maç yapar; aylar kaydırılır, aynı ay en çok iki maç olur.
- Sonuç: kazandı / berabere / kaybetti (tenis ve yüzmede beraberlik yok). Kaybetmek ceza değildir, para eksilmez: “Güzel oynadılar, bir dahaki maça hazırlanıyorlar.”
- Üç yenilgiden sonra oyun ne yapılabileceğini söyler (şartlardan en zayıfı).

### Para (yalnızca bütçeli oyunda; yeni bütçe kalemi “Takımlar”)
| | Saha sporları | Futbol |
|---|---|---|
| Maç günü (bilet) | 🪙 40 | 🪙 300 |
| Galibiyet | +🪙 60 | +🪙 400 |
| Yıl sonu kupası | 🪙 500 | 🪙 2.000 |

Dört takımın ortalama geliri ayda 🪙 350-450 olur; 1.000 kişilik dengeli şehrin aylık fazlası bugün 1.000-2.000. Yani katkı görünür ama vergiyi gereksiz kılmaz. `butce-denge` testi bu sınırı bekler.

### Şehir desteği
📣 **Takımı destekle:** seçilen takım bir sonraki maçta +1 ⭐ alır (bütçelide 🪙 100, serbestte bedava). Aynı anda bir takım desteklenir. Galibiyetten sonra şehirde bir ay küçük bir neşe artışı.

## Nerede
- Tesise dokununca bina kartında **Takım** bölümü: şartlar, yıldız, son 3 maç, destek düğmesi.
- 🏅 albümünde Takımlarım ve kupalar. Yeni bir üst düğme yok; telefon ekranı zaten dolu.
- Takım kurulunca oyun hazır adlardan birini verir (Yıldızlar, Leylekler, Çınarlar…), çocuk listeden değiştirir. Yazarak ad verilmez: ad sesli okunacak, kaydı olmalı.

## Çelişki denetimi
- **Maç akşamı:** futbol bugünkü `matchOn`u kullanır, ikinci maç takvimi kurulmaz. Takımı olmayan stadyumda bugünkü gibi maç olur, sonuç söylenmez.
- **Refah kartında** “⚽ Maç günü” satırı otoparkı ölçüyor; galibiyet neşesi ayrı satır olur.
- **Haber kalabalığı:** ayda en çok bir takım haberi; öbür sonuçlar Şehir Günlüğü’ne. Yüklemeden sonraki sakin açılışa uyar.
- **Sporcu Şehir rozeti** tesis sayar, değişmez; kupa ayrı rozettir.
- **Bütçe:** kart, aylık rapor ve denge testi yeni kalemi tanımalı; geri al yeni alanları korumalı.
- **Çağ:** 1900’de basketbol ve havuz yok; o takımlar da olmaz.
- **Eski kayıt:** tesisler durur, takım süresi sıfırdan başlar.
- **Performans:** yeni 3B model gerekmez; hesap ayda bir yapılır.

## Adımlar (her biri ayrı main’e)
1. Takım kurma: şartlar, süre, ad, bina kartında bölüm. **Yapıldı.** Plandan tek fark: yüzme 4 ayda kurulur, çünkü havuz yılda yalnızca 5 ay açık; 6 ay istense takım ikinci yaza kalırdı.
2. Maçlar: güç, sonuç, para, bütçe kalemi, haber. **Yapıldı** (`docs/gorsel-takim-mac.png`). Plandan farklar: basketbolda da beraberlik yok; futbolun Temmuz arası yok, çünkü takvim bugünkü maç akşamıyla aynı; haber yalnızca ilk maçta, galibiyette ve her üçüncü üst üste yenilgide çıkar, bütün sonuçlar günlüğe yazılır.
3. Destek düğmesi, yıl sonu kupası, albüm ve rozet; kazanınca sahada konfeti (kutlama görüntüsü hazır). **Yapıldı (2026-12-24).** Plandan farkı: kupa tek bir final maçına bağlı değil, yıl içinde yeterince maç kazanan takım alır (4 galibiyet, yüzmede 2) ve Ocak ayında verilir. Destek düğmesi takım 5 ⭐ iken ya da maç yapamazken görünmez. Görsel `docs/gorsel-takim-kupa.png`.

Yaklaşık 30-40 yeni okunan cümle çıkar. Paket 05 kaydına başlandıysa bunlar paket 06’ya kalsın.

## Kararlar
- **A.** Dört spor, spor başına bir takım. Öneri: evet.
- **B.** Şartlar: tesis + çevrede nüfus + okul + 6 ay. Öneri: evet.
- **C.** Yenilgide para ya da mutluluk eksilmesin. Öneri: evet, oyun cezalandırmaz.
- **D.** Destek düğmesi 🪙 100, aynı anda bir takım. Öneri: evet, seçim yapmayı öğretir.
- **E.** Takım adı hazır listeden seçilsin. Öneri: evet, yazılan adı ancak tarayıcı sesi okur.
