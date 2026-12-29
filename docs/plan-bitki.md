# Süs ağacı ve çiçek ayrıntısı (SORULAR 266)

**Durum (2026-12-29): A-D onaylı, iki adım da yapıldı, plan bitti.** Taslak: `docs/gorsel-bitki-taslak.png` (oyunun kendi çizimiyle, ayrı bir kopyada).

## Amaç
Süs ağacı ve çiçek bugün tek kalıp, yalnızca rengi değişiyor. Yakından bakınca türü anlaşılsın: çocuk laleyi papatyadan ayırabilsin.

## Türler (renk türü belirler, oyuncu ayrıca seçmez)
- Ağaç: kiraz (pembe, beyaz), erguvan biçimi (mor, kırmızı), mimoza (sarı), mor salkım (mor).
- Çiçek: lale (kırmızı, sarı, pembe, turuncu), papatya (beyaz), lavanta biçimi (mor, mavi), gül çalısı (koyu pembe).
- Kurulmuş süslerin yeri, sayısı, fiyatı ve etkisi değişmez; kayıt değişmez.

## Ölçülenler (telefon ekranı boyutu, Yüksek kalite; kare başına, gölge dahil)
| Şehir | Görüş yüksekliği | Bugün | Taslak |
|---|---|---|---|
| Deneme şehri | 8 | 648 bin üçgen, 301 çizim | 653 bin, 321 çizim |
| Deneme şehri | 25 | 791 bin, 431 | 795 bin, 451 |
| Aşırı dolu (4.531 çiçek, 1.500 ağaç) | 8 | 2,97 milyon, 301 | 3,93 milyon, 325 |
| Aşırı dolu | 25 | 3,10 milyon, 431 | 4,06 milyon, 455 |

- Model başına: ağaç 64 → 218-300 üçgen, çiçek öbeği 236 → 276-308.
- Görüş yüksekliği 30'u geçince bugünkü sade model çizilir: 40'ta fark sıfır.
- **Bulgu:** bugün haritadaki bütün süsler, ekranda olmasalar da çiziliyor. Telefonda ekrana haritanın yakından %2'si, 25'te %17'si giriyor.
- Ölçülemeyen: gerçek telefonda kare hızı (buradaki makinede ekran kartı yok).

## Çelişkiler
- Kışın kar, sonbaharda yaprak rengi yeni modelde de çalışır; kar görüntüde denendi, sonbahar son düzeltmeden sonra yeniden bakılacak.
- Yeni model yakında, sade model uzakta: geçiş anında biçim değişir, gözle bakılacak.
- Yıkım parlatması, 1900 ve 1950 görünümü, gölge ve geri alma 2. adımda denenecek.
- Mor salkımın gövdesinde ince bir çatlak var, 2. adımda kapanacak.

## Kararlar
- **A. Biçimler:** taslaktaki dört ağaç ve dört çiçek. *Öneri: evet.*
- **B. Soluk leylak ağaç rengi:** gerçek salkım moruna dönsün (kurulmuş ağaçların yedide biri kadarının rengi değişir). *Öneri: evet.*
- **C. Ekran dışı süsler çizilmesin:** önce bu yapılsın; yeni ayrıntının yükünü karşılar. *Öneri: evet.*
- **D. Sade grafikte** (en düşük kalite) bugünkü modeller kalsın. *Öneri: evet.*

## Adımlar (her biri ayrı `main`'e)
1. Ekran dışındaki çiçek ve ağaçlar çizilmez (görünüm aynı kalır, ölçüm yinelenir).
2. Yeni modeller, uzakta sade model, tek satırla kapatma anahtarı ve “kapalıyken eski görünüm” testi.

### 1. adım: yapıldı
- Bina ve ağaçların görüş süzgeci (`Suzgec`, gorus.ts) süslere de bağlandı: `SUS_ELEME` (`acik: false` eskisi), `DecorView.suz()`; `tests/sus-eleme.test.ts`. Yalnızca çiçek ve ağaç değil, yerinde duran bütün süsler süzülür; sallanan tekne, duman ve yüzenler eskisi gibi.
- Ölçüm (telefon boyu, Yüksek; aşırı dolu şehir, üçgen): görüş 8'de 2,95 milyon → 0,68 milyon; 25'te 3,10 → 1,55; 40'ta 3,14 → 2,86. Deneme şehrinde 638 bin → 616 bin.
- Eski ve yeni görüntü yan yana karşılaştırıldı, kaydırınca kenarda eksik süs görülmedi. Görev Merkezi'nin küçük penceresi kendi yerini ayrıca süzer.

### 2. adım: yapıldı
- `src/render/bitki.ts`: `BITKI` (`acik: false` eski sade modeller), görüş yüksekliği 30'un altında ayrıntılı, uzaklaşırken 32'de sadeye döner; en düşük grafikte hep sade. `tests/bitki.test.ts`, `docs/gorsel-bitki.png`.
- Ölçüm (telefon boyu, Yüksek; aşırı dolu şehir): görüş 8'de 716 bin üçgen (1. adımdan önce 2,95 milyon), 25'te 1,89 milyon (önce 3,10). Deneme şehrinde fark %1'in altında. Çizim çağrısı en çok 24 artar.
- Bakılanlar: sonbahar (mimoza ve salkımın yaprağı renk alır), kar, yıkım parlatması, 1900, geçiş anı (29 ve 33'te biçim farkı seçilmiyor). Salkım gövdesindeki çatlak kapandı.
