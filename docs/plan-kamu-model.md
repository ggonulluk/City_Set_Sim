# İtfaiye, polis ve belediye: daha güzel modeller (SORULAR 313)

Durum: ⏳ itfaiye taslağı hazır, A-E onay bekliyor (2026-12-31). Taslak: `docs/gorsel-itfaiye-taslak.png`, kodu `docs/taslak-kamuModel.ts.txt` (oyuna bağlı değil).

| Model | Bugün (üçgen) | Taslak (üçgen) | Yenilik |
|---|---|---|---|
| İtfaiye | 80 | 2.330 | Üç garaj (ikisi açık, içinde araç), camlı üst kat ve balkon, İTFAİYE tabelası, hortum kurutma kulesi, eğitim merdiveni, sarı çizgili çıkış alanı, yangın musluğu, bayrak |

## Kararlar (öneri)
- **A.** Model taslaktaki gibi.
- **B.** Uzaktan bugünkü sade model (`LOD.bina`), park ve camiyle aynı.
- **C.** Pencereler ve garaj bütün gece ışıklı: itfaiye 24 saat çalışır. Elektrik kesintisinde söner.
- **D.** Araç göreve çıkınca garajdaki yeri boşalsın, dönünce dolsun. Ayrı adım.
- **E.** Sıra: itfaiye, araçların çıkışı, sonra polis taslağı, sonra belediye taslağı. Her biri ayrı kayıt, tek satırla kapanır. 1900 ve kırsal sürümler sonraya.

Korunacaklar: 2 x 2 kare taban, giriş yönü, Yık vurgusu, kapsam renkleri, eski `hizmet-itfaiye@1900` ve `@kirsal` modelleri.
