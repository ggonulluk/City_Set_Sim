# İlkokul ve hastane: daha gerçekçi modeller (SORULAR 316)

Durum: 📝 taslak, karar bekliyor (2026-12-31). Görsel: `docs/gorsel-okul-taslak.png` (solda bugünkü, sağda taslak). Oyunda henüz değişen bir şey yok.

| Model | Bugün (her uzaklıkta) | Taslak yakın | Uzak (hedef) | Yenilik |
|---|---|---|---|---|
| İlkokul | 222 üçgen | 2.372 | en çok 700 | Kiremit kırma çatı, saatli giriş, OKUL tabelası, renkli pencere altları, basket sahası, seksek, Türk bayrağı, bahçe duvarı |
| Hastane | 174 üçgen | 2.446 | en çok 700 | Beş katlı kule, helikopter pisti, ayrı ACİL kapısı ve ambulans, camlı giriş, HASTANE tabelası, ön bahçe |

Yakın model sınırı 4.500 (`KOY_BUTCE.yakin`). Kare süresi henüz ölçülmedi; oyuna girerken ölçülür.

## Kararlar (öneri)
- **A.** Modeller taslaktaki gibi.
- **B.** Uzak modeller yeni biçime uydurulur (en çok 700 üçgen). Bugünkü hastane geniş tek blok, taslak ince kule ve alçak kanat; eskisi uzakta kalsa yakınlaşınca biçim gözle görülür değişir. Bunun bedeli: uzakta üçgen sayısı bugünkünden artar.
- **C.** Kapıdaki ambulans göreve çıkınca yeri boşalır, dönünce dolar (itfaiye ve polisteki gibi, `garajView`).
- **D.** Kırmızı haç yine kullanılmaz (korunan işaret); H levhası kalır.
- **E.** 1900 okulu ve hastanesi ile köy okulu olduğu gibi kalır. Lise, üniversite ve sağlık ocağı bu adımda yok.
- **F.** Sıra: ilkokul, hastane, ambulans. Her biri ayrı kayıt, tek satırla kapanır. Sonra fırın, balıkçı ve benzincinin taslağı.

Korunacaklar: kapsama alanı, okul yolu ve öğrenciler, ambulansın çıkışı, Yık vurgusu, döndürme, kar örtüsü, 10 Kasım'da bayrağın yarıya inmesi.

Bilinen: helikopter pisti süstür, helikopter gelmez.
