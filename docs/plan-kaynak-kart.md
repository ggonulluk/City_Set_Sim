# Kaynak kartı ve fazla üretim (SORULAR 170)

Taslak görsel: `docs/gorsel-kaynak-taslak.png` (sayılar örnek). Kararlar 2026-12-23’te önerildiği gibi onaylandı.

## Bugün
- 💧 dokununca kart açıyor. 🍞 yalnızca bir cümle söylüyor; ⚡ 🪨 📦 dokununca bir şey yapmıyor.
- Üretilen ve istenen miktar yalnızca fareyle üzerine gelince görünüyor. Telefonda ve tablette hiç görünmüyor.
- 🪨 ve 📦 yalnızca Sim yardımında var; Arcade'da gösterilmez.
- Fazla üretimin kazanca etkisi yok. Ama iki fren zaten var: şehirde fabrika bolsa sanayi talebi düşer, yeni fabrika açılmaz; fazladan tarla, fırın ve ocağın bakım parası her ay ödenir.

## 1. Kaynak kartı
Beş simge aynı düzende kart açar: üretilen, istenen, çubuk, durum ve tek öneri.

| Durum | Ne zaman | Kart |
|---|---|---|
| Yetmiyor | üretim istenenden az | "Üretim ihtiyacı var" + bir sonraki adım + 📍 Kur |
| Yetiyor | istenen kadar ya da biraz fazla | "Yetiyor, biraz da yedek var" |
| Fazla | istenenin çok üstünde | 💧⚡ "Yedeğin var, güzel". Ötekilerde "Fazla üretim" + ne yapılabileceği |

- 💧 kartı bugünkü içeriğini (kurak yaz, baraj, tasarruf kampanyası) korur, yalnızca üst bölümü ortaklaşır.
- Okunan cümlelerde sayı yok; sayılar ekranda.
- Aynı anda tek kart açık kalır, ✖ ile kapanır.

## 2. Fazla üretim: ölçüm

Fabrika işçisi günde 2 mal yapıyor, dükkân çalışanı 1 mal satıyor. Ham madde tam sayılarak ölçüldü (2026-12-23):

| Şehir | Nüfus | Mal / dükkân isteği | Mal / (dükkân + nüfus) |
|---|---|---|---|
| Dengeli ilk şehir | 220 | 4,3 kat | 0,84 |
| 1.000 kişilik şehir | 1.020 | 2,8 kat | 0,72 |
| Deneme şehri | 3.270 | 4,2 kat | 0,88 |
| Sanayi ağırlıklı boyanan şehir | 312 | 2,6 kat | 0,72 |
| Dükkânsız, yalnız ev ve sanayi | 108 | satacak dükkân yok | 1,20 |

**Sonuç:** "Dükkânın istediğinden fazlası zarar" denirse dengeli şehirler de ceza alır. Onun için sınır yalnızca dükkâna göre konmamalı.

### Öneri
- **📦 Mal:** Şehir malı iki yere satar: dükkânlara ve şehir dışına. Satılabilecek mal = dükkân isteği + nüfus kadar dış satış; ticaret gemisi yanaşınca biraz artar. Bunun üstü **depoda bekler** ve fabrikaların iş yeri vergisi azalır (fazlanın yarısı kadar, en çok %30).
- **🍞 Ekmek ve 🪨 ham madde:** Yeni ceza yok, çünkü fazlasının bedeli zaten bakım parası. Bugün oyuncu bunu görmüyor; kart "Fazla fırının bakım parası boşa gidiyor" der. Yazın ambarı dolduran fazla buğday fazla sayılmaz.
- **💧 ⚡:** Fazlasının zararı yok (karar verildi).
- Vergi etkisi yalnızca Sim yardımında ve bütçeli oyunda. Bütçe kartında "📦 Depoda bekleyen mal" satırı olarak görünür.
- "Enflasyon" sözcüğü kullanılmaz: fazla malın ucuzlaması enflasyonun tersidir. Kart "Çok mal var, ucuza satılıyor" der.

**Açık söylenmesi gereken:** Bu sınırla etki seyrek görülür. Ölçtüğüm beş şehrin yalnızca dükkânsız olanında çıktı ve ayda yaklaşık 3 🪙 tuttu; çünkü sanayi talebi şehri zaten frenliyor. Sınır sıkılaştırılırsa daha sık görülür ama dengeli şehirler de vergi kaybeder. Asıl kazanç kartın kendisinde.

## Adımlar
1. ✅ Kaynak kartı (beş simge, bilgisayar ve telefon). Bütçeye dokunmaz.
2. ✅ Depoda bekleyen mal: vergi etkisi, bütçe satırı, denge bekçisi testleri.

## Kararlar
- **A.** Beş simge aynı kart düzenini kullansın mı? Öneri: evet.
- **B.** Vergi etkisi yalnızca 📦 malda olsun, 🍞 ve 🪨 için bakım parası gösterilsin mi? Öneri: evet.
- **C.** Satış sınırı dükkân + nüfus, en çok %30 kayıp olsun mu? Öneri: evet; seyrek ama adil.
