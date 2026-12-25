# Sürüş görevleri planı (SORULAR 222)

Kullanıcı fikri: bonus olarak bisikletle gezme; yön tuşlarıyla ya da dokunarak, bir amaç için. Beğenilirse okul servisi ve boğaz turu.
Taslak: `docs/gorsel-surus-taslak.png` (betik scratchpad `surus-taslak.cjs`).
Durum: A-E kararları onaylandı (2026-12-25). 1. adım yapıldı, `docs/gorsel-bisiklet.png`; kullanıcı denemesi bekleniyor.

## Nasıl oynanır (bisiklet)
1. Şart sağlanınca 🚲 düğmesi açılır, bir kez haber verilir. Sürüş kendiliğinden başlamaz.
2. Görev kartı üç yer gösterir (park, kütüphane, kafe gibi). Sırayı çocuk seçer.
3. Bisikletli yolda kendisi ilerler. Kavşağa gelince oklar çıkar, çocuk seçene kadar bekler.
4. Klavyede yön tuşu (ekrandaki yöne göre), dokunmatikte oka ya da gidilecek yere dokunma. Karakterden parmakla çekmek de aynı işi yapar.
5. Üç yer bitince kutlama. "Bırak" ya da Esc her an çıkarır; ceza yok.

## Ölçüm (2026-12-25, 60 deneme)
| Şehir | Üç yer turu, ortanca (10 turdan 9'u en çok) | Seçim yapılan kavşak | Servis: 4 ev + okul |
|---|---|---|---|
| Deneme şehri | 37 kare (53) | 8 | 54 kare (64) |
| Görev Merkezi şehri | 52 kare (73) | 8 | 80 kare (108) |

Sürüş hızı 1 kare/sn oldu (öteki bisikletliler 0,85); üç yer turu ortanca 37-52 saniye, seçim beklemeleri hariç. 1-2 dakika hedefine uyuyor.
Taslakta yüksek binalar bisikletliyi örttü; oyundaki 🏢 bina gizleme sürüşte kendiliğinden açılınca yol görünüyor.

## Adımlar (her biri ayrı commit, ayrı birleştirme)
1. ✅ Sürüş altyapısı ve bisiklet: tek görev, "Üç yeri gez".
2. Kullanıcı denemesinden sonra ikinci bisiklet görevi (mektup götür).
3. Okul servisi: dört duraktan çocukları topla, okula bırak.
4. Boğaz turu: su üzerinde serbest rota, yalnızca uygun haritalar.

3 ve 4, 1. adım beğenilmezse yapılmaz.

## Geri alınabilirlik
- Kod ayrı dosyalarda durur (`data/surus.ts`, `sim/surus.ts`, `render/surusView.ts`); var olan dosyalara yalnızca çağrı satırları eklenir.
- `SURUS.acik: false` özelliği kapatır. Test, kapalıyken yön tuşlarının ve dokunuşun eskisi gibi çalıştığını denetler.
- 1. adımda kayda yeni alan yazılmaz; kaldırılırsa kayıtlı şehirler etkilenmez.

## Çelişki denetimi
- **Yön tuşları:** bugün haritayı kaydırır. Yalnızca sürüşte görev değiştirir; WASD hep haritayı kaydırır.
- **Dokunma:** sürükleme haritayı kaydırmaya devam eder; yalnızca bisikletlinin üstünden başlayan çekme sürüşe sayılır.
- **Takip modu ve 📍:** ikisi de kamerayı ister. Sürüş başlayınca takip biter; haritayı kaydırınca kamera bırakır, "Bisiklete dön" düğmesi çıkar.
- **🏢 bina gizleme:** çocuğun kendi ayarı saklanır, sürüş bitince geri gelir.
- **Kurma araçları:** araç seçilince sürüş biter. Yol yıkılırsa sürüş bir cümleyle biter.
- **Olay, görev, haber:** sürüşte görev ve haber sesi susar, balon yine görünür; ihtiyaç balonları gizlenir (gezilecek yerlerle karışıyordu); olaylar kendi kendine çözülmeye devam eder.
- **Duraklatma:** ⏸ iken bisiklet de durur; ⏩ bisikleti hızlandırmaz.
- **Ders, tanıtım, Görev Merkezi:** bunlar sürerken 🚲 düğmesi çıkmaz.
- **Trafik:** bisikletli yalnızca görüntüdür, arabaları yavaşlatmaz ve kazaya karışmaz. Otoyola ve tünele girmez, tek yönün tersine gitmez, kırmızı ışıkta kendiliğinden durur. Beklerken yaya düğmesine basar: etkisi karşıya geçen bir yaya kadar.
- **Ses:** kart cümleleri paket 07'ye girer.

## Kararlar
- **A. Kontrol:** kendisi ilerlesin, çocuk kavşakta yön seçsin. (Seçenek: tuşa basılı tutunca gitsin; telefonda yorucu.)
- **B. Nasıl kazanılır:** en az 20 kare bisiklet yolu ve yola bağlı üç gezi yeri. Bisiklet yolu yapmanın da bir ödülü olur.
- **C. Ödül:** kutlama ve gezilen yerlerin çevresinde kısa süreli mutluluk; para yok, yoksa kasayı doldurma yolu olur.
- **D. Süre:** süre sayacı ve kaybetme yok.
- **E. Sıra:** yalnızca 1. adım yapılır, denenir, sonra ötekilere karar verilir.
