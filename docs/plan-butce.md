# Bütçe dengesi ve aylık rapor (Not 142 + 144)

Taslak görsel: `docs/gorsel-butce-taslak.png` (sayılar örnek).

## Bugün (ölçüldü, 2026-12-20)
- **Gelir:** vergi binanın *kapasitesinden* hesaplanıyor: ev kişi başına 2, dükkân ve fabrika iş başına 3, vergi kademesiyle çarpılıyor (`budgetPerDay`). Evde gerçekten oturan, fabrikada çalışan ya da dükkândan alışveriş yapan kişi sayısı hesaba girmiyor. Ek gelirler: turizm, kargo, gemi, uçuş, gişe.
- **Gider:** hizmet binası bakımı (okul 150, hastane 300, itfaiye ve polis 150, belediye 200 …) ve yol karesi başına 0,5.
- **Başlangıç:** 10.000 para. Bölge boyamak bedava. Para eksiye düşünce günde bir kez 1.000'e tamamlanıyor (iflas yok).
- Ölçümler (düz harita, görev ödülleri kapalı):

| Durum | Nüfus | Gelir/gün | Gider/gün | Net/gün |
|---|---|---|---|---|
| Yalnızca ev + 6 hizmet (iş yok) | 80'de duruyor | 160 | 618 | **−458**: para her saat azalıyor |
| Dengeli ilk şehir (ev, dükkân, fabrika, 7 hizmet) | 328 | 1.505 | 715 | +790 |
| Deneme şehri (57 hizmet) | 3.276 | 22.783 | 6.138 | **+16.645**: çok zengin (turizm 7.821) |

## Sorunlar
1. **Gelir gerçek hayata bağlı değil.** İşçisi olmayan fabrika da, müşterisi olmayan dükkân da vergi veriyor. Çocuk "para nereden geliyor?" sorusunun cevabını göremiyor.
2. **Başlangıç kırılgan, nedeni görünmüyor.** Yalnız ev kuran şehirde evler iş bulamadığı için büyümüyor. Gelir duruyor ama hizmet bakımı sürüyor. Bütçe kartı yalnızca sayıları gösteriyor, "evler iş bekliyor" demiyor. Kullanıcının yaşadığı tam olarak bu.
3. **İleride oyun çok kolay.** Büyük şehir günde on binlerce kazanıyor; para kararları önemini yitiriyor.
4. **Geçmiş yok.** Ne arttı, ne azaldı, görülmüyor (Not 142).

## Öneri

### 1. Aylık rapor (Not 142)
- Sim her ay kalemleri toplar: `world.butceGecmis`, son 12 ay. Kayda girer: ay başına 10-15 sayı, çok küçük.
- Bütçe kartında **📊 Aylık rapor**:
  - gelir ve gider kalemleri için yatay çubuklar (en büyükten küçüğe);
  - son 12 ayın net sütunları (yeşil artı, kırmızı eksi);
  - en büyük gelir ve en büyük gider için tek cümle.
- Ay dönünce küçük bir 📊 noktası görünür (Şehir Günlüğü gibi).
- Okunan cümleler sayısız ve sabit: "En büyük gelirin çalışanlardan." gibi.
- Önce bu adım gelir, çünkü dengeyi değiştirmeden önce ölçmeliyiz; çocuk da değişikliğin etkisini görür.

### 2. Vergi üç anlaşılır kalemden gelsin (Not 144)
- **👷 Çalışanların vergisi:** işi olan kişi başına. Çalışan = nüfus ile iş sayısının küçüğü. İşsiz kişi çok az verir.
- **🏭 İş yeri vergisi:** dolu iş başına. Fabrika ve dükkân işçi bulduğu kadar vergi verir.
- **🛍️ Alışveriş vergisi:** dükkânlar nüfusun alışverişinden pay alır. Satış = nüfusun harcaması ile dükkân kapasitesinin küçüğü; çok dükkân, az ev = az satış.
- Vergi kademesi (düşük, normal, yüksek) üçünü birden çarpar. Talebe etkisi aynı kalır.
- Turizm, kargo, gemi, uçuş, gişe olduğu gibi kalır.
- **Sonuç:** ev, iş ve dükkân birbirine gerçekten bağlanır. Çocuk "fabrika kurdum, çalışan geldi, para arttı" zincirini görür.

