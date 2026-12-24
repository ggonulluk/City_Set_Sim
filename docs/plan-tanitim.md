# Arayüz tanıtımı (SORULAR 156, 138, 139)

Taslak görsel: `docs/gorsel-tanitim-taslak.png`. **Kararlar A-E önerildiği gibi onaylandı (2026-12-24).**

## Bugün (ilk açılış telefonda ve bilgisayarda baştan oynandı)
- Yaş ve oyun türü seçilir, ardından 🦉 altı adım gösterir: gez, yakınlaş, görev, yol, ev, talep.
- **Telefonda yanlış yönlendiriyor:** "soldaki kart" üstte küçük bir rozet, "sağdaki artı" ⋯ altında gizli, "soldan Ulaşım" altta. Görev rozeti parlarken ekran boyunca uzuyor, kurarken rehber balonu rozeti örtüyor.
- Hizmetler, Peyzaj, Düzenle, üst göstergeler, sağ düğmeler, Şehrim ve Ayarlar hiç tanıtılmıyor.
- Beş akademi dersi menülerin içinde dağınık; çocuk tesadüfen bulur.
- Yükleme ekranı yok: 1,8 MB'lık oyun inene kadar sayfa boş.

## Öneri: tek uzun tur yerine dört küçük parça
1. **Açılış ekranı:** simge, ad ve "Şehrin hazırlanıyor". Yalnızca yükleme sürdükçe görünür, bekletmez.
2. **İlk adımlar (bugünkü öğretici, düzeltilmiş):** yön söylemez, "parlayan düğmeye bas" der; aynı cümle her cihazda doğrudur. Sonunda seçilen türe göre bir cümle:
   - 🎨 Serbest Kur: "Para yok, dilediğini kur."
   - 🪙 Şehir Başkanı: "Üstteki paranı izle, şehrin büyüdükçe kazanırsın."
   - 🧭 Usta Başkan: "Aracı kendin bulursun, malı da sen düşünürsün."
3. **İlk açılışta tek cümle:** Ulaşım, Bölgeler, Hizmetler, Peyzaj ya da Düzenle ilk kez açılınca 🦉 ne işe yaradığını bir kez söyler. "Tamam" ya da "Bir daha gösterme".
4. **🎓 Öğren kartı:** dört kısa tur (göstergeler, kurma menüleri, şehre dokunma, şehirlerim ve ayarlar; her biri 3-4 durak) ve bütün akademi dersleri tek listede, bitenlerde ✓. Yeri: ⚙️ Ayarlar'daki "Öğreticiyi yeniden oyna" düğmesinin yerine ve 🏅 albümün başında.

## Çelişki denetimi
- **Not 101** (menü açılınca ipucu okunmaz): cümle her menüde yalnızca bir kez çıkar; 👉 Götür ile açılan menüde hiç çıkmaz.
- **Haber ve görev:** ilk adımlarda ve turda yeni haber okunmaz, sonra gelir (sakin açılıştaki bekletme kullanılır).
- **Kurma:** ilk açılış cümlesi kurmayı durdurmaz; çocuk öğeye dokununca kendiliğinden kapanır.
- **Eski oyuncular:** şehri olan oyuncuda ilk açılış cümleleri kapalı başlar, Öğren kartından açılabilir.
- **Akademi düğmeleri** menülerde kalır; Öğren kartı aynı dersi açar. O çağda ya da haritada yapılamayan ders soluk görünür ve nedenini söyler.
- **Kayıt:** "gördüm" bilgisi şehre değil cihaza yazılır; geri al ve kayıt dosyası etkilenmez.
- **Ekran kaybından dönüş ve `?demo`:** hiçbir tanıtım açılmaz.

## Adımlar (her biri ayrı main'e)
1. ✅ Açılış ekranı + ilk adımların düzeltilmesi (2026-12-24, `docs/gorsel-ilk-adimlar.png`). Talep çubuğu durağı 3. adımdaki göstergeler turuna taşındı: telefonda çubuklar 📊 altında gizli.
2. ✅ Menülerin ilk açılış cümleleri (2026-12-24, `docs/gorsel-menu-tanit.png`). Öğren kartı gelene kadar cümleler Ayarlar'daki "Öğreticiyi yeniden oyna" ile baştan açılır.
3. ✅ 🎓 Öğren kartı: turlar ve dersler (2026-12-24, `docs/gorsel-ogren.png`).

## Ses
Yaklaşık 25 yeni cümle (6 düzeltme + 3 tür + 5 menü + tur durakları). Yön söyleyen 12 eski cümle silinir. Paket 05'i kaydetmek için bu işin bitmesini beklemek iki kez kayıt yapmayı önler.

## Kararlar
- **A.** Tek uzun tur yerine dört küçük parça. Öneri: evet, 5-8 yaş uzun turu izlemez.
- **B.** Öğretici yön yerine "parlayan düğme" desin. Öneri: evet, telefonda da doğru kalır, kayıt sayısı azalır.
- **C.** Menü cümlesi ilk açılışta kendiliğinden okunsun mu? Öneri: evet, menü başına bir kez.
- **D.** 🎓 Öğren hem Ayarlar'da hem albümde olsun, yeni üst düğme eklenmesin. Öneri: evet, telefon ekranı dolu.
- **E.** "Bir daha gösterme" bütün menü cümlelerini kapatsın. Öneri: evet; Öğren kartından geri açılır.
