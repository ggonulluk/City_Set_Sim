# Yaş aralığı seçimi (SORULAR 164)

Taslak görsel: `docs/gorsel-yas-taslak.png`. **Kararlar A-E önerildiği gibi onaylandı (2026-12-23).**

## Bugün
- Hedef yaş 6-10. Olaylar tek listeden seçiliyor (23 tür, 22'si kendiliğinden çıkar); hepsi küçük yaşa uygun.
- Zorluğu tek ayar değiştiriyor: Yardım (🕹️ Arcade / 🧭 Sim). Sim'de araç gösterilmez, bazı kurallar sıkılaşır (ham madde, çağ geçişi, destek).
- Yani zorluk ayarı var, **konu ayarı yok**: Sim oynayan 12 yaşındaki de ağaçtaki balonu görüyor.

## Öneri: yaş konuyu, Yardım zorluğu belirler
Yaş seçimi olayları süzer ve Yardım ile oyun türünün *başlangıç* değerini koyar; oyuncu ikisini sonra ayrıca değiştirebilir.

| | 🧸 5-8 | 🚲 9-11 | 🏙️ 12+ |
|---|---|---|---|
| Olaylar | bugünkü listenin aynısı | bugünkü + 2 yeni | en küçük 5 olay çıkmaz, 6 yeni gelir |
| Yardım (başlangıç) | Arcade | Arcade | Sim |
| Yeni şehirde seçili gelen | 🎨 Serbest | 🪙 Bütçeli | 🪙 Bütçeli |
| Görevler | bugünkü | bugünkü | bugünkü + yönetici görevleri (3. adım) |

Yaş kümeleri 5-8, 9-11, 12+: senin yazdığında 12 iki kümede birden geçiyordu.

**12+'da çıkmayanlar:** ağaçtaki balon, teldeki uçurtma, kaçan top, limonata tezgâhı, ördek ailesi. Kedi, komşu, gönüllü, yangın, arıza her yaşta kalır.

### Yeni olaylar

| Olay | Yaş | Kim çözer | Çözülünceye kadar etkisi |
|---|---|---|---|
| 👛 Kayıp cüzdan | 9+ | 🚓 polis | yok |
| 🔦 Mahallede elektrik kesintisi | 9+ | 🛠️ tamirci | o evlerin ışığı söner |
| 🏪 Dükkânda hırsızlık | 12+ | 🚓 polis | dükkân kapalı, vergi vermez |
| 🚗 Trafik kazası | 12+ | 🛠️ çekici | o yolda bir şerit kapanır, kuyruk olur |
| 🏭 Fabrikada duman | 12+ | 🚒 itfaiye | fabrika durur |
| 📱 Dolandırıcı mesajı | 12+ | dokunup uyarırsın | yok; "şifreni kimseyle paylaşma" öğretir |

Asıl fark metinde değil **etkide**: 12+ olayı çözülene kadar şehirde bir şeyi durdurur, karakolun yeri önem kazanır.

### "Kimse zarar görmez" kuralı kalır
- Yaralı, silah, kan, ölüm, kovalamaca yok; hiçbir yaşta.
- Hırsızlık: hırsız gösterilmez ve tarif edilmez. "Polis eşyaları buldu, dükkân yeniden açıldı."
- Kaza: "İki araba çarpıştı, herkes iyi. Çekici gelene kadar yol dar."
- Ceza yok: çözülmezse biraz sonra kendiliğinden geçer (bugünkü kural).

### Seçim nerede
- İlk açılışta bir kez sorulur, ⚙️ Ayarlar'dan değişir. 12+ seçilirken ebeveyn sorusu çıkar.
- Şimdiki oyuncularda, seçene kadar **hiçbir şey değişmez** (5-8 listesi bugünkü liste).
- Yaş yalnızca o cihazda ve küme olarak saklanır; ad ya da doğum tarihi sorulmaz, hiçbir yere gönderilmez.

### Seslendirme
Aynı cümlenin yaşa göre ayrı yazılmasını önermem: kayıt yükünü katlar, küçüklerin cümlesi büyüğe de anlaşılır. Yeni kayıt kabaca 35 cümle (6 olay × 4-5 cümle, seçim ekranı); yönetici görevleriyle biraz artar.

## Adımlar (her biri ayrı main'e)
1. Yaş seçimi, Ayarlar satırı, olay süzgeci, başlangıç değerleri, testler. Tek başına da görünür: 12+'da küçük olaylar kalkar.
2. Altı yeni olay ve etkileri. En riskli parça trafik kazası: şerit kapatma kavşak tıkanıklığını artırabilir, önce/sonra ölçülecek. **Yapıldı:** şerit kapatmak yerine kazanın olduğu yol karesi yavaşlar; simgeler 🏪→🔓, 🚗→🚧, 🏭→💨 (oyunda başka anlamları var).
3. 12+ yönetici görevleri: örneğin "bütçen üst üste birkaç ay artıda kalsın", "trafik akıcı kalsın", "her evin yakınında durak olsun".

Sonra arayüz tanıtımı (SORULAR 156): ayarları da anlatacağı için bu iş bitince yapılmalı. Görev koordinasyon modu (SORULAR 160) 12+ için doğal bir devam.

## Kararlar
- **A.** Yaş konuyu, Yardım zorluğu mu belirlesin? Öneri: evet, ayrı kalsın; yaş yalnızca başlangıç değerini koyar.
- **B.** Kümeler 5-8, 9-11, 12+ olsun mu? Öneri: evet.
- **C.** "Kimse zarar görmez" 12+'da da sürsün mü? Öneri: evet, yukarıdaki sınırlarla.
- **D.** 12+ için ebeveyn sorusu olsun mu? Öneri: evet, bir kez.
- **E.** Cümleler yaşa göre ayrı yazılsın mı? Öneri: hayır.

**1. adım yapıldı (2026-12-23).** `data/yas.ts`, `olayUygun`, `events.yas`, `loadYas/saveYas`. Başlangıç değeri kuralı: oyuncu Yardım'ı kendisi hiç seçmediyse yaşınki geçerli, seçtiyse onunki kalır. Kaydı olan oyuncuya soru ekranı açılmaz; başlangıç kartının altında "Yaşını seç" düğmesi durur.
