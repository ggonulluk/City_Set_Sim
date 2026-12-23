# Belediye kredisi (SORULAR 150)

Taslak görsel: `docs/gorsel-kampanya-kredi-taslak.png` (sayılar örnek). Kararlar 2026-12-22 önerildiği gibi onaylandı; her adım ayrı ayrı main’e.

## Bugün
- Kasa eksiye düşünce günde bir kez belediye desteği kasayı 1.000'e tamamlar. Geri ödenmez, sınırı yok.
- Yani eksiye düşmenin sonucu yok; bütçe kartı yalnızca nedeni söylüyor (`BUTCE_NEDEN`).
- Hedef gelirler (`plan-butce.md`): ilk dengeli şehir ayda +300..+900, 1.000 kişilik şehir +1.000..+2.000 (oyunda bir gün bir ay).

## Çocuk ne öğrenmeli?
1. Kredi hediye değildir, geri ödenir ve biraz fazlası ödenir.
2. Kredi bir *yatırım* içindir; her ay eksi veren bütçeyi düzeltmez.

## Öneri

| | 🌱 Küçük kredi | 🏗️ Büyük kredi |
|---|---|---|
| Alınan | 3.000 | 10.000 |
| Aylık taksit | 330 × 10 ay | 900 × 12 ay |
| Toplam ödenen | 3.300 | 10.800 |
| Koşul | belediye binası | belediye binası, 500 nüfus |

- **Aynı anda tek kredi.** Yanlış kararın etkisi sınırlı kalır.
- **Taksit aylık kazancın yarısını geçemez.** Geçerse banka "taksit sana ağır gelir" der. Bütçe eksideyse kredi yerine "önce nedenini çözelim" cümlesi ve nedeni çıkar.
- **Ödeyemezse ceza yok:** taksit bir ay ertelenir, tutar büyümez.
- **Erken ödeme:** kalan ana para ödenir, fazlası silinir.
- Bütçe kartında "🏦 Kredi" satırı ve kalan taksit noktaları; aylık raporda ayrı kalem.
- Yalnızca bütçeli oyunda. Okunan cümleler sayısız.

### Eksiye düşmenin sonucu
- **Arcade yardımda** bugünkü gibi: destek hediyedir.
- **Sim yardımda** bir yılda ilk iki destek hediye, sonrakiler geri ödenen küçük krediye döner. Oyun yine bitmez.

## Adımlar
1. `EKONOMI.kredi` + `sim/kredi.ts` (saf), kayıt, testler (denge bekçisi krediyle de koşar).
2. Bütçe kartı ve rapor kalemi.
3. Sim yardımında destek kuralı.

## Kararlar
- **A.** İki sabit kredi mi, serbest tutar mı? Öneri: iki sabit; karar vermesi kolay.
- **B.** Fazla ödeme olsun mu? Öneri: evet, küçük (%8-10) ve kartta açıkça yazılı. Adı "faiz" değil "teşekkür payı".
- **C.** Sim yardımında destek krediye dönsün mü? Öneri: evet.

**1. ve 2. adım yapıldı (2026-12-23).** `data/kredi.ts` (`KREDI`, `KREDI_METIN`), saf `sim/kredi.ts`, `world.kredi/krediNeden/krediAl/krediKapat` (kayıtta `kredi`), bütçe kartında 🏦 bölümü, rapor kalemleri `kredi` ve `taksit`; `tests/kredi.test.ts`. Plandan farkı: sayılar `EKONOMI` yerine `data/kredi.ts`te. Denge bekçisi krediyle ayrıca koşmuyor: kredi günlük gelir ve gideri değiştirmiyor, toplam maliyeti (küçük kredide 300) kendi testinde ölçülüyor.

Bilinen sonuç: küçük kredi için aylık kazanç en az 660 olmalı. İlk dengeli şehir +300..+900 kazandığından, küçük şehirlerin bir kısmı krediyi hemen alamaz.

**3. adım yapıldı (2026-12-23), plan bitti.** Saf `destekTuru`, `KREDI.hediyeDestek/azDestek`, `world.destekVer`, `destekYil/destekSayi/destekGun` (kayıtta `destek`). Planda yazmayan durum: kredi sürerken kasa yine boşalırsa ikinci kredi açılmaz, kasa 300'e tamamlanır. İlk denemede 0'a tamamlanıyordu; ölçümde sürekli eksi veren şehir kilitlendi (yıkım bile para ister). Aynı haber, bir taksit ödenene kadar yinelenmez.