### 3. Başlangıç kolaylığı ve uyarı
- **🌱 Küçük kasaba indirimi:** nüfus 200'e kadar hizmet bakımının yarısını belediye karşılar. İndirim 200'den 500'e doğru yavaşça kalkar. Kartta tek satır olarak görünür.
- **Neden cümlesi:** net birkaç oyun saati eksideyse bütçe kartında ve bir kez haber olarak en büyük neden söylenir:
  - "Evler iş bekliyor: işi olmayan vergi veremez. Dükkân ya da fabrika bölgesi boya."
  - "Fabrikalar çalışan bekliyor: ev bölgesi boya."
  - "Hizmet bakımı gelirden büyük: şehir büyüyene kadar yeni hizmeti bekle."
- Eksiye düşünce gelen destek (iflas yok) kalır.

### 4. Denge ayarı (testlerle)
- Hedef aralıklar:
  - yalnız ev ve birkaç hizmet: hafif eksi, uyarı çıkar;
  - dengeli ilk şehir: +300 ile +900 arası;
  - 1.000 kişilik orta şehir: +1.000 ile +2.000 arası (ekonomi dosyasındaki eski hedef);
  - deneme şehri: bugünkü +16.645 yerine aşağı yukarı +4.000 ile +7.000 arası.
- Ayar düğmeleri: vergi oranları, turizmin azalan getirisi, büyük hizmetlerin bakımı.
- `tests/butce-denge.test.ts`: yukarıdaki üç senaryo aralık içinde kalmalı (bekçi test).

## Performans
- Yeni vergi hesabı zaten dolaşılan bina döngüsünde yapılır; ek tarama yok.
- Rapor ayda bir toplanır. Kart yalnızca açıkken çizilir.

## Kararlar (kullanıcı)
**2026-12-20: dördü de önerildiği gibi onaylandı** (üç kalemli vergi; küçük kasaba indirimi + neden cümlesi; büyük şehir hedef aralığa; sıra: aylık rapor → vergi + indirim + neden → denge ayarı ve bekçi testleri).

- A. Vergi modeli: **üç kalem: çalışan, iş yeri, alışveriş** (öneri) / kapasite modeli kalsın, yalnızca rakamlar ayarlansın.
- B. Başlangıç kolaylığı: **küçük kasaba bakım indirimi + neden cümlesi** (öneri) / başlangıç parasını artır / ikisi birden.
- C. Büyük şehir zenginliği: **hedef aralığa indir** (öneri) / dokunma.
- D. Sıra (her adım ayrı main'e):
  1. aylık rapor;
  2. üç kalemli vergi, küçük kasaba indirimi, neden cümlesi;
  3. denge ayarı ve bekçi testleri.

## Yapılanlar
- **1. adım (aylık rapor):** 2026-12-20, main'de (6550dd7).
- **2. adım (üç kalemli vergi, indirim, neden, vergi→refah):** 2026-12-20. `EKONOMI.vergi` (`calisan 2, issiz 0,3, ticaret 2, sanayi 2, musteri 3, alisveris 1`), `EKONOMI.indirim`, saf `sim/vergi.ts` (`vergiKalemleri`, `kasabaIndirimi`, `butceNedeni`, `ButceGun`), `BUTCE_NEDEN` (data/butceRapor.ts), `REFAH.vergi`; `tests/vergi.test.ts`, `docs/gorsel-vergi-kalem.png`.

| Durum | Önce net/gün | Sonra net/gün |
|---|---|---|
| Yalnız ev + 6 hizmet (nüfus 80) | −410 | −223, neden “Evler iş bekliyor” |
| Dengeli ilk şehir (nüfus 220) | +377 | +589 (indirim 243) |
| Deneme şehri (3.276) | +16.645 | +16.486 (3. adımda hedef aralığa) |
- **3. adım (denge ayarı):** 2026-12-20. `EKONOMI.vergi` calisan 1,4 / issiz 0,2 / ticaret ve sanayi 1,25 / alisveris 0,6; `EKONOMI.indirim` 250 → 600, %60; `TURIZM.gelirCarpan` 0,4 (turist sayısı değişmez); bakım lunapark 400, stadyum 400, kayak 320, avm 280, konser 200, müze 160. Bekçi `tests/butce-denge.test.ts`; ölçüm betiği scratchpad `olcum-denge.test.ts.txt`; `docs/gorsel-butce-denge.png`.

| Durum | 2. adımdan sonra | 3. adımdan sonra | Hedef |
|---|---|---|---|
| Yalnız ev + 6 hizmet | −223 | −198 | hafif eksi + neden |
| Dengeli ilk şehir | +589 | +342 | +300..+900 |
| 1.000 kişilik orta şehir (14 hizmet) | +3.062 | +1.418 | +1.000..+2.000 |
| Deneme şehri | +16.486 | +6.363 | +4.000..+7.000 |

Bütçe planı tamamlandı. Sonraki konu: borç (kredi) fikri, SORULAR 150.
