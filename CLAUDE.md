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
- Kullanıcının `NOT:` ile başlayan mesajları `docs/SORULAR.md` dosyasına numaralanarak eklenir; iş bölünmez, sonra toplu bakılır.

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
- Bina modelleri kodla üretiliyor (`src/render/buildingView.ts`), tanımlar `src/data/binalar.ts` (cag alanı var).
- Dokunmatik: kurma aracı seçiliyken tek parmak kurar, iki parmak kamerayı oynatır.
- Konsolda `oyun` nesnesi: world, rig, tools, screenOf(i,j). Otomatik ekran görüntüsü testlerinde kullanılıyor.

Aşama 2, 1. parça tamam (trafik):
- Yol türleri `src/data/yollar.ts`: Sokak / Cadde / Bulvar (hız, kapasite, şerit). Üstüne çizince yükseltilir.
- `src/sim/traffic.ts`: ev↔iş yolculukları, A* (`pathfind.ts`, maliyet = süre × doluluk), şerit kuyrukları, kare doluluğu (load), yayalar.
- Ölçütler: `delayRatio` (gerçek/ideal süre) → `score` → ev talebi cezası; `avgTripTime` (karşılaştırma testleri bununla).
- Test: tek sokak sıkışır; alternatif yol ve bulvar yolculuk süresini belirgin düşürür (tests/traffic.test.ts).
- Arayüz: yol türü seçici, 🚦 trafik haritası, trafik yüzü (🙂😐😣).

Aşama 2, 2. parça tamam (kavşaklar ve eğim):
- Kavşak düzeni `world.junctions`: Yol ver (varsayılan, çapraz yön boşsa geç), Işık (8 sn döngü, arada herkese kırmızı), Göbek (aynı anda 3 araç). Ayarlar `KAVSAK` (data/yollar.ts).
- Kavşak aracı (🚦) + alt seçici; trafik haritası düğmesi 🗺️ oldu. Görsel: `render/junctionView.ts`.
- Yol yapılınca enine eğim düzlenir (`levelRoads`), `version.terrain` artar, arazi/yol/bina yeniden çizilir.
- Test ölçütü: aynı sürede tamamlanan yolculuk sayısı (`tripsDone`). Yoğun kavşakta ışık ≈ 2.3×, göbek ≈ 1.9× dur-bak-geç.
- Tek yön ertelendi (şimdiki modelde oyuna katkısı az).

Ara adım tamam (kayıt, harita türleri, performans):
- `World.toSave()` / `World.fromSave()` (`src/sim/save.ts` biçim, `SAVE_VERSION`). Arazi tohum + harita türünden üretilir, üzerine değişiklikler uygulanır. Biçim değişirse sürümü artır ve dönüştürücü yaz.
- `src/ui/storage.ts` (localStorage yuvaları: oto, 1-3), `src/ui/menu.ts` (📁 Şehrim paneli). Açılışta otomatik kayıt yüklenir.
- Harita türleri `src/data/haritalar.ts`. Adres: `?harita=42&tur=ada` (sonra adresten silinir).
- Performans: gölge haritası yalnızca değişince (`shadowKey`, main.ts); `AutoQuality` (render/quality.ts); `?kalite=yuksek` ekran görüntüsü testleri için. `tests/perf.test.ts` bekçi.

Geliştirme kolaylığı: **Deneme şehri** (`src/sim/demo.ts`, `buildDemoCity()`): her öğeden biraz kurulu hazır şehir. Menüde 🧪 kartı ya da adreste `?demo`. Yeni özellik eklenince demo şehre de eklenir (`tests/demo.test.ts` her öğenin varlığını denetler). **Yayın öncesi menüden kaldırılacak.**

