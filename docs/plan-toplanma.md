# Afet toplanma alanı (SORULAR 270)

**Durum (2026-12-29): A-F onaylı. 1. adım (`docs/gorsel-toplanma.png`) ve 2. adım (`docs/gorsel-toplanma-tatbikat.png`) ve 3. adım (`docs/gorsel-toplanma-hazirlik.png`) yapıldı: plan bitti.** Taslak: `docs/gorsel-toplanma-taslak.png` (ayrı bir kopyada, oyunun kendi çizimiyle).

## Amaç
Çocuk şunu öğrensin: sarsıntı bitince binadan çıkılır, açık bir yerde toplanılır; o yer önceden bellidir. Bütün yaşlar için. Dil sakin kalır: kimse yaralanmaz, bina yıkılmaz (bugünkü kural).

## Bugün ne var, ne ölçüldü
- Hafif sarsıntı 40 binadan sonra, ortalama 4 oyun gününde bir (yaklaşık 24 gerçek dakika) olur: ekran 2,5 saniye titrer, haber gelir, 4 binaya ekip gider. İnsanlar bir şey yapmaz.
- Oyunda ayrı bir "güven puanı" yok. En yakını Refah kartındaki satırlar (Maç günü, Gürültü gibi).
- Deneme şehrinde (361 ev) tek parka yürüyüş yolu 40 adımdan kısa olan ev: 146. En uzaktaki yaklaşık 55 saniyede varıyor.
- 40 ya da 80 kişiyi aynı anda yürütmek trafiği yavaşlatmadı (120 saniyede biten yolculuk: kimse yokken 435 ± 10, 40 kişide 453 ± 5, 80 kişide 455 ± 7). Tek şehir, öğle saati, 6 koşu; küçük artış anlamlı sayılmaz. Kalabalık bulvarda yeniden ölçülecek.

## Nasıl oynanır
1. **Kur.** Peyzaj'da yeni düğme: Toplanma tabelası (yeşil tabela). Açık yere konur: çim, meydan taşı, park kenarı.
2. **Yer uygun mu?** Tabelanın çevresindeki 5×5 karede kaç boş kare varsa o kadar kişi sığar. Bina, yol, su, orman ve dik yamaç sayılmaz. Az yer varsa kart söyler: "Burası dar. Daha açık bir yer seç." Kart: kaç ev buraya yürüyebiliyor.
3. **Sarsıntı.** Önce titreme durur, sonra yakın evlerden aileler yürüyerek gelir, tabelanın çevresinde öbek öbek durur. Yaklaşık bir dakika sonra "Güvenli, evlere dönebiliriz" haberi gelir ve dağılırlar.
4. **Alan yoksa** ilk sarsıntıda yalnızca öneri gelir: "Sarsıntıdan sonra insanlar açık bir yerde buluşmak ister. Bir toplanma alanı seçelim mi?" Düğme aracı açar.
5. **Tatbikat.** Kartta "Tatbikat yap" düğmesi: sarsıntı beklemeden aynı yürüyüş izlenir. Seyrek bir olayı beklemek zorunda kalmadan öğrenilir.

## Güven etkisi
Refah kartında yeni satır: 🟢 **Hazırlık**.
- Yürüyüş yolunda alanı olan ev payına göre en çok **+3 puan**, sürekli.
- Alan yokken: ilk sarsıntıda ceza yok, yalnızca öneri. Sonrakilerde alanı olmayan ev payına göre en çok **−2 puan**, bir oyun günü; sonra kendiliğinden kalkar.
- 5-8 yaşta eksi hiç yok.

## Çelişki denetimi
| Var olan | Karar |
|---|---|
| 4 binadaki hasar kontrolü ve ekipler | Aynen sürer; toplanma ondan bağımsız |
| Yangın, su baskını, 10 Kasım töreni | Tatbikat o sırada başlamaz; sarsıntı kuralı değişmez |
| Kent meydanı töreni, bando | Aynı yerde kalabalık varsa insanlar boş karelere durur |
| Öteki yayalar | Toplananlar ayrı sayılır, günlük yaya sayısını azaltmaz; en çok 60 kişi |
| Gece | Evler dolu, yürüyüş gece de olur |
| Oyun hızı, duraklatma | Süre oyun zamanıyla akar |
| Kayıt | Tabela kayda girer; toplanma yarıda kalırsa kayıt açılınca insanlar evindedir |
| Geri al | Tabela geri alınır; tatbikat geri alma listesine girmez |
| Düşük grafik | Duran insan sayısı azalır, kural aynı |
| Köy ve 1900 | Tabela her çağda çıkar mı? Karar E |

