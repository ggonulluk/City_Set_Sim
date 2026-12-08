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
Aşama 1 tamam (2 parça):
- Tohumlu arazi (dağ, göl, nehir, orman), izometrik kamera (fare, dokunmatik, klavye), Pages yayını.
- Araçlar: Gez, Yol (L biçimli sürükleme, suda köprü), Ev/Dükkân/Fabrika bölgeleri (dikdörtgen), Yık.
- Büyüme: yola en fazla 3 kare uzaklıktaki bölgelerde talebe göre bina çıkar, seviye atlar (1-3). Talep çubukları HUD'da.
- Araçlar şimdilik yol ağında rastgele dolaşıyor (Aşama 2'de gerçek rotalar ve sıkışma gelecek).
- Bina modelleri kodla üretiliyor (`src/render/buildingView.ts`), tanımlar `src/data/binalar.ts` (cag alanı var).
- Dokunmatik: kurma aracı seçiliyken tek parmak kurar, iki parmak kamerayı oynatır.
- Konsolda `oyun` nesnesi: world, rig, tools, screenOf(i,j). Otomatik ekran görüntüsü testlerinde kullanılıyor.

Sıradaki: Aşama 2. Yol ağı grafı, A* rotalar, ev→iş yolculukları, kapasite ve sıkışma, trafik haritası, cadde/bulvar.

## Kaldığımız yer (2026-12-08)
- Son yayın başarılı: https://ggonulluk.github.io/City_Set_Sim/ (commit 173c0cf)
- Kullanıcının tablette denemesi bekleniyor: yol çizerken yanlışlıkla kaydırma oluyor mu, iki parmak kurmayı temiz iptal ediyor mu, FPS (`?debug`).
- Bir sonraki oturumda önce bu geri bildirimi sor, sonra Aşama 2'ye (trafik) başla.
- Kullanıcı ara ara ekran görüntüsü görmek istiyor: Playwright ile görüntü alıp gönder (oyun konsolundaki `oyun.screenOf` ile fare sürüklemesi yapılabilir).
- Çağ sistemi (1900 → günümüz → gelecek) Aşama 4b olarak planlandı (TASARIM.md).