Aşama 3/1 temel tamam (gün döngüsü): `world.hour`/`world.day` (tikten), `src/data/zaman.ts` (ETKINLIK, dilim), `Traffic.tripFor` ve amaçlı yayalar (`spawnWalker`), `src/render/daylight.ts`, pencere ışığı `buildingView` onBeforeCompile ('glow' özniteliği GeoBuilder'da). Hız: ⏸ ▶ ⏩, `oyun.setHour(h)`.

Sıradaki: Aşama 3 (şehir yaşamı, hizmetler ve olaylar). Notlar 3-5 kullanıcıyla değerlendirildi (docs/SORULAR.md). Sıra TASARIM.md'de: önce saat, gün döngüsü ve amaçlı yayalar.

## Kaldığımız yer (2026-12-08, otonom çalışma)
- Kullanıcı uyurken Aşama 3 adımları sırayla geliştiriliyor. Dal: `asama-3` (main'e kullanıcı onayıyla birleştirilecek; main'e push etme).
- Saatlik zamanlanmış görev Aşama 3 bitince silindi.
- Bitenler: 1a (gün döngüsü), 1b (araç türleri, yük, şehir dışı), 2 (çok kareli altyapı, garaj, patika), 3 (hizmetler, kapsama, ihtiyaç simgeleri: `src/data/hizmetler.ts`, `render/iconView.ts`), 4 (su ve elektrik kapasitesi: `world.supply`, `hasSupply`, HUD göstergesi), 5 temel (olaylar: `world.events`, görev araçları `traffic.dispatch`, dokununca yardım `input.onTap`, haber balonu `hud.say`).
6 (otogar, lunapark, stadyum, maç akşamı: `traffic.matchOn`).
- 5b (arıza, deprem `events.quake()`, tamir aracı) ve 5c (okul servisi, belediye otobüsü, çöp, mikser: `traffic.spawnRoutine`) de bitti. Aşama 3 tamam.
- Kullanıcı "sırayla" dedi: Aşama 3b temel de bitti (✏️ harita atölyesi: `sim/mapEdit.ts`, `ui/editTool.ts`, `?atolye`, kayıt v3). Aşama 4a (para, bütçe, vergi, mod seçimi: `data/ekonomi.ts`, `world.pay/budgetPerDay`, kayıt v4) bitti. 4b kilit açma (`KILITLER`, `world.rekor`, `isUnlocked`, HUD 🔒 rozetleri) bitti. 4c görevler (`data/gorevler.ts`, `world.missions`, HUD görev kartı) bitti. Sıradaki: TASARIM.md'deki Aşama 4b (çağlar) önerisi: büyük tasarım değişikliği, kullanıcıya sorulmalı. main'e birleştirme kullanıcı denemesinden sonra.
- 2026-12-09: kullanıcı onayıyla `asama-3` main'e birleştirildi (Aşama 4 yayında). Yeni dal `ses-ogut`: sesler (`src/audio/sound.ts`, 🔊 paneli `ui/soundPanel.ts`), yürüme payı (`traffic.walkShare`), trafik danışmanı (`sim/advisor.ts`, `ui/advisorPanel.ts`, 🚗 yüzüne dokun); main'e birleştirildi. Sonra aynı dalda: serbest döndürme (`rig.rotateStep` 45°, `rig.spin`) ve bölgedeki binaları gizleme (`buildingView.cut`, 🏢 düğmesi), main'e birleştirildi. Sonra seslendirme (`audio/speech.ts`, `hud.onSpeak`, 🗣️ kanal). main'e birleştirme kullanıcı onayıyla. Sonra Peyzaj 5a: ⛰️ Arazi aracı normal oyunda (`world.editGuard`, `terraformCost`, `EditTool(world, pick, city=true)`), hizmet binası serbest yerleşim + bağlantı (`serviceConnected`, 🛣️ simgesi), ⏹ Sustur (`speech.stop`, `hud.setSpeaking`). Sonra 5b: 🌷 Süs aracı (`data/suslar.ts`, `world.decor`/`placeDecor`, `render/decorView.ts`, kayıt v5) ve sokak hayvanları (`render/animalView.ts`, yalnızca görüntü, `oyun.animals`). Sonra 5c: zemin katmanı `world.ground` (meydan, kıyı, plaj), `world.crossings` (yaya geçidi, yürüme payına katılır), kafe; sesler 'sevinc', 'alkis'; ikinci konuşmacı (`speech.say(..., 'haber')`). Sonra 5d: fırçalar dere/kanal/doldur/sıfırla (`mapEdit.channel`), seçim kartı (Gez'de dokun → `world.rotatable/rotateAt`, `hud.showSelection`), `world.decorRot`, `Building.turned`; çocuk sevinci kaydı `public/ses/` (CC0, KAYNAKLAR.md). Bu oturum freesound.org erişimli 'City_Set_Sim (ses kayıtları)' ortamında. Sonra 5e (Not 19): ince dere `terrain.streams` (çayır üstünde şerit, `render/terrainView.buildStreams`), 🏖️ kumsal fırçası, yayalar kaldırım köşelerinde (`Walker.nodes` = kare×4+köşe, `findGraphPath`), yaya geçidinde araçlar yol verir (`traffic.pedBlocks`), ışıkta yaya yeşili (`advanceLights`, ayarlar `KAVSAK`, `GECIS`), danışmanda 🚸. Sonra Ulaşım 2a: 🚆 Raylar aracı (tren, tramvay, metro, istasyon): `data/raylar.ts`, `sim/rail.ts` (`RailNet`: hatlar, trenler, hemzemin geçit `closedCrossing`), `render/railView.ts`; `world.rails/stops` yer üstü, `world.metro/metroStops` yer altı; `traffic.railShare`. Sonra Notlar 20, 22, 23: hayvan ölçeği, geçit Yol aracında (`roadType` 4), otopark süsleri, çiçek/ağaç öbekleri (`world.decorN`, süs fırçası `tools.decorSize`), talep kartı (`demand.why`, `hud.renderDemand`). Sonra Ulaşım 2b: 🚡 teleferik (`world.cables`, `placeCable`, bağlantı taşır: `roadAccess`/`viaCable`), dağ binaları (`dag`: kayak merkezi, dağ restoranı), `render/cableView.ts` (kabin, kayakçı). Sonra 2c: 🌉 katlı kavşak (`Junction.Katli`, `overAxis`, `katliLift`, hemzemin geçitte üst geçit), ⛰️ tünel (`world.tunnels`, `placeTunnel`, `surfaceRoad`). Ulaşım 2 bitti. Sonra Not 21: sorun görevleri (`sim/problems.ts`, `missions.problem`, `TANITIMLAR`, görev kartında 📍 `hud.onLocate`). Sonra Not 24: 💡 yol lambası (`world.lamps`, süs katmanı 'kaldirim'), maç günü otoparkı (`traffic.parkedAt/matchStats`, `MAC.yer`), yeri olan haber balonu 📍 (`hud.say(text, i, j)`). Sonra Not 25: katmanlı Yık (`data/katmanlar.ts`, `world.topLayer/bulldozePlan/bulldozeTop`, `tools.yikMode`), 🔀 Taşı aracı (`world.moveAt/canMove`, `tools.lastDrop`), seçim kartında 🗑️, bank grubu (`Sus.enCok`). Sonra seslendirme kayıtları: `src/ses/konusma/` (dosya adı `<yer>_<iz>.mp3`, `audio/konusmaKimlik.ts`, `speech.kayitliSesler`), liste `npm run konusma` → `docs/seslendirme/konusmalar.csv`, kılavuz `docs/seslendirme/NASIL.md`. Sonra Not 26 + 29: 10 yeni eğlence/turistik hizmet, şehrin refahı (`sim/refah.ts`, `world.refah`, HUD yüz + kart `.rcard`), turizm dış bağlantı + azalan getiri (`turizm(w)`), turist yolculukları (`traffic.spawnTourists`). Sonra Not 27 + 30: sol menü (`data/menu.ts`, `.rail` + `.drawer`, `hud.openDrawer`), yardım düzeyi (`data/eylem.ts`, `ui/ayarlar.ts`, `hud.goTo`, `hud.yardim`). Sonra Not 28: olay haberi (`OLAY.haberAra`, `basladi/yolda`), simge üstü işaret (`events.status`); `oyun.icons` (simge katmanı, test için). Sonra Not 31: yoğunluk (`world.density`, `levelCap`, `YOGUNLUK`, `tools.zoneDensity`, modeller `kirsal-*`). Sonra Not 33: dağ ormanı (`DAG_ORMANI`, `mountainTreeOk`, karlı çam görüntüsü). Sonra Not 12 + 16: ekip seçimi (`events.waitingAt/choose`, `Olay.bekle`, `OLAY.kendiGonder`, `.evcard`, `hud.showTeams`), yeni olaylar ördek, valiz, balon; test için `oyun.tap(x, y)`. Sonra Not 14: yumuşak köşe (`cityView.drawCorner`, `softCorner`, `SurfaceQuads.ring`), hazır parçalar (`sim/roadPieces.ts`, `tools.roadPiece`, `hud.setParca`). Sonra Not 34: ana yol ağı (`world.onMainRoad`, yalnızca hizmet binaları), teleferik çevresi her yönde (`cableStationsNear`, `cableReach`), bağlantı görünümü (`cityView.setLinkView`). Sonra Not 35: kayak pisti (`world.pistes/pistePlan/pisteLevel/pisteBonus`, `PIST`, ray modu 6, `cableView` şerit + kayakçı yolu `pistePath`). Sonra Not 36: yumuşak ray dönüşü (`railView` yay, `RailNet.pose` dönen düğümde yay). Sonra Not 37 ilk adım: 📮 postane, 📦 kargo deposu (`HizmetId` postane/kargo, ekonomi kapsamı), posta ve kargo araçları (`GUNDELIK.posta/kargo`, `traffic.postOffices/cargoDepots`). Sonra Not 38: Yık vurgusu (`render/highlight.ts`, `tools.hoverAt/onHighlight`), ↩️ geri al (`sim/undo.ts` `GeriAl`, `input.onToolBegin/End`, `hud.setCityUndo`), 🌉 üst geçit (`world.viaduct/viaductOk/placeViaduct/stepOk`, yol türü 6, `junctionView.viaduct`). Sonra Not 41: 🚲 bisiklet yolu (`world.bikes/placeBikes`, yol türü 7, `traffic.bikeShare`, `BISIKLET`, `render/bikeView.ts`, `oyun.bikes`). Sonra Not 39: coğrafi boya (`terrain.paint`, `BOYA_TUR`, `Tile.Desert`, fırçalar kar/kaya/cayir/kum/col, `MapEditor.paintGround`, `editGuard.paintOk`). 2026-12-10: kullanıcı onayıyla main'e birleştirildi (35bf7ae, Not 38 dahil; Pages yayını başarılı). 2026-12-10: 36d8f37 de main'e birleştirildi (Not 41, 39, yayla, Not 8 gıda, Not 42; Pages başarılı). 4259a8f de main'de: debug satırı (yükseklik, su, boya, zemin), K ile kaydı indir, `oyun.reloadWorld/setQuality`. Açık hata: kullanıcıda uzun oyunda gri alanlar (kayıt yükleyince düzeliyor), 3 günlük dokunmasız denemede çıkmadı; kullanıcıdan K dosyası bekleniyor. Sonra yayla düzeltmesi (düz yüksek kare çayır, kayıtta dönüşüm). Sonra Not 8 gıda zinciri: 🌾 tarla, 🥖 fırın, 🛒 market (`HizmetTanimi.zincir`, `world.gida`, `GIDA`, `hasFood`, `foodNext`, `fieldYield`; Kapsam 'gida' 3. seviye ev ihtiyacı; HUD 🍞; kamyonet `GUNDELIK.gida`). Not 42: anıt/heykel patikayla çalışır (`YAYA_YETER`). Sonra Not 32 görev akışı (7b93d26, main'e birleştirildi, Pages başarılı; `Gorev.kosul/neden/hedefSim/tutSim`, `MOLA`, `missions.zor` main'den yardım ayarıyla, `MissionView.mola`, `hud.fitRail`). Sonra Not 8 ham madde zinciri: 🪨 taş ocağı, ⛏️ maden (`kaya`, `nearRock`, `quarryYield`), `world.ham`, `HAM`, `hasGoods`, `goodsNext`; yalnızca `world.zincirZor` (Sim yardımı) bekletir; HUD 🪨 📦; `GUNDELIK.ham`. Bekleyen notlar: 43 (serbest boya, sırada), 37 yönetim kısmı, 40 (çağ dönüşümü, Not 2 ile), Not 8'in ham madde ve hizmet zincirleri. `oyun.screenOf(i, j)` tam sayı kare alır (+0.5 kendisi ekler). Not: `oyun.rig.setViewH(h)` sonrası `oyun.rig.apply()` çağır (yoksa kamera güncellenmez).
- Ekran görüntüsü betikleri çalışma dizinine yazar: proje kökünde çalıştırma (kökteki *.png yok sayılıyor).
- Her adım: geliştir → `npm test` + `npm run build` → Playwright ekran görüntüsü (`?demo&kalite=yuksek`) → commit → `git push origin asama-3`. Deneme şehrine yeni öğeyi ekle.
- Kullanıcı tablette henüz denemedi. Notlar 6 ve 7 SORULAR.md'de.