## Kararlar (hepsi önerildiği gibi onaylandı)
- **A. Görünüş:** taslaktaki tabela ve aile öbekleri. *Öneri: evet.*
- **B. Biçim:** hazır bina yerine tabela; alanı oyuncu kendi parkı ya da meydanıyla kurar. *Öneri: evet, güzel şehir tasarımına uyar ve gerçekte de böyle.*
- **C. Fiyat:** 40 ₺, bakım gideri yok. *Öneri: evet.*
- **D. Güven etkisi:** Hazırlık +3; eksik kalırsa geçici −2, ilk sefer ve 5-8 yaşta yok. *Öneri: evet.*
- **E. Çağ:** yeşil tabela bugünün işareti; 1900 ve 1950'de çıkmasın, orada sarsıntı bugünkü gibi kalsın. *Öneri: evet.*
- **F. Tatbikat düğmesi:** *Öneri: evet, günde en çok bir kez.*

## Adımlar (her biri ayrı commit, ayrı birleştirme, tek satırlık kapatma)
1. ✅ Tabela, yer uygunluğu, kart, demo şehir (`TOPLANMA.acik`, src/sim/toplanma.ts, tests/toplanma.test.ts). Kartta kişi sayısı yerine boş kare yazar: "57 kişi, 164 ev" yetmiyormuş gibi okunuyordu. Park ve patika açık yer sayılır; boyalı bölge sayılmaz (yarın bina çıkar).
2. ✅ Toplanma ve tatbikat (`TOPLAN.acik`, sınıf `Toplanma` src/sim/toplanma.ts, `traffic.toplanma`). Üç kişilik aileler sırayla çıkar, açık karelerde durur, son aile varınca 14 saniye bekler (en geç 75 saniyede) ve aynı yoldan döner. Birden çok tabela varsa 60 kişi paylaşılır (en çok 5 alan). Günde bir tatbikat sınırı kayda girmez: oyun kapanıp açılırsa aynı gün yeniden yapılabilir.
   Ölçüm (demo şehir, 54 kişi, 8'er koşu, 120 saniyede biten yolculuk): sabah 462 ± 7 → 456 ± 9, akşam 375 ± 7 → 379 ± 6. Ölçülebilir yavaşlama yok.
3. ✅ Hazırlık satırı, ilk sarsıntı önerisi, görev (`HAZIRLIK.acik`, `hazirlikPay` src/sim/toplanma.ts). Satır alan yokken görünmez. Öneri balonuna dokununca (Arcade yardım) Peyzaj'da düğme açılır; Sim yardımda yalnızca cümle söylenir. Görev `tanit-toplanma` hikâye görevlerinden sonra ve ancak bir sarsıntı yaşandıysa gelir. `sarsintiGordu` ve `hazirlikBitis` kayda yazılır; eski kayıtlarda ilk sarsıntı yeniden ilk sayılır (ceza yok).

## Kaynaklar (2026-12-29)
Aşağıdakiler arama özetidir, AFAD sayfasından doğrulanamadı: kullanıcı siteye izin verdi ama sunucu ara sertifikasını göndermiyor ve sertifika denetimi kapatılmadı. Bu yüzden oyun metinleri sade tutuldu, hiçbiri resmî öğüt olduğunu söylemez.
- Sarsıntı bitince belirlenen çıkıştan binayı terk edip toplanma bölgesine gitmek: [AFAD, Deprem](https://www.afad.gov.tr/afadem/deprem).
- Alan ölçütleri arasında konuta uzaklık, kişi başı alan ve tehlikeden korunaklılık sayılıyor: [CNN Türk](https://www.cnnturk.com/turkiye/afaddan-toplanma-alani-aciklamasi-1060687). Kişi başı alan için kaynaklar farklı sayılar veriyor (1,5 ve 2,5 m²); oyunda metrekare söylenmez.
