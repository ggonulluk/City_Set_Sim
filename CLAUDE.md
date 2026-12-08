# Minik Şehir: proje özeti (yapay zekâ oturumları için)

6-10 yaş için tarayıcıda çalışan, izometrik, sakin bir şehir kurma simülasyonu.
Ayrıntılı tasarım, yol haritası ve kararlar: `docs/TASARIM.md`. İşe başlamadan önce onu oku.

## Temel kurallar
- Dil: Türkçe arayüz. Oyun metinleri `src/data/` altında tek dosyada tutulur.
- Hedef: bilgisayar ve tablet (dokunmatik). Performans bütçesi TASARIM.md bölüm 6.5'te.
- Mimari: `src/sim/` Three.js'i asla import etmez. Görüntü (`src/render/`) yalnızca durumu okur.
- Rastgelelik daima tohumlu RNG ile sağlanır, `Math.random` kullanılmaz.
- Olaylar çocuk dostudur: kimse zarar görmez ve dil yapıcıdır.
- Yeni kararlar TASARIM.md'deki Karar Günlüğü'ne, yeni fikirler "Sonra" listesine yazılır.
- Oturum sonunda iş GitHub'a gönderilir (bulut ortamı geçicidir).

## Komutlar
- `npm run dev`: geliştirme sunucusu
- `npm test`: simülasyon testleri (Vitest)
- `npm run build`: tür denetimi ve yayın paketi (`dist/`)
- `main` dalına her gönderimde GitHub Actions testleri çalıştırıp GitHub Pages'e yayınlar.
- Hata ayıklama paneli: adrese `?debug` ekle ya da ` tuşuna bas. Belirli harita: `?harita=42`.

## Mevcut durum
Aşama 1, 1. parça tamam: proje iskeleti, tohumlu arazi (dağ, göl, nehir, orman), izometrik kamera (fare, dokunmatik, klavye), Pages yayını.
Sıradaki: Aşama 1, 2. parça. Yol çizme, bölge boyama, binaların belirmesi, basit araçlar. Dokunmatikte tek parmak şu an kaydırma yapıyor; kurma moduna geçince tek parmak kurma, iki parmak kamera olacak.
