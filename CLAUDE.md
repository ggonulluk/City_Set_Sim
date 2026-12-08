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

## Mevcut durum
Aşama 0: belgeler hazır. Sıradaki adım: Aşama 1 (temel ve arazi).
