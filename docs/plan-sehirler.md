# Türkiye şehir haritaları (SORULAR 254)

**Kaldığımız yer (2026-12-29):** İzmir ve Ankara main'de. Kullanıcı ara verdi; sıradaki şehir Kapadokya, kullanıcı açınca başlanır.

**Durum (2026-12-29): A-F onaylandı. Kullanıcı kuralı: şehirler tek tek; yeni şehre geçmeden önce sorulur. 1. adım (altyapı, İzmir haritası) bitti.** Taslak: `docs/gorsel-sehirler-taslak.png` (ayrı bir kopyada, oyunun kendi çizimiyle ve gerçek yükseklik verisiyle).

## Amaç
Çocuk kendi şehrini ya da merak ettiği şehri tanısın: denizi, dağı, nehri nerede, ünlü yapısı hangisi. İstanbul haritasındaki yöntem kullanılır: gerçek yükseklik verisi, birkaç ikonik yapı, "gerçek yerine kursan turistler daha çok gelir" ipucu. Bütün yaşlar için.

## Ölçülenler
Sekiz aday, İstanbul'la aynı veri kaynağından üretildi. "En büyük parça": köprü kurmadan ulaşılan, bina kurulabilen en geniş alanın haritaya oranı. Karşılaştırma: Nehir vadisi %36 / %39, Ada %18 / %22, İstanbul %34 / %37 (normal / büyük).

| Şehir | Kurulabilir (normal / büyük) | En büyük parça (normal / büyük) | Su | Ne öğretir |
|---|---|---|---|---|
| İzmir | %45 / %61 | %18 / %60 | %24 | Körfez, vapur, kordon |
| Ankara | %82 / %93 | %41 / %50 | %2 | Denizsiz bozkır şehri, trafik ve raylı ulaşım |
| Kapadokya | %83 / %94 | %69 / %76 | %1 | Küçük yerleşim, turizm, köy |
| Antalya | %49 / %62 | %45 / %57 | %21 | Deniz ve dağ yan yana, turizm |
| Van | %29 / %43 | %16 / %42 | %44 | Büyük göl, ada |
| Bursa | %55 / %76 | %38 / %73 | %1 | Uludağ: kayak ve teleferik |
| Çanakkale | %46 / %63 | %17 / %43 | %25 | İki yaka, köprü ve feribot |
| Trabzon | %13 / %38 | %3 / %22 | %26 | Dik yamaç, dar kıyı |

- **Trabzon normal boyda oynanamaz** (en büyük parça %3), büyük boyda Ada kadar zor.
- **Boyut:** sıkıştırılmış hâliyle şehir başına yaklaşık 10 KB (oyunun ana kodu bugün 726 KB). Sekiz şehir yaklaşık 80 KB. İkonik yapıların kodu ve ses kayıtları buna eklenir.
- Nehirler (Kızılırmak, Ankara Çayı, Nilüfer) veride görünmeyecek kadar dar. Taslakta vadinin en alçak yolu bilgisayarla bulundu, elle çizilmedi. Yatakları gerçeğiyle karşılaştırılmadı.
- Akdamar Adası büyük haritada yalnızca birkaç kare; taslaktaki kilise 9 kare uzağa kuruldu. Van yapılırsa ada biraz büyütülmeli.

## Nasıl oynanır
1. **Yeni şehir** ekranında tek kart: 🇹🇷 Türkiye şehirleri. Dokununca şehirler açılır (İstanbul da burada).
2. Şehir gerçek dağı, denizi ve nehriyle boş gelir; oyuncu kendi şehrini kurar.
3. Hizmetler'de o şehrin sekmesi çıkar: birer tane kurulabilen ikonik yapılar. Gerçek yerine kurulursa turist artar.

## İkonik yapılar (öneri: şehir başına 3)
| Şehir | Yapılar |
|---|---|
| İzmir | Saat Kulesi, Tarihî Asansör, Kadifekale |
| Ankara | Anıtkabir, Ankara Kalesi, Birinci Meclis |
| Kapadokya | Peri bacaları, Uçhisar Kalesi, sıcak hava balonu alanı |
| Antalya | Yivli Minare, Üç Kapılar (Hadrian Kapısı), Hıdırlık Kulesi |
| Van | Akdamar Kilisesi, Van Kalesi, inci kefali seyir yeri |
| Bursa | Ulu Cami, Yeşil Türbe, Irgandı Köprüsü |
| Çanakkale | Truva atı, Şehitler Abidesi, Çimenlik Kalesi |
| Trabzon | Ayasofya, Atatürk Köşkü, Boztepe seyir yeri |

Liste benim bilgimden. Her yapının adı, yeri ve tanıtım cümlesi yazılmadan önce güvenilir bir kaynaktan doğrulanacak.

## Çelişki denetimi
| Var olan | Karar |
|---|---|
| İstanbul'a özel kurallar (`istanbulKare`, `gercekYerde`, yer ipucu) | Haritaya göre çalışacak hâle gelir; İstanbul'un sonucu değişmez, testle denetlenir |
| Mahya, klasik vapur, balık ekmek teknesi | İstanbul'da kalır. İzmir'de vapur sade görünümle çalışır |
| Denizsiz şehirler (Ankara, Kapadokya, Bursa) | Vapur, liman, plaj, kordon görevleri ve önerileri çıkmamalı; her harita için testle denetlenir |
| Baraj, su yönetimi | Gerçek haritalarda `river` boş; barajın bu nehirlerde yer bulup bulmadığı 1. adımda ölçülür |
| Çağ (1900) | Yapılar İstanbul'daki gibi her çağda kurulabilir; Anıtkabir 1900'de çıkmaz |
| Kayıt | Yeni harita adları kayda girer; eski kayıtlar etkilenmez. Yayınlanan bir haritanın verisi sonradan değiştirilmez, yoksa kayıtlı şehirler bozulur |
| Yeni şehir ekranı, telefon | Şehirler tek kartta toplanır, liste uzamaz |
| Seslendirme | Şehir başına yaklaşık 5-6 yeni cümle, açık pakete eklenir |
| Hız | Yükler bugünkü haritalarla aynı boyda; yine de her şehir ölçülür |

