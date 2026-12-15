# Seslendirme: kendi kayıtlarını oyuna koymak

Oyun konuşurken önce kayıtlı ses dosyasına bakar. Dosya yoksa tarayıcının Türkçe sesiyle okur.
Yani kayıtları azar azar ekleyebilirsin; eksik cümleler yine okunur.

## Adımlar
0. Excel isteyen için: `docs/seslendirme/konusmalar.xlsx` (yalnızca kaydı eksikler: `konusmalar-eksik.xlsx`, `python3 scripts/konusma-excel.py --eksik`); yalnızca yeni geliştirmenin, daha önce verilmemiş eksikleri: `konusmalar-yeni-<etiket>.xlsx` (`python3 scripts/konusma-excel.py --yeni <etiket>`, verilenler `verilen.txt`te) (Nasıl, Seslendirme, Kayda uygun değil sayfaları). Yenilemek için `npm run konusma` sonra `python3 scripts/konusma-excel.py` (openpyxl gerekir).
1. `docs/seslendirme/konusmalar.csv` dosyasını Excel'de ya da Google E-Tablolar'da aç. Sütunlar:
   - **durum**: `eksik` ya da `kayitli`
   - **dosya**: kaydın dosya adı. Aynen bu ad ile kaydet (uzantı .mp3; .ogg, .m4a, .wav da olur, ad aynı kalsın)
   - **metin**: okunacak cümle (emojiler çıkarılmış, para ve yüzde okunur hâlde)
   - **konusmaci**: `rehber` (oyunun anlatıcısı) ya da `haber` (haber spikeri: olaylar, maç). İki ayrı ses olabilir
   - **yer**: metnin koddaki yeri (bilgi için)
2. Cümleleri seslendir. Öneri: mono, 44.1 kHz ya da 48 kHz, cümle başında ve sonunda en çok 0,2 sn sessizlik, mp3 96-128 kbps.
3. Dosyaları `src/ses/konusma/` klasörüne koy. Kodla birlikte gönder (ya da bana ver, ben koyarım).
4. `npm run konusma` çalıştır: liste yenilenir, kaç kaydın tamam olduğu ve eskiyen kayıtlar yazılır.

## Kurallar
- **Dosya adındaki son 6 harf** (`_la8y3u` gibi) cümlenin parmak izidir. Oyun dosyayı bununla bulur.
  Metin değişirse iz değişir: eski kayıt kendiliğinden kullanılmaz (yanlış cümle okunmaz), liste onu "eskimiş" diye gösterir.
- **Birleşik cümleler**: oyun bazen iki metni art arda söyler ("Bank." + ipucu, "Yeni görev:" + görev). Parçaların hepsi kayıtlıysa sırayla çalar.
  Bir parça bile eksikse o konuşmanın tamamı tarayıcı sesiyle okunur (yarı kayıt yarı tarayıcı sesi karışmasın).
- **Sayı ya da ad içeren cümleler** (ör. "Otoparktaki 12 araba eve dönüyor") kayda uygun değil. Listesi `degisken.txt` dosyasında.
  Kayıtlı olmasını istediklerini söyle, sayısız sabit cümleye çeviririm.
- Fiyat eklenmiş ipuçları (bütçeli oyunda "... · 🪙15") sayı içerdiği için tarayıcı sesiyle okunur.
- Yapay zekâ ses servisi kullanıyorsan, üretilen sesin yayımlanan bir oyunda kullanılmasına (ticari kullanım) izin verdiğini kontrol et.
