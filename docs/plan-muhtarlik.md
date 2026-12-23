# Muhtarlık kartı planı (SORULAR 167, 2. madde)

Taslak görsel: `docs/gorsel-muhtarlik-taslak.png`. Kod yok, onay bekliyor.

**İlke (kullanıcı kararı):** Köy köy kalır; tarım ve hayvancılık oradadır. Kasabaya çevirmek yalnızca oyuncunun isteğiyle olur; görev, uyarı ya da ödülle dayatılmaz.

## Bugün
- Köyün ortasındaki belediye "Muhtarlık" adını ve köy modelini alıyor (`koyHizmeti`). Dokununca yalnızca adı, çalışan sayısı ve ↻ 🗑️ 🔀 çıkıyor.
- Köy, oyunda ayrı bir varlık değil: kırsal yoğunlukla boyanmış karelerin toplamı. Deneme şehrinde iki ayrı köy var (21 ve 16 kare), yalnızca birinde muhtarlık var.
- Kırsal alanı Bölgeler'den "Kasaba" ile yeniden boyayınca köy bugün de kasaba oluyor, ama sonucu söyleyen bir şey yok.

## Ölçüm (deneme şehri, geçici test, 1.500 tik)
| | Köy | İki köy de kasaba olunca |
|---|---|---|
| Günlük buğday | 2.400 | 1.200 |
| Şehrin ihtiyacı | 3.300 | 3.300 |
| Yola bağlı köy hizmetleri | hepsi | hepsi (bu şehirde) |

## Öneri
1. **Köyü tanıma:** aralarında en çok 3 kare olan kırsal kareler bir köydür (`KOY.yaricap` ile aynı). Muhtarlık en yakın köyün kartını açar. Yeni kayıt alanı gerekmez.
2. **Kart:** oturan kişi; olan tarım yapıları (olmayan yazılmaz); ambar varsa doluluğu; köyün ihtiyaçları: tarla, ambar, köy okulu, köy itfaiyesi, köy karakolu (✓ var, ! eksik).
   - Eksiğe dokununca o yapı seçilir, kamera köye gider, kurulabilecek yerler parlar.
   - 📍 Köyüm: kamera köyü gösterir, alanı parlar.
   - ↻ 🗑️ 🔀 aynı kartta kalır.
3. **Köy tamamlanınca:** muhtarlığa bayrak ve çiçekler, bir kez kutlama haberi. Ürüne ya da paraya etkisi yok.
4. **🏘️ Köyü kasaba yap:** kartın en altında, soluk düğme. Önce sonuç kartı: evler iki katlı olabilir, bu köyün şu tarım yapıları yarı ürün verir. İki seçenek: 🏡 Köy kalsın (öndeki) / 🏘️ Kasaba yap.
   - Yalnızca o köyün kareleri değişir. Binalar yıkılmaz, evler hizmet geldikçe kendiliğinden büyür.
   - Geri al ile dönülür.

## Çelişki denetimi (bulunanlar)
- **Patika:** köy patikası hizmet binasına yol sayılıyor. Köy kasaba olunca bu hak biter; yalnızca patikaya bağlı yapılar çalışmayı bırakır. Onay kartı böyle yapı varsa söylemeli.
- **Ad ve model:** muhtarlık ve köy okulu, çevresi kırsal olmayınca kendiliğinden Belediye ve İlkokul olur. Kart da kapanır; köye dönüş ↩️ ile ya da Kırsal boyayarak.
- **Komşu köy:** tarla başka bir köye de 3 kareden yakınsa tam ürün vermeyi sürdürür. Sonuç kartı bunu gerçek kuralla hesaplar.
- **Ekmek görevi:** köy kasaba olunca ekmek azalırsa oyun "köy kur" görevi verebilir. Bu doğru sonuçtur, ama hemen ardından gelirse azarlama gibi durur; bir ay bekletilmeli.
- **Telefon:** kart yaklaşık 330 px; dik telefonda yarım ekran. Yatayda iki sütun gerekir.
- **Ses:** yaklaşık 10 yeni cümle, paket 05'e eklenir.

## Kararlar (kullanıcı)
- A. Köy kasaba olunca tarım yapıları: **yerinde kalsın, yarı ürün versin** (öneri) / silinsin.
- B. Köyü tamamlamanın ödülü: **bayrak, çiçek ve kutlama** (öneri) / küçük ürün artışı da olsun.
- C. Muhtarlığı olmayan köy: **sessiz kalınsın, isteyen kursun** (öneri) / bir kez "muhtarlık kur" ipucu verilsin.
- D. Sıra, her adım ayrı main'e:
  1. köyü tanıma, kart, eksiklere götürme;
  2. tamamlanma görüntüsü ve kutlama;
  3. köyü kasaba yap.