## Kararlar
- **A. Hangi şehirler, hangi sırayla?** *Öneri: ilk grup İzmir, Ankara, Kapadokya, Antalya. Dördü birbirinden çok farklı ve hepsinde yer bol. Van, Bursa, Çanakkale ikinci grup; Trabzon en son.*
- **B. Şehir başına kaç yapı?** *Öneri: 3. İstanbul'da 9 var ama hepsinde o kadar yapmak işi üç katına çıkarır; sonra eklenebilir.*
- **C. Harita boyu:** *Öneri: en büyük parça normal boyda %25'in altındaysa (İzmir, Van, Çanakkale, Trabzon) yalnızca büyük harita sunulsun.*
- **D. Anıtkabir:** *Öneri: olsun ama sade ve saygılı: turizm parası yazmaz, para ödülü vermez, metni kısa ve ciddi olur. İstersen hiç koymayız.*
- **E. Menü:** *Öneri: tek "Türkiye şehirleri" kartı, İstanbul da içinde.*
- **F. Yapı hakları:** *Öneri: önce eski ve tarihî yapılar; modelleri kendimiz çizeriz. Yakın dönem yapılarını (Anıtkabir, Şehitler Abidesi) ticari bir oyunda göstermenin kuralı yayından önce araştırılır. Bunu henüz araştırmadım.*

## Adımlar (her biri ayrı commit, ayrı birleştirme, tek satırlık kapatma)
1. Altyapı ve İzmir haritası: genel harita üretici, haritaya göre gerçek yer, menü kartı, ikonik yapı yok. ✅ Görevlerin denizsiz haritada denetimi ilk denizsiz şehirle (Ankara) yapılacak.
2. ✅ İzmir'in 3 yapısı (`src/render/izmir.ts`, `docs/gorsel-izmir-yapilar.png`; kapatma `SEHIRLER.yapilar`).
   Kaynaklar: Saat Kulesi yeri Wikidata Q3696052, 1901, mimarı Raymond Charles Péré (Wikipedia); Asansör 1907, 1985'e kadar buharla (Atlas Obscura), koordinatı kaynakta bulunamadı, Karataş'ta yaklaşık; Kadifekale yeri Wikipedia, kuleler ve tuğla kemerli sarnıç visitizmir.org.
3. Ankara haritası ve 3 yapısı. ✅ Harita (alan güneye kaydı: 32.63, 33.03, 39.72; Mogan ve Eymir girsin). ✅ Yapılar.
   - Denizsiz denetimi: `denizsiz` işaretli haritada gemi yolu ve liman yok (dar çay büyük boyda gemi yolu sayılıyordu); fırtına görevi yol yokken çıkmaz; baraja yer var.
   - Normal boyda çay kopmasın diye komşusu su olan köşe de su sayılır (yalnızca `denizsiz`).
   - Bozkır: dağ eteği ormanı seyrek (`dagOrman`).
   - Bulunan eski hata: "Yeni açıldı" haberi o haritada kurulamayan yapıları da sayıyordu; düzeltildi.
   - **Yapıların kaynaklı bilgileri.** Anıtkabir: mozole önde ve arkada 8, yanlarda 14 sütun; 42 basamak; Aslanlı Yol 262 m, 24 aslan; meydan 129 × 84 m; piramit çatılı, tunç mızrak uçlu 10 kule (Atatürk Ansiklopedisi, Wikipedia). Kale: 42 burç, çoğu beş köşeli, 15-20 m arayla; altı mermer ve bazalt, üstü tuğla; en yüksek yeri köşedeki Akkale. Meclis: 22 × 43 m, bodrum üstünde tek kat, Ankara taşı, ikili ve üçlü sivri kemer, iki balkon, ahşap konsollu geniş saçak.
   - **Bizim yorumumuz (kaynakta yok ya da kısaltıldı):** Aslanlı Yol kısaltıldı, yükseklikler biraz büyütüldü; Meclis'in kapı merdiveni, bacaları ve bahçesi, Kale'nin içindeki evlerin yeri temsilî.
   - Anıtkabir (karar D): turistik sayılmaz; para, turist, otel ve alkış yok (`saygi`). Meclis de 1900'de çıkmaz (1920'de açıldı).
4. Kapadokya haritası ve 3 yapısı.
5. Antalya haritası ve 3 yapısı.
6. İkinci grup, yalnızca istersen.

## Üretim bilgisi (taslaktaki alanlar)
Veri: AWS Terrain Tiles (`scripts/istanbul-harita.py` ile aynı kaynak ve atıf). Batı, doğu boylam, güney enlem; kuzey kare alan olacak kadar:
İzmir 26.80, 27.22, 38.27 · Ankara 32.65, 33.05, 39.77 · Antalya 30.42, 30.82, 36.74 · Trabzon 39.52, 39.92, 40.78 · Van 43.00, 43.45, 38.24 · Kapadokya 34.65, 34.95, 38.55 · Bursa 28.90, 29.26, 40.04 · Çanakkale 26.15, 26.65, 39.94.
Yükseklikler abartılı ve sıkıştırılmıştır; deniz olmayan yerde "su seviyesi" haritanın en alçak yeridir.
