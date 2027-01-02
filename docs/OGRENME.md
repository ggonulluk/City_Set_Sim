# Öğrenme notları

İlk kez oyun geliştiren biri için, geliştirme sırasında her adımın sonunda yazılan kısa notlar.
Notlar yazıldıkları sırayla, tarihe göre gruplu. Kısa terim tanımları `docs/TASARIM.md` bölüm 13'teki sözlükte.

Kural: her geliştirme yanıtının sonundaki 📘 öğrenme notu buraya, o günün başlığı altına eklenir.

## 8 Aralık 2026

1. Bu tür oyunların kalbi grafik değil, **simülasyon döngüsüdür**. Her "tik"te şu sıra işler: talep hesaplanır → binalar büyür → insanlar hareket eder → hizmetler kontrol edilir → olaylar tetiklenir. Grafik bu verinin görüntüsüdür. Bu ayrımı baştan doğru kurarsan oyun büyüdükçe dağılmaz.
2. Belgedeki en kritik karar bölüm 6.2'deki **simülasyon ile görüntünün ayrılması**. Şehrin "beyni" (trafik, bütçe, olaylar) grafikten tamamen bağımsız çalışacak. Bunun iki faydası var: tablette grafik kalitesini düşürsek bile oyunun mantığı değişmez, ve trafiğin gerçekten rahatlayıp rahatlamadığını ekran açmadan test edebiliriz.
3. Yakınlaştırırken imlecin altındaki nokta yerinde kalıyor. Bunun yöntemi şu: değişiklikten önce ve sonra "parmağın altındaki zemin noktası" hesaplanıyor ve kamera aradaki fark kadar kaydırılıyor. Kaydırma, kıstırma ve çevirme tek bir formülle çözülüyor, tabletteki "haritayı tutup sürüklüyorum" hissi de buradan geliyor.
4. Binaların "kendiliğinden" çıkması aslında basit bir kural döngüsü. Her yarım saniyede rastgele birkaç boyalı kareye bakılıyor ve şu sorular soruluyor: Yol yakın mı? Bu bölge türüne talep var mı? Cevap evetse bir zar atılıyor. Talep yüksekse zarın tutma şansı artıyor. Şehrin "canlı" hissi bu küçük kuraldan doğuyor.
5. "Bulvar daha iyi mi?" sorusunu ilk ölçtüğümde cevap "daha kötü" çıktı, çünkü "gerçek süre / ideal süre" oranına bakıyordum. Bulvar ideal süreyi de kısalttığı için oran büyüyordu. Doğru ölçüt seçilmezse doğru bir iyileştirme bile kötü görünebiliyor. Oyunda çocuğa gösterilen yüz oranı kullanıyor ("trafik ne kadar akıcı"). Karşılaştırmalar ise gerçek süreyle yapılıyor.
6. Bir özelliği yapmadan önce neye dayandığına bakmak gerekir. Gün döngüsü süs gibi görünüyordu, ama yayaların amacı, trafiğin saate göre değişmesi ve hizmetlerin çalışma saatleri hep ona bağlı. Bu yüzden önce o yapılmalı. Önce olayları yapsaydık, sonra saat sistemini eklerken olay kodunu yeniden yazmamız gerekirdi.
7. Kayıtta arazinin tamamını saklamıyorum. Saklananlar haritanın tohum numarası ve türü, bir de oyuncunun yaptığı değişiklikler: yollar, bölgeler, binalar, kesilen ağaçlar ve düzlenen eğimler. Yüklerken arazi aynı tohumdan yeniden üretiliyor ve değişiklikler üstüne ekleniyor. Bu yüzden dolu bir şehrin kaydı bile yaklaşık 100 KB. Bunun için ilk günden kurduğumuz "her rastgelelik tohumlu olsun" kuralı şart; o kural olmasa bu yöntem işlemezdi.
8. Yolları önce sokaklar, sonra caddeler, en son bulvar olacak sırayla çizmem gerekti. Bu oyunda bir yol başka bir yolun üstüne çizilince o karenin türü değişiyor. Bu yüzden ilk denemede sonradan çizilen sokaklar kesiştikleri kavşaklarda bulvarın türünü sokağa çevirdi ve göbek kavşaklar hiç oluşmadı. Testin hatayı hemen yakalaması da yazdığımız testlerin yararına güzel bir örnek.
9. Saati ayrıca kaydetmiyorum, simülasyon adım sayacından hesaplıyorum. Hesap şöyle: geçen adım ÷ 10 = geçen saniye; saniye ÷ 360 = geçen gün sayısı. Bu, "bir bilgiyi tek bir yerde tut, gerisini ondan hesapla" ilkesinin bir örneği. Saat ayrı bir değişkende tutulsaydı, kaydetme ya da hızlandırma sırasında adım sayacıyla uyumsuz hale gelebilirdi.
10. "deterministik hash ile seçim."** Su yetmediğinde hangi binaların susuz kalacağını rastgele seçseydim, her saniye farklı binalar seçilirdi ve simgeler sürekli yanıp sönerdi. Bunun yerine her binanın kimliğinden 0 ile 1 arasında sabit bir sayı türettim. Eksik oran %25 ise sayısı en düşük %25'lik dilimdeki binalar susuz kalıyor. Böylece hep aynı binalar etkileniyor ve titreme olmuyor. Üretim artınca da susuz kalanlar sırayla, düzenli biçimde azalıyor. Oyunlarda "rastgele görünsün ama tutarlı olsun" gereken her yerde bu yöntem kullanılır.
## 9 Aralık 2026

11. Bir sisteme yeni bir "olay kaynağı" eklediğinde, ortak bir listeye veya paraya bakan eski testler kırılabilir. Burada iki eski test, görev haberi ve ödülü yüzünden düştü. Çözüm, testi sınadığı şeye odaklamak: "listenin ilk elemanı şu" yerine "listede şu var" diye bakmak ve ilgisiz sistemi o test için kapatmak. Böylece testler birbirinin yan etkisine bağlı kalmaz.
12. Dal (branch), ana koddan ayrı bir çalışma kopyası. Yayın sistemleri genellikle tek bir dalı (burada `main`) "gerçek" kabul ediyor. Bu yüzden dalda biten iş, birleştirme yapılmadan kullanıcıya ulaşmaz. Bu bir güvenlik kemeri: bozuk bir deneme yayına sızmaz.
13. Bir dosyayı "internetten indirebiliyor olmak", onu "oyunda kullanma hakkı" vermez. Kullanım hakkını lisans belirler. CC0 "istediğini yap" demek. CC-BY "adımı yaz" demek. "NC" ise "ticari kullanma" demek. Projeye her dosyayı eklerken kaynağını ve lisansını bir listeye yazmak, sonradan büyük baş ağrısını önler.
14. Oyunda verilen öğüt, oyunun kurallarıyla aynı olmalı. "Patika yap" diyen danışman, patikanın arka planda hiçbir şeyi değiştirmediği bir oyunda çocuğa yanlış şey öğretir. Bu yüzden öğütleri yazmadan önce trafik modelini düzelttim: önce kural, sonra öğüt.
15. "Hızlı ileri sarma" (fast-forward), main'de yeni bir şey olmadığında dalın main'e doğrudan taşınmasıdır. Ortada birleştirilecek çakışma olmadığı için en güvenli birleştirme yoludur. Bu yüzden birleştirmeden önce main'in dalın gerisinde kaldığını kontrol ettim.
16. Binaları tek tek silmek yerine ekran kartına "bu dairenin içindeki binaları yassı çiz" diyen küçük bir kod (shader) yazdım. Ekran kartı binlerce binayı aynı anda işlediği için daire kayarken bile oyun yavaşlamaz. Ayrıca simülasyona hiç dokunulmadığından gizleme hiçbir şeyi bozamaz.
17. Bir binayı yasaklamak yerine "henüz çalışmıyor" demek daha yapıcı bir tasarım. Çocuk önce yeri seçer, sonra yolu çeker; böylece planlamayı ceza almadan öğrenir. Gerçek şehirlerde de altyapı çoğu zaman binadan sonra gelir.
18. Hayvanların yeri, bulundukları karenin koordinatından hesaplanan sabit bir sayıyla seçiliyor ("karma", İngilizcesi hash). Rastgele seçilseydi, şehir her büyüdüğünde bütün hayvanlar yeniden dağılır ve bir yerden ötekine zıplardı. Sabit karmayla aynı kare hep aynı sonucu verir; şehir büyüyünce eskiler yerinde kalır, yalnızca yenileri eklenir.
19. Alkış sesi aslında yüzlerce çok kısa "hışırtı"dan oluşuyor. Her biri bir el çırpışı; her "kişinin" kendi temposu ve tonu var, ses önce artıp sonra sönüyor. Gerçek alkış da bu kadar basit: rastgele zamanlı, birbirine benzeyen kısa sesler. Bu yüzden her çalışta biraz farklı duyuluyor.
20. CC0 "kamu malı" demek, kayıt sahibinin bütün haklarından vazgeçmesi demek. İzin almadan ve kaynak belirtmeden kullanılabilir. Yine de kaynağı yazmak iyi bir alışkanlık: ileride "bu ses nereden geldi?" sorusunun cevabı hazır olur.
21. Bir şeyi yeni bir hesapla doğru göstermek bazen o hesabın biraz daha kaba olmasını gerektirir. Eskiden yayanın tek bilgisi hangi karede olduğuydu, bu yüzden "karşıya geçmek" diye bir şey yoktu. Her kareyi dört köşeye bölünce yaya yolun hangi yanında olduğunu bildi. Aynı karede bir köşeden ötekine geçmek, aradaki yolu geçmek oldu. Bedeli dört kat büyüyen bir yol araması.
22. Metroyu önce yol, tren ve tramvayla aynı diziye koydum; her kare tek bir şey tutabildiği için metro tramvayın altından geçemedi. Çözüm ona ayrı bir yer altı katmanı vermek oldu. Kat kat düşünmek bir sonraki parçanın, katlı yolların da temeli: üst geçit ve tünel, aynı karede ikinci bir yol katmanı demek.
23. Talep kartındaki nedenler ayrı bir kuraldan değil, talebi hesaplayan formülün kendisinden okunuyor. Simülasyon hesabın hangi parçasının sonucu düşürdüğünü bir anahtar olarak yazıyor ("isYok", "trafik"), arayüz de bu anahtarı cümleye çeviriyor. Böylece formül değişirse açıklama kendiliğinden doğru kalır.
24. Teleferik için ayrı bir "dağ ağı" yazmadım. Bunun yerine her binanın zaten sorduğu "yola nereden çıkıyorum?" sorusunun cevabını genişlettim: yol yoksa yakındaki istasyona bak, öbür ucun yolunu döndür. Kapsama, yolculuklar ve itfaiye gibi bu soruyu soran her sistem tek satır değişmeden teleferiği kullanır hâle geldi. Bir yeteneği tek yerde genişletmek, aynı şeyi beş yerde tekrar yazmaktan hem kısa hem daha az hata çıkarır.
25. Katlı kavşak ilk denemede ışıklıdan kötü çıktı (616'ya karşı 801). Ölçüt kötü diye eşiği düşürmek yerine nedenine baktım. Bir karede kaç araç olduğunu sayan "doluluk" hesabı, iki kattaki araçları tek yola sığdırmaya çalışıyor gibi sayıyordu; kare "tıkalı" göründüğü için herkes yavaşlıyordu. Kapasiteyi iki kat yapınca 1102'ye çıktı. Bir test beklenmedik sonuç verdiğinde testi değil modeli sorgulamak gerçek hatayı yakalatır.
26. Otoparkta yer, araba yola çıkarken ayrılıyor, vardığında değil. Varınca bakılsaydı iki araba aynı son yere gidebilir, biri boşuna yol yapardı. Önceden ayırınca "yer yok" kararı hemen veriliyor ve araba doğrudan dolaşmaya başlıyor. Rezervasyon mantığı da budur: kaynak, kullanılmadan önce ayrılır.
27. Taşı önizlemesinde binayı her fare hareketinde geçici olarak kaldırıp "buraya sığar mı" diye deniyorum. Bunu yaparken binaların sürüm sayacını sonra eski değerine geri alıyorum. Almasaydım her sürüklemede bütün binalar yeniden çizilir, oyun takılırdı. Ekran, sayaç değişince "bir şey değişti" diye anlıyor; denemeyi gerçek bir değişiklik saymamak gerekiyor.
28. azalan getiri.** Aynı şeyi çoğaltmanın faydası her seferinde azalır: k'ıncı yapı 1/k getirir. Oyunlarda bu kural oyuncuyu tek bir stratejiyi tekrarlamak yerine çeşitliliğe yöneltir. Ekonomide de aynı ilke kullanılır.
29. Ekip kartının testi bir süre "kart açılmıyor" diye başarısız oldu ve sebep iki tane çıktı, ikisi de test ortamındaydı. 1. Ekran kartı olmayan test makinesinde tek bir kare çizimi yaklaşık 0,5 sn sürüyor. Bu yüzden basma ile bırakma arası, oyunun "dokunma" saydığı 450 ms sınırını aşıyordu. 2. Kendi test betiğimde koordinata +0.5'i iki kez ekliyordum. Bu yüzden tıklama 8 kare ötedeki yanlış kareye düşüyordu.
## 10 Aralık 2026

30. Main'de bizde olmayan hiçbir değişiklik olmadığı için birleştirme "fast-forward" oldu. Yani main'in işaretçisi yalnızca ileri, bizim son değişikliğimize kaydırıldı; ayrı bir birleştirme kaydı oluşmadı. Böyle olunca çakışma çıkamaz, geçmiş de düz bir çizgi olarak kalır.
31. "Bir şey bir şeye bağlı mı" sorusu grafikte bağlantılı bileşen bulma işidir. Yol kareleri düğüm, komşu kareler kenardır. Ana ağdan bir kez taşkın doldurma (BFS) yapılır; ulaşılan her kare işaretlenir. Sonra her bina için tek bir bakış yeter: işaretli bir yola değiyor mu? Ağ yalnızca yol değişince yeniden taranır, böylece her karede tekrar hesaplanmaz.
32. Ana ağ, yollar her değiştiğinde bir kez taranıyor; her yol karesine bir "ana ağda mı" işareti konuyor. Trafik bu soruyu saniyede yüzlerce kez soruyor ama cevap hazır bir tablodan okunuyor, hesap tekrarlanmıyor. Buna önbellek denir. Önbelleğin anahtarı yol sürüm sayacı (`version.roads`): sayaç değişince tablo yeniden hesaplanır.
33. Postane ve kargo için yeni bir "iletişim" göstergesi eklemek yerine var olan "ekonomi" kapsamını kullandım. Oyuna yeni bir ölçü eklemek, çocuğun takip etmesi gereken bir gösterge daha demek. Aynı işi gören bir ölçü varsa onu kullanmak hem oyunu sade tutuyor hem de kodu küçük tutuyor.
34. Bir haritada her karenin bir "tür" bilgisi taşımasına "kare tipi haritası" (tile map) denir. Görüntü bu türe bakıp rengi ve dokuyu seçer. Bu yüzden yeni bir boya türü eklemek çoğu zaman yeni bir tür adı ve bir renkten ibarettir.
35. Bu birleştirme "fast-forward" oldu. Main'de, `ses-ogut`'ta olmayan bir commit yoktu. Bu yüzden git yeni bir birleştirme commit'i yazmadı, main'i `ses-ogut`'un en son commit'ine taşıdı. Geçmiş düz bir çizgi olarak kalıyor.
36. Geri al için iki yol vardı. Birincisi her komutun tersini ayrı ayrı yazmak ("yol koy"un tersi "yol kaldır" gibi). İkincisi her adımdan önce şehrin kaydını saklamak. İkincisini seçtim. Sonradan eklenecek özellikler de ek kod yazmadan geri alınabilecek. Bedeli adım başına yaklaşık 6 ms ve 160 KB, bu yüzden son 15 adımla sınırladım.
37. Sitedeki sürümü bozmamak için iki kural var. Main'e yalnızca "fast-forward" birleştirme yapıyorum, yani main'i dalın son commit'ine taşıyorum. Her gönderimde de GitHub Actions önce testleri çalıştırıyor. Testlerden biri düşerse yayın yapılmıyor ve site eski sürümde kalıyor.
38. Oyunda kare türü yükseklikten hesaplanıyor: belli bir yüksekliğin üstü kayalık, daha yukarısı kar. Boyayı doğrudan kare türüne yazsaydım, arazi ilk değiştiğinde yeniden hesaplanır ve boya silinirdi. Bu yüzden boyayı ayrı bir katmanda tutup hesaplamada ondan önce okuyorum.
39. Simülasyonda iki yol var. "Akış modeli"nde her yük taşınır ve depoda birikir. "Kapasite modeli"nde zincirin en dar halkası sonucu belirler: ekmek = en az(buğday, fırın). İkincisi hem hesap hem oynanış için çok daha hafif; çocuk "neden ekmek yok?" sorusunun cevabını tek bakışta görür. Kamyonetler de zinciri görünür kılmak için orada.
40. Birleştirmeyi "fast-forward" yaptım: main'in önünde yeni bir iş yoktu, main yalnızca ileri kaydırıldı. Ayrı bir birleştirme commit'i oluşmadığı için geçmiş düz bir çizgi olarak kaldı. main'de benim bilmediğim bir değişiklik olsaydı komut durup uyarırdı; bu bir güvenlik kilidi.
41. Bu tür hatada ilk iş görüntü ile veriyi ayırmak: gri alan karenin türünden mi geliyor, yoksa yalnızca boyamadan mı? `?debug` satırı ikisini ayırıyor. Tahminle düzeltmeye girişsem başka bir şeyi bozma riskim var.
42. "Hipotezi çürüten gözlem" en değerli bilgidir. Çayır boyasının işe yaramadığını söylemen iki tahminimi birden eledi, böylece yanlış bir düzeltmeyi yayına koymadım. Hata ayıklamada, en ucuz ve en ayırt edici testi bulup önce onu yaparsın; burada o test `?debug` satırı.
43. Bu tür bir hatayı kodu okuyarak değil, yeniden üreterek bulursun. Üretemiyorsan sıradaki en iyi şey, hata yeniden olduğu anda kanıtı (o anki kayıt ve kare bilgisi) yakalayacak aracı hazırlamaktır. K tuşu bunun için.
44. Burada iki ayrı fikri ayırdım. "Görev ne zaman açılır" sorusunu koşul cevaplıyor, "görevler ne sıklıkla gelir" sorusunu mola. İkisini ayrı tutunca biri değiştiğinde öteki bozulmuyor. Örneğin sim'de yalnızca mola süresini ve hedefleri büyüttüm, koşullara hiç dokunmadım.
45. Bu iş "veri hazırlama" ile "oyun"u birbirinden ayırıyor. Ağır kısmı (veri indirme, kıyıyı ızgaraya çevirme, küçültme) bir kez bilgisayarda yapılıyor. Oyuna yalnızca birkaç kilobaytlık hazır bir dosya giriyor. Büyük oyunlar da gerçek dünya haritalarını böyle kullanır.
46. Bir şeyi daha ayrıntılı göstermek için tüm haritayı inceltmek gerekmez. Yalnızca görüntünün ihtiyaç duyduğu katmanı ince tutup, oyun kurallarını kaba ızgarada bırakmak çok daha ucuz. Burada boya 16 kat ince, yollar, binalar, trafik ve kayıt ise eski boyutunda kaldı. Yumuşak kenarı, dokunun pikseller arasındaki karışımı veriyor.
47. `--ff-only` birleştirmede main, `ses-ogut` dalındaki commit'lerin aynısına ilerler; ayrıca bir birleştirme commit'i oluşmaz. İki dal birbirinden ayrılmışsa komut durur, böylece main'e beklenmedik bir değişiklik karışmaz.
48. Simülasyon (oyunun hesabı) ile görüntüyü ayırmamızın faydası burada çıkıyor. Çağ değişimi de fizik efektleri de yalnızca görüntü katmanına dokunursa oyunun hesabını bozamaz. Testler de bu ayrımı korur.
49. Her model için bir anahtar var (ör. `konut-2`). Eski çağın modeli aynı anahtarın sonuna çağ eklenerek (`konut-2@1900`) yazıldı. Görüntü önce çağlı anahtarı arıyor, yoksa günümüz modeline düşüyor. Böylece eksik bir 1900 modeli oyunu bozmaz, yalnızca o bina günümüz görünür.
50. Bir tarayıcı oyununda çizim alanının iki ayrı boyutu var: ekranda kapladığı yer (CSS) ve içindeki piksel sayısı. Eskiden ikisi de piksel olarak elle yazılıyordu; ekran değişip haber gelmeyince ikisi de eskide kalıyordu. Şimdi ekrandaki yeri CSS belirliyor (her zaman tam ekran), piksel sayısı da her karede ona eşitleniyor.
51. cherry-pick, bir daldaki tek bir commit'in değişikliklerini başka bir dala kopyalar; dalın geri kalanı gelmez. Kopya yeni bir kimlikle oluşur (burada ba2c10c → 9ad41dd). Bu yüzden ardından main'i çalışma dalına birleştirdim; yoksa iki dal birbirinden ayrılmış kalırdı.
52. Yüzen menülerde "kendiliğinden kapanma" yetişkinlere pratik gelir ama küçük çocuğu şaşırtabilir: düğme bir anda kaybolmuş gibi olur. Bu yüzden varsayılanı açık ve kilitli bıraktım, kapanmayı isteyen kendisi seçiyor.
53. Birçok oyun bu riski "bas ve sürükle" ayrımıyla azaltır. Parmak kısa dokunup kalkarsa kurulur. Parmak belli bir mesafeden fazla kayarsa kurmak yerine harita kayar. Bunun yanında imleç ve hafif bir vurgu, hangi modda olunduğunu sürekli gösterir. Not 46'ya bakarken bunu da seçenek olarak getireceğim.
54. Kurma işi parmak kalkınca yapılıyor, değince değil. Bu ayrım hem iki parmak dokunuşunu güvenli kılıyor (ikinci parmak gelince kurma iptal), hem de ileride "sürükleyince kurma, harita kaydır" gibi seçenekleri mümkün kılıyor.
55. Bir şeyi "kapatmak" yerine "yeniden adlandırmak" oyuncunun alışkanlığını korur. Çocuk menüde elektriği hep aynı yerde bulur, yalnızca adı ve şekli o çağa uyar. Bu yüzden yalnızca o çağda gerçekten karşılığı olmayan şeyi (güneş paneli) kapattım. Teknik tarafta bir şehir yalnızca kendi çağının modellerini yüklüyor; modelin anahtarına `@1900` eki konuyor. Böylece model sayısı arttıkça oyun yavaşlamıyor.
56. İzometrik oyunlarda kamera bilerek ortografik ve sabit açılıdır. Her kare ekranda aynı boyda görünür, dokunmak kolaylaşır ve çizilecek alan sınırlı kalır. Açıyı yandan bakışa yaklaştırdıkça bu üç avantaj da azalır. Bu yüzden oyunlar genelde yandan bakışı ayrı bir "fotoğraf/seyir" modu olarak sunar.
57. Web oyunlarında "kaydın sahibi" tarayıcıdır, oyun değil. Tarayıcı yer açmak için siteleri temizleyebilir. Bu yüzden "kalıcı depolama izni" ve "dışa aktarma dosyası" web oyunlarında standart güvencelerdir.
58. Bir öneriyi bıraktığımızda satırı silmek yerine "vazgeçildi" diye nedeniyle işaretlemek iyi bir alışkanlık. Aynı fikir aylar sonra tekrar aklınıza geldiğinde, neden yapmadığımızı hemen görürsünüz.
59. Uzun projelerde "dalda bitti" ile "yayında" ayrı şeylerdir. Dalda biriken iş arttıkça birleştirme riski de artar. Bu yüzden çağ gibi büyük bir özelliği bölümlere ayırıp en sonda tek seferde birleştirmeyi siz seçtiniz; arada yalnızca acil düzeltmeyi (iPad) tek başına main'e aldık.
60. Birleştirmeden önce yarım kalan tren işini commit edip ekran görüntüsüyle kontrol ettim. Main'e test edilmemiş, yarım bir değişiklik gitmesin diye. "Hazır olanı birleştir" derken çalışma alanında kayıtsız bir değişiklik kalmamasına dikkat etmek iyi bir alışkanlıktır.
## 11 Aralık 2026

61. Kademeli değişimi her binaya küçük bir etiketle yaptım ("hangi çağda kuruldu"). Etiket boşsa bina şehrin çağına göre çiziliyor. Böylece yeni çağ için ayrı bir mekanizma gerekmedi: yenilemek, etiketi silmekten ibaret. Az bilgiyle çok davranış elde etmek iyi tasarımın işaretidir.
62. Main'e her gönderim otomatik olarak test edilip yayınlanıyor. Bu yüzden "birleştirdim" demek için yayının da başarıyla bittiğini görmek gerekir; yalnızca push yetmez.
63. Aynı "eksikliği hissedilsin" isteği iki farklı yolla karşılandı. Benzinci ve tamirci zorunlu ihtiyaç oldu, çünkü işleri net: kamyon benzinsiz gitmez. Süt, meyve ve balık ise refahı artıran çeşitlilik oldu. Her eksik şeyi "büyüme durur" kuralına bağlamak, çocuk için oyunu bir yapılacaklar listesine çevirirdi.
64. Her birleştirmeden sonra yaptığım "CLAUDE.md'ye not" adımı, bir sonraki oturumun (ya da bağlam özetlendiğinde benim) neyin main'de olduğunu doğru bilmesi için. Proje belleği kodun içinde durursa, konuşma kaybolsa da iş kaybolmaz.
65. Bir öncekinde her binaya "hangi çağda kuruldu" etiketi koymuştuk. Bu sayede araya yeni bir çağ eklemek neredeyse yalnızca model çizmekten ibaret oldu; geçiş, kademeli yenileme ve kayıt hiç değişmeden çalıştı. İyi kurulan bir yapı, sonraki adımları ucuzlatır.
66. Bu efektler "son işlem" (post-processing) katmanında yapılıyor. Önce sahne bir resme çiziliyor, sonra o resim filtrelerden geçiriliyor. Avantajı şu: modellere hiç dokunmadan tüm görünüm değişiyor. Bedeli de şu: her filtre ekranın tüm pikselleri üzerinden bir tur daha geçiyor. Tablette maliyet bu yüzden çözünürlükle doğrudan büyüyor.
67. Animasyonu işlemcide yapmak, her karede yüzlerce kişinin kol ve bacak konumunu tek tek hesaplayıp ekran kartına göndermek demek. Ekran kartının köşe gölgelendiricisinde (vertex shader) yapınca hesap, zaten paralel çalışan binlerce çekirdeğe dağılıyor. Bu yüzden kalabalık oyunlar yürüyüşü genelde bu yoldan "sahteler".
68. Yürüyüşte her bacak "kalça" noktası etrafında, `sin(zaman × hız + kişinin fazı)` açısıyla döndürülüyor. Kollar aynı açının tersiyle dönüyor, yani sağ bacak öne giderken sağ kol geriye gidiyor. Hayvanlarda çapraz çiftler (sol ön ile sağ arka) birlikte hareket ediyor. Gerçek tırıs böyle olduğu için göz bunu doğal buluyor.
69. Kıyı köpüğü gibi efektler "veriyi bir kez hazırla, her karede ucuz kullan" ilkesiyle yapılıyor. Her su noktasının kıyıya uzaklığı harita kurulurken bir kez hesaplanıp modele yazılıyor. Her karede yalnızca `sin(zaman)` ile şeridin genişliği oynatılıyor. Pahalı iş baştan bir kez, ucuz iş her karede.
70. Her yayanın kendi adım fazı var (kimliğinden türetiliyor). Hepsi aynı fazda yürüseydi kalabalık asker gibi aynı anda adım atardı. Faz farkı, kalabalığın doğal görünmesinin ucuz sırrı; işlemciye düşen yük kişi başına sadece iki sayı.
71. Bir modelin yüzlerce kopyası tek seferde çizilirken her kopyaya tek bir renk verilebiliyor ve bu renk normalde modelin tüm parçalarını boyuyor. Çözüm olarak her parçaya "boyanabilir mi" diye 0/1 bir işaret koydum. Ekran kartı bu işarete bakıp camı ve tekerleği boyamadan geçiyor. Ek çizim yok, sadece parça başına bir sayı.
72. Dokuyu resim dosyası yerine gölgelendiricide formülle üretmeye "prosedürel doku" denir. Örneğin tuğla için `fract(y × 20)` yatay derz çizgileri verir, her ikinci sıra yarım tuğla kaydırılır. İndirilecek dosya yok, bellek harcamaz, her çözünürlükte keskin kalır. Bedeli her piksel için biraz hesap; tablet bunu rahat kaldırır.
73. Desenin uzakta titreşmemesi için `fwidth` kullandım. Ekran kartı bir pikselin komşusuna göre desenin ne kadar hızlı değiştiğini ölçüyor. Bir piksele birden çok tuğla sırası düşüyorsa (yani çok uzaktaysa) deseni siliyor. Buna "kenar yumuşatmalı prosedürel doku" denir. Bu yapılmazsa uzaktaki binalarda hareli, titreşen çizgiler çıkar.
74. Hizmet binaları için ikinci bir malzeme kullandım, ama gölgelendirici kodu aynı, sadece bir `#define VARIETY 0/1` farkı var. Ekran kartı bunu iki ayrı program olarak derliyor. Bu yüzden `customProgramCacheKey` ile ikisine farklı ad verdim. Ad verilmezse three.js iki malzemeyi aynı program sanar ve biri ötekinin kodunu kullanır.
75. Main'e her gönderimde GitHub Actions önce testleri çalıştırıyor, ancak hepsi geçerse siteyi yayınlıyor. Bu yüzden bozuk bir sürüm sitedeki çalışan sürümün yerine geçemiyor. Testler sadece kodu yazarken yardımcı olmuyor, yayına da kapı bekçiliği yapıyor.
76. Son işlemi oyun açılırken değil, Yüksek ayar ilk kez gerektiğinde kuruyorum ("tembel kurulum"). Düşük ve Orta ayardaki cihaz bu efektlerin bellek ve gölgelendirici derleme bedelini hiç ödemiyor. Zayıf cihazlarda açılış süresini korumanın basit bir yolu.
77. Bölünmüş arazide çatlak çıkmamasının sırrı, yüksekliği "kare başına" değil "köşe başına" bir kez hesaplamak. İki komşu kare aynı kenar noktasını paylaştığı için o noktanın tek bir yüksekliği var, aralarında boşluk açılamaz. Şehir karelerinde ince üçgenlerin köşegenini asıl karenin köşegeniyle aynı yöne koydum; böylece küçük üçgenler eski büyük üçgenin içine tam oturuyor ve yüzey milimetrik olarak aynı kalıyor.
78. - Gölge haritası, güneşin gözünden çekilmiş bir derinlik fotoğrafıdır. Fotoğraf ne kadar geniş alanı kaplarsa her piksele o kadar çok zemin düşer ve gölge kabalaşır. Oyunlar bu yüzden gölgeyi kameranın baktığı yere odaklar. - Odak kayarken gölgenin titrememesi için merkez tam piksel adımlarına oturtulur. Buna "texel snapping" denir.
79. tipi kayda yazmak yerine konumdan sabit bir karma sayıyla seçmeye "prosedürel çeşitlilik" denir. Aynı girdi hep aynı çıktıyı verir. Böylece ne kayıt dosyası büyür ne de eski kayıtlar bozulur. Oyunlarda ağaç, kaya ve bina çeşitliliği çoğunlukla böyle üretilir.
80. - Yağmur damlalarının konumu her karede işlemcide hesaplanmıyor; ekran kartı her damlanın yerini zamandan buluyor (`(başlangıç + zaman × hız) mod yükseklik`). Bin damla olsa da işlemciye yük binmiyor. - Eğik bakışta yüksekteki bir damla ekranda yukarıda görünür. Bu yüzden damlaları yükseklikleriyle orantılı olarak kameraya doğru kaydırdım; böylece ekranın tamamını dolduruyorlar.
81. önbellek, tarayıcının dosyaları yeniden indirmemek için sakladığı kopyadır. Yayından hemen sonra eski sürümün görünmesi bundandır. Vite her yayında dosya adlarına içeriğe göre değişen bir ek (hash) koyar. Yeni dosyalar bu yüzden farklı ada sahip olur ve sayfa yenilenince mutlaka yeniden indirilir.
82. burada kullanılan yönteme "anlık görüntü ile geri alma" (snapshot undo) denir. Her adımdan önce durumun tamamı saklanır. Basit ve güvenlidir ama bellek harcar. Diğer yol "komut ile geri alma"dır: her işlemin tersi yazılır (yol kur ↔ yolu sil). Daha az bellek ister ama her yeni araç için ayrıca ters işlem yazmak gerekir.
83. burada ekran uzayında sabit boyut ile dünya uzayında sabit boyut arasında seçim yaptık. Ağaç ya da bina gibi gerçek nesneler dünya ölçüsünde kalmalı; yakınlaşınca büyümeleri doğaldır. Yağmur ve kar ise bir "atmosfer efekti" olduğu için ekran ölçüsünde tutmak göze daha rahat gelir. Oyunlarda yağmur ve toz efektlerinin çoğu bu yüzden kameraya bağlı çalışır.
84. oyun tasarımında buna "örtük öğrenme" (stealth learning) denir: değer anlatılmaz, oyunun kuralları içine yerleştirilir. Çocuk "su tasarrufu önemlidir" cümlesini okumaz; kurak yazda kampanya yapınca göl seviyesinin korunduğunu kendisi görür. Ödülün ceza yerine kutlama olması da iç motivasyonu (yaptığı için mutlu olmayı) güçlendirir.
85. Doğa puanında "her evin 2 kare çevresinde yeşil var mı?" sorusunu toplam tablosu (integral image) yanıtlıyor. Tabloda her hücre, sol üst köşeden o hücreye kadar olan yeşil karelerin sayısını tutuyor. Herhangi bir dikdörtgenin toplamı 4 sayının toplanıp çıkarılmasıyla bulunuyor. Böylece ev sayısı ne olursa olsun her ev için sabit sürede yanıt geliyor. Her evin çevresindeki 25 kareyi tek tek saymaktan çok daha ucuz.
86. Doluluk bir "stok ve akış" modeli. Stok (barajdaki su) bir anlık değerdir. Akışlar (yağmurun getirdiği su, şehrin kullandığı su) onu her saat değiştirir. Çocuk "şimdi ne yaparsam ileride ne olur" bağını burada kurar: bugün tasarruf ederse yarın su yeter. Şimdiki kuraklık bundan farklı: o yalnızca o anki üretimi düşürüyor, birikim yok.
87. main'e "fast-forward" (ileri sarma) birleştirmesiyle aldım. main'de olmayan bir değişiklik olmadığı için main yalnızca `ses-ogut`un son commit'ine ilerledi; ayrı bir birleştirme commit'i oluşmadı. Biri main'e ayrıca bir şey göndermiş olsaydı bu birleştirme reddedilirdi. Bu da başkasının işinin farkında olmadan ezilmesini önler.
88. Parmak izi bir "hash". Cümlenin harflerinden kısa, sabit uzunlukta bir kod üretiyor. Tek harf değişse kod da tamamen değişiyor. Bu yüzden dosya ile metin arasında ayrı bir eşleme tablosu tutmaya gerek yok: oyun cümleyi okurken izini hesaplıyor ve aynı izi taşıyan dosyayı arıyor.
89. Yavru köpek olayı, "doğru ekibi seç" etkileşimine yeni bir bilgi ekliyor. Çocuk hayvanlara bakanın veteriner olduğunu, polis ya da ambulans olmadığını öğreniyor. Yanlış seçimde ceza yok; oyun yalnızca doğru ekibi söylüyor. Bu yaşta yanlıştan korkmadan öğrenmenin yolu bu.
90. Bu birleştirme yalnızca kodu değil eski kayıtları da etkiliyor. Kayıt biçimine eklenen `hayvan` ve `rozet` alanları isteğe bağlı. Eski bir kayıt yüklenince bu alanlar yoksa sıfırdan başlıyor, kayıt bozulmuyor. Bu yüzden kayıt sürüm numarasını artırmam ve dönüştürücü yazmam gerekmedi.
91. Bu adımda üç ayrı yakınlık sorusu ("bank var mı, gölge var mı, geçit var mı?") için aynı toplam tablosu kodunu ortak bir fonksiyona taşıdım (`yakinlik`). Doğa puanı da artık onu kullanıyor. Bir kodu ikinci kez yazmak üzereyken onu ortak bir yardımcıya çıkarmak, hem hataları tek yerde düzeltmeyi sağlar hem de sonraki özelliği (ör. "evin yakınında kütüphane var mı?") tek satırlık iş yapar.
92. Konut talebi, simülasyon oyunlarındaki klasik "denge döngüsü". İnsanlar iş olan yere taşınır, iş yerleri de müşteri ve çalışan olan yerde açılır. Bu yüzden yalnızca ev boyamak bir süre sonra durur. Ev, dükkân ve fabrikayı birlikte büyütmek gerekir.
93. Oyun tasarımında buna "geri bildirim döngüsü" denir. İyi bir döngünün üç parçası vardır: eylem (ev boyadım), anında yanıt (oyun bir şey söyler ya da gösterir) ve yol gösterme (ne yaparsam olur). Şu an ilk parça var, ikincisi yok, üçüncüsü saklı bir kartta. En büyük kazanç ikinci parçayı eklemekte.
94. Bekleyen kararları ayrı bir listede numarayla tutmak, sohbette kaybolmalarını önlüyor. Ayrıca her not "öneri" ile "karar" arasında bekleyebiliyor; yeni bir oturum (ya da başka bir geliştirici) neyin konuşulduğunu ve neyin henüz yapılmadığını oradan görebiliyor.
95. Her birleştirmeden sonra CI'ın (GitHub Actions) bitmesini bekleyip sonucu kontrol ediyorum, çünkü yayının asıl kanıtı o. Yerelde testler geçse bile temiz bir makinede çalıştırmak, eksik dosya ya da ortam farkı gibi sorunları yakalar.
96. Çocuk oyunlarında amaç zorluğu kaldırmak değil, başarısızlığı görünür kılmak. Talebi gizlice artıda tutsaydık, çocuk "ev çıkması için iş gerekir" bağlantısını hiç kurmazdı. Nedeni söylemek, kuralı adil tutarken öğretiyor. Uyarıların susma süresi de önemli: aynı uyarıyı sürekli tekrarlamak, onu hiç söylememek kadar işe yaramaz.
97. main'e `--ff-only` ile birleştirmek, main'in `ses-ogut`un gerisinde kalan bir kopyası olmasını sağlar. Böylece ayrı bir birleştirme kaydı oluşmaz ve geçmiş düz kalır. Main'de beklenmedik bir değişiklik varsa komut durur ve sessizce karıştırmaz.
## 12 Aralık 2026

98. Sürekli güncellenen bir arayüzde `innerHTML` ile her seferinde baştan çizmek, kullanıcının o an dokunduğu düğmeyi yok edebilir. Testler bunu yakalamadı, ekran görüntüsü betiği yakaladı. Çözüm şu ayrım: yapı (hangi düğmeler var) değişince yeniden çiz, değerler (sayılar, çubuk boyları) değişince yalnızca o öğeleri güncelle.
99. Yayına almadan önce GitHub Actions'ın bitmesini beklemek, "kod gönderildi" ile "oyun çalışıyor" arasındaki farkı kapatır. Testler ve derleme bulutta, temiz bir ortamda bir kez daha çalışır. Benim makinemde kalmış bir dosya ya da önbellek yüzünden geçen bir şey varsa orada ortaya çıkar.
100. Geometri testinde kutu sınırını kontrol etmek ucuz ama işe yarıyor: elle çizilen modelde bir direğin kareden 1 cm taşması gözle fark edilmez, ama komşu binaya girip titremeye yol açar. Ayrıca hata mesajına modelin adını eklemek (`expect(x, key)`), sorunun hangi modelde olduğunu hemen gösterdi.
101. `--ff-only` birleştirmeden önce `origin/main`i de aynı yöntemle çekmek, başka bir yerden main'e girmiş bir değişiklik varsa işlemi durdurur. Böylece birinin yaptığı değişikliğin üzerine yanlışlıkla yazılmaz.
102. Bir oyunda "yönetim" eklerken asıl soru, çocuğun hangi kararı verip sonucunu göreceğidir. Kamyonet sayısı tek ve anlaşılır bir karar. Rota çizmek ise birçok küçük karar demek ve sonucu çocuğun gözünde birbirine karışır.
103. Yeni bir alan (`kamyonetOf`) eklerken trafik kodu derlenmedi. Trafik modülü dünyanın tamamını değil, yalnızca `TrafficWorld` arayüzünde yazan parçalarını görüyor. Bu iyi bir şey: trafik kodunun dünyadan neye bağımlı olduğu tek bir listede görünüyor ve testlerde sahte bir dünya vermek kolaylaşıyor.
104. `--ff-only` birleştirme main'i yalnızca ileri sarar. main'de `ses-ogut`ta olmayan bir commit varsa birleştirme durur ve sessizce bir birleştirme commit'i oluşturmaz. Böylece main, test edilip ekran görüntüsü alınmış kodun birebir aynısı olur.
105. Optimizasyonda kural "önce ölç". Burada ölçüm, beklenen şüphelileri temize çıkardı: karmaşık trafik simülasyonu ve büyük JS paketi sorun değil. Asıl yük, kimsenin dikkat etmediği küçük yaya ve araba modellerinden geliyor; tek tek ucuz olsalar da yüzlercesi bir araya gelince maliyet büyüyor.
106. LOD'u araç başına değil, bütün kalabalık için tek bir kararla uyguladım. İzometrik kamerada yakın ve uzak nesneler ekranda hemen hemen aynı boyda görünür, bu yüzden araç başına uzaklık hesaplamaya gerek yok. Tek kararla kod hem basit kalıyor hem her karede yüzlerce uzaklık hesabından kurtuluyor. Optimizasyonun bir yanı da gerekmeyen işi yapmamak.
107. İyileştirmenin gerçekten işe yaradığını ancak hedef cihazda ölçünce bileceğiz. Buradaki üçgen sayısı bir tahmin aracı. iPad'in ekran kartı, belleği ve Safari'nin davranışı başka darboğazlar çıkarabilir: örneğin yüksek çözünürlüklü ekranda piksel boyama maliyeti, üçgenden daha belirleyici olabilir.
108. Bulut ortamı geçici olduğu için her adımın sonunda gönderiyoruz. Bu oturum kapansa da kod, karar günlüğü ve CLAUDE.md'deki "kaldığımız yer" notu sayesinde yeni bir oturum işi kaldığı yerden alabilir.
## 13 Aralık 2026

109. "Yakınlaşınca daha az şey görünüyor, öyleyse daha hızlı olmalı" sezgisi, ekran kartının görünmeyeni kendisi elediğini varsayar. Burada bu varsayım tutmuyor: yüzlerce kopya tek parça olarak gönderildiği için ekran kartı ya hepsini çizer ya hiçbirini. Görünmeyeni ayıklamak bize, yani koda kalıyor.
110. Tarayıcı oyunlarında "kaydettim" demek, verinin kalıcı olduğu anlamına gelmiyor. Tarayıcı yer açmak ya da gizliliği korumak için siteleri temizleyebilir. Bu yüzden çocukların oyunlarında kayıt güvenliği önce gelir: şehrini kaybeden çocuk için hiçbir görsel iyileştirme telafi olmaz.
111. Dışarıdan gelen her dosyaya güvenilmez kabul edilerek bakılır. Bu yüzden açmadan önce dosyanın bize ait olup olmadığı, sürümü ve gerekli alanları denetleniyor. Böylece yanlış bir dosya, oyunu çökertmek yerine anlaşılır bir mesajla geri çevriliyor.
## 14 Aralık 2026

112. Ana ekrandan açılan uygulama, iPad'de Safari sekmesinden ayrı bir "kutu" gibi davranabilir: kendi deposu ve kendi kayıtları olur. Bu yüzden şehri cihaz içinde bir uygulamadan diğerine taşımanın en güvenilir yolu da dosya.
113. Başlangıç ekranını ayrı bir sahne olarak değil, oyunun üstüne bir katman olarak kurdum. Şehir zaten yüklü olduğu için "Devam et" anında açılıyor; yükleme beklemesi yok. Çocuğun ilk gördüğü şey de kendi şehri oluyor.
114. Bir sürümü yayınlamak, kullanıcının o sürümü gördüğü anlamına gelmez. Tarayıcı ve ana ekran uygulaması dosyaları önbellekte tutabilir. Bu yüzden "yayınladım" ile "kullanıcıda çalışıyor" arasında her zaman bir yenileme adımı vardır.
115. Ağaçların görünümünü her boyamada yeniden kurmak pahalı olurdu. Bu yüzden önce karlı ağaçların listesinden kısa bir "imza" (tek bir sayı) hesaplıyorum ve yalnızca bu imza değişince yeniden çiziyorum. Önce ucuz bir kontrol yapıp pahalı işi gerektiğinde yapmak, oyunlarda sık kullanılan bir yöntem.
116. Yükseklik haritaları çoğu zaman sayıyı renk olarak saklar. Bu karolarda yükseklik = kırmızı×256 + yeşil + mavi/256 − 32768 metre. Bu yüzden düz bir PNG resmi deniz dibinden dağ tepesine kadar her yüksekliği taşıyabiliyor. Deniz yüzeyi 0 m olduğu için denizi bulmak kolay: hesap sıfırın altında çıkan her yer deniz.
117. Veriyi oyun açılırken internetten indirmek yerine bir kez işleyip koda gömdüm (yaklaşık 22 KB). Böylece harita ağ olmadan da anında açılıyor, her seferinde birebir aynı çıkıyor ve veri sunucusu kapansa bile oyun etkilenmiyor. Veriyi yeniden üretmek gerekirse aynı betik (`scripts/istanbul-harita.py`) tekrar çalıştırılır.
118. Çizimden önce her üçgenin yüksekliğine bakıp su yüzeyinin altında kalanları atlıyorum. Böylece suyun nerede başladığını ayrıca hesaplamaya gerek kalmıyor: kıyı neredeyse dere de orada kesiliyor. Görüntüde bir şeyi gizlemek için bazen veriyi değiştirmek yerine çizilmesini engellemek yeterli.
119. Gerçek veriyi oyuna dökerken yüksekliği nasıl dönüştürdüğün en çok kıyıda belli olur. Tek bir çarpan ve sabit bir taban kullanırsan kıyı hep bir basamak olur. Alçak yerleri sıkıştırıp yüksekleri açan bir eğri kullanırsan (burada üssü 1'den büyük bir üs) kıyı yumuşar, tepeler yine belirgin kalır. Bu yaygın bir yöntemdir.
120. Bir özelliği tek haritaya özel yazmak yerine genel bir kurala bağlamak, yani "uzun deniz köprüsü asma köprü olur" demek, aynı emekle her haritaya değer katar. İleride İzmir eklendiğinde de kendiliğinden çalışır. Yalnızca o şehre ait olanlar, yani ikonik yapılar, ayrı tutulur.
121. Gerçek bir haritayı kaba bir ızgaraya indirirken dar ama önemli bir yer (Boğaz) kaybolmasın diye büyütürsün. Ama bu büyütme, yanındaki küçük kara parçasını (tarihî yarımada) yer. Buna çözünürlük ödünleşimi denir: her ızgara boyunda neyin korunacağına bilerek karar verilir. Burada çözüm, büyütmeyi yalnızca gereken bölgeyle sınırlamaktı.
122. `--ff-only` birleştirme, main'in ucu ses-ogut'un geçmişinde zaten varsa main'i ileri kaydırır ve ayrı bir birleştirme commit'i oluşturmaz. Main'de başka bir değişiklik varsa birleştirme durur. Böylece main'e bilmediğin bir şey sessizce karışmaz.
123. Kare bir haritada çerçeveyi küçültmek iki şeyi birden değiştirir. Hangi bölgenin görüneceğini (kapsam) ve her karenin kaç metreyi temsil ettiğini (çözünürlük). Kapsamdan vazgeçmek, ayrıntıyı bedavaya kazandırır.
124. Bir ızgarada kare kenarını k kat küçültmek, kare sayısını k² kat artırır. 1/3 kare, 9 kat iş demektir. Bu yüzden çözünürlük artışları hep beklenenden pahalı çıkar.
125. Yerleri haritadaki oranla değil enlem-boylamla saklamak "tek doğruluk kaynağı" ilkesidir. Alanı yalnızca bir yerde (veri dosyasında) tutarsan, onu değiştirdiğinde ona bağlı her şey (yapı yerleri, testler) kendiliğinden doğru kalır.
126. "Yayın başarılı" yalnızca otomatik testlerin geçtiğini ve dosyaların sunucuya yüklendiğini söyler. Haritanın gerçekten istediğin gibi görünüp görünmediğini senin cihazında denemen gerekir; bu ikisi ayrı doğrulamalardır.
127. Tarayıcılar hız için sitenin dosyalarını önbellekte (cache) saklar. Normal yenilemede bazen eski kopyayı kullanır. "Sert yenileme" (hard refresh) tarayıcıya "bu kez her şeyi sunucudan yeniden indir" der.
128. Trafikte "katlı ayrım" (iki yolu farklı seviyelerden geçirmek) kavşak beklemesini tamamen kaldırır. Gerçek şehirlerde de otoyollar kavşak yerine böyle bağlanır. Bedeli, daha çok yer ve daha yüksek maliyettir.
129. Yeni bir özelliği var olan bir yapının (burada raylı sistem ve teleferik hattı) kalıbıyla kurmak, sıfırdan yazmaktan daha az hata üretir. Kayıt, bağlantı ve kilit gibi işler zaten çözülmüş olur.
130. Bir ölçüm aracı (burada hata ayıklama satırı) yanlış değer gösteriyorsa ilk iş onu düzeltmektir. Yanlış sayaçla yapılan performans çalışması yanlış yere odaklanır. "Önce ölç, sonra düzelt" kuralı, ölçümün doğruluğundan başlar.
131. Aynı sahnede tek bir ayarı değiştirerek ölçmek (Yüksek ile Orta, gölge açık ile kapalı) bir tür "A/B karşılaştırması"dır. Diğer her şey sabit kaldığı için FPS farkının o ayardan geldiği kesinleşir.
132. Yolu yumuşatmak için kullandığım Chaikin yöntemi, kırık bir çizginin her köşesini iki yeni noktayla keser. İki tur sonra kare kare giden yol, kıyıyı izleyen doğal bir kavise döner, uç noktalar ise yerinde kalır.
133. Her adımı küçük tutup ayrı ayrı main'e almak (iskele, sonra vapurlar) sorun çıkınca nedenini bulmayı kolaylaştırır. Hangi değişikliğin neyi bozduğu, hangi yayında başladığına bakarak anlaşılır.
134. Not almak geliştirmenin parçasıdır: bir karar ya da ders yalnızca sohbette kalırsa kaybolur. Depoya yazılan not, sürüm geçmişiyle birlikte büyür ve aylar sonra "bunu neden böyle yapmıştık?" sorusunun cevabı olur.
135. Bir değeri iki yerde ayrı ayrı hesaplamak yerine bütünün içinden payını ayırmak (raylı payın ne kadarının vapur olduğu) tutarlılığı korur: parçaların toplamı her zaman bütüne eşit kalır.
136. Arayüzde bir ayarın tek bir evi olmalı. Ses ayarlarını Ayarlar paneline kopyalamak yerine oradan ses paneline bir kapı açtım: aynı ayar iki yerde olsaydı biri güncellenip öbürü eskide kalabilirdi.

**137.** Fast-forward birleştirme (`--ff-only`), main dalını yeni bir birleştirme kaydı oluşturmadan ses-ogut ucuna taşır. Geçmiş düz kalır ve yayına giden kod, test edilen kodla bayt bayt aynıdır. Dallar ayrıştıysa komut hata verir; bu bir emniyet kemeridir.

**138.** Oyunlarda ortam sesi çoğu zaman tek bir kayıt değildir. Birkaç sürekli katman (deniz, rüzgâr, uğultu) her zaman çalar, düzeyleri ise kameranın gördüğüne göre yumuşakça açılıp kısılır. Buna ses karıştırma (mixing) denir. Kalabalığı önlemenin en basit kuralı şudur: aynı anda yalnızca en baskın birkaç katman tam sesle çalar, gerisi kısılır. Kulak her şeyi birden duyunca hiçbirini ayırt edemez.

## 15 Aralık 2026

**139.** Ses gibi "duyulan" bir özelliği otomatik testle tam doğrulayamazsın. Ölçüm kısmı (kamera ne görüyor, hangi katman ne kadar açık) saf fonksiyon olarak ayrılırsa test edilebilir; kulağa nasıl geldiği ise insan denemesi ister. Bu yüzden kodu "hesap" ve "çalma" diye ikiye bölmek iyi bir alışkanlıktır.

**140.** "Sessiz ret" kötü bir deneyimdir: oyuncu bir şey dener, olmaz ve nedenini bilemez. İyi oyunlar reddi her zaman açıklar, örneğin "kıyıya kurulur" ya da "zaten var". Kodda bunun kolay yolu, "olur mu?" sorusunu (true/false) "neden olmaz?" sorusundan türetmektir: tek fonksiyon nedeni döner, öteki ona bakıp evet ya da hayır der. Böylece kural ile açıklama hiç ayrışmaz.

**141.** Hata bildirimi "kuramıyorum" gibi kısa olduğunda önce hatayı yeniden üretmeye çalış. Burada kurallar kâğıt üstünde doğruydu (246 kare kurulabiliyordu), sorun beklenti ile kural arasındaki farktı. Bazen "hata" kodda değil, oyuncuya verilen sözde (ipucu metninde) olur.

**142.** Çocuk uygulamalarında "ebeveyn kapısı" (parental gate) yaygın bir kalıptır. Satın alma, dış bağlantı ya da ayar gibi büyüklere ait bölümlerin önüne, çocuğun kolay geçemeyeceği küçük bir görev konur, örneğin iki basamaklı bir çarpma. Bu bir güvenlik kilidi değildir, kararlı bir çocuk geçebilir. Amacı yanlışlıkla girilmesini önlemektir; dükkân rafındaki üst raf gibi.

**143.** Birçok şehir kurma oyunu ızgara kullanır, çünkü komşuluk, bitişiklik ve yol bulma çok kolaylaşır. Çapraz ve eğri yol isteyen oyunlar ya yolu ızgaradan bağımsız eğriler olarak tutar (çok daha karmaşık), ya da bir hile yapar: simülasyon ızgarada kalır, yalnızca görüntü düzeltilir. "Simülasyon ile görüntü farklı olabilir" fikri oyun geliştirmede çok sık kullanılır.

**144.** Kuralları veriyle yönetmenin faydası: "hangi yapıya patika yeter?" sorusunun cevabı tek bir listede (`YAYA_YETER`) duruyor. Yeni bir yapıyı eklemek tek kelime ekleyip bir test yazmak demek; bağlantı, simge ve kapsam kodlarının hepsi o listeye baktığı için kendiliğinden doğru davranıyor.

**145.** Küçük değişiklikleri biriktirip birlikte yayına almak (batch) da, her birini tek tek almak da geçerlidir. Tek tek almak hatanın hangi değişiklikten geldiğini bulmayı kolaylaştırır. Birlikte almak ise daha az yayın ve daha az bekleme demektir. Değişiklikler küçük ve birbirinden bağımsızsa birlikte almak güvenlidir.

**146.** İyi bir öğretici okutmaz, yaptırır. Her adım bir koşulla biter (kamera kaydı mı, 4 kare yol var mı?) ve oyunun gerçek durumuna bakılarak denetlenir: buna olay tabanlı değil durum tabanlı ilerleme denir. Durum tabanlı olmanın faydası: çocuk adımı başka bir yoldan da yapsa (👉 yerine menüden Yol seçse) öğretici yine anlar. Koşul saf bir fonksiyonda (`adimBitti`) durduğu için Three.js açmadan test edilebilir.

**147.** Fast-forward birleştirme: main'de yeni bir şey yoksa Git birleştirme commit'i yapmadan main'i dalın ucuna taşır. `--ff-only` bunu şart koşar; iki dal ayrılmışsa birleştirmeyi reddeder ve geçmişin sessizce karışmasını önler.

**148.** Performansta ilk kural: tahmin etme, ölç. Bir parçayı kapatıp süreyi karşılaştırmak (ablation) en basit profil yöntemidir. Burada şüpheliler gölge, parıltı ve yağmurdu; ölçüm suçlunun AO olduğunu gösterdi. AO gibi bulanık efektler yarım çözünürlükte çizilebilir: piksel sayısı dörtte bire iner, sonuç zaten yumuşak olduğu için fark görünmez.

**149.** Her adımı ayrı yayına almak, bir sorun çıktığında suçluyu bulmayı kolaylaştırır: büyük ihtimalle son alınan tek değişikliktir.

**150.** Gönderim süresi ile FPS birlikte okununca darboğaz bulunur. İşlemci kareyi 6 ms'de hazırlıyor ama kare 33 ms'de çıkıyorsa, aradaki fark ekran kartının işidir; o zaman kodu hızlandırmak değil, çizilen piksel ve geçiş sayısını azaltmak gerekir.

**151.** Olumsuz sonuç da sonuçtur. Ana derinliği kullanma fikri kâğıt üstünde iyiydi ama ölçüm kazanç göstermedi; varsayılan yapmadık, yalnızca bir deneme anahtarı (`?ao=ana`) bıraktık. Kanıt yoksa kod karmaşıklığını üstlenmemek, sonra geri almak zorunda kalmaktan iyidir.

**152.** Ses dosyasını adıyla değil, metnin parmak iziyle (hash) eşleştirmek sağlamdır: 692 dosyanın hepsi tek tek elle bakılmadan doğru cümleye bağlandı. Metin değişirse iz de değişir, eski kayıt yanlış cümleyi okumaz. Bir de: Vite'ta `import.meta.glob(..., { query: '?url' })` dosyanın yalnızca adresini pakete koyar; 28 MB ses açılışta inmez, çalınacağı an iner.

**153.** Dokunma hedefi görünen şeyle eşleşmeli. Simge binanın üstünde havada duruyor; ekranda simgeye dokunulan nokta, haritada binanın arkasındaki bir kareye denk gelir. Bu yüzden önce simgelerin ekran konumuna bakıp (3B noktayı ekrana yansıtma, `project`) en yakınını seçiyoruz, yoksa dokunulan kareye bakıyoruz. Oyunlarda buna 'picking' denir.

**154.** Parmak izi (hash) tam eşleşme ister: "İlkokul" ile "İlkokul." arasındaki tek nokta bambaşka bir iz verir. Bu yüzden karşılaştırmadan önce metni bir kurala göre aynı biçime getirmek gerekir (normalleştirme). Burada kayıt bulunmazsa sondaki noktayı atıp bir daha deniyoruz.

**155.** Bağlılık sorusu (bu patika ana yola çıkıyor mu?) her seferinde yol aranarak değil, bir kez boyayarak çözülür: birbirine değen patikaları aynı renge boya (taşkın doldurma, flood fill), bir rengin herhangi bir karesi ana yola değiyorsa o rengin tamamı bağlı. Sonra her soru tek bakış. Yol ya da patika değişince boya yenilenir.

**156.** Zamanı ölçeklemek: oyunda gerçek zaman sıkıştırılır, ama her şey aynı oranda sıkışmak zorunda değil. Burada bir gün bir aya eşitlendi; mevsim artık 3 gün sürüyor ve havayı ay seçiyor. Tek bir sayıyı (`YIL.gun`) değiştirince ona bağlı her şey (yıl sayacı, kurak yaz, hava) etkilenir; bu yüzden bu sayıya bağlı testler de güncellendi. Geçişin yumuşak olması için ara aylara karışık olasılıklar verildi (Mart: çoğunlukla yağmur, bazen kar).

**157.** Dışarıdan gelen dosyayı yüklemeden önce üç şeye bak: adı beklenen listeyle bire bir mi (fazla ya da eksik yok), biçimi ötekilerle aynı mı (44.1 kHz, tek kanal, 128 kbps), ses düzeyi benzer mi (ortalama ses yüksekliği, dB). Sonra oyunun kendi eşleştirmesini çalıştır (npm run konusma) ve bir tanesini gerçekten tarayıcıda dinlet. Sayıların tutması, sesin çaldığını kanıtlamaz; ikisi de gerekir.

**158.** Ekran kartı bağlamı (WebGL context) tarayıcının elindedir: bellek darlığında ya da sekme uzun süre arkadayken geri alabilir. Bağlam gidince bütün dokular ve çizim verisi ekran kartından silinir. Three.js bunu bekler: bağlam geri gelince her şeyi yeniden yükler. Ama tarayıcı bağlamı hiç geri vermeyebilir; o zaman oyun şehri kaydedip temiz bir sayfa açtırır. İyi yazılım hatayı önlemeye çalışır, önleyemediğinde de kullanıcıyı boş ekranda bırakmaz (graceful degradation).

**159.** Kayıtlı ses parça parça birleşebilir ama sayıyı bilemez: 68 için ayrı, 69 için ayrı kayıt gerekirdi. Bu yüzden okunacak metni ekrandaki metinden ayırdık: ekranda "Şehrin refahı: 68" yazar, kulağa "Şehrin refahı iyi" söylenir. Aynı bilginin farklı ortam için farklı biçimi olabilir; yazı kesin sayıyı, ses ise anlamı taşır.

**160.** Yol bulmada "en kısa" her zaman "en güzel" değildir. Gemiye bir kenarın bütün su karelerinden başlamasını söyleyince en kısa yol harita kenarına yapışıp köşeyi dönüyordu. Çözüm: her su parçasından kenarın ortasına en yakın tek kareyi başlangıç yaptık. Ayrıca yolu adımlarla tuttuk ama görüntüde yumuşattık; yumuşatılmış çizgi daha kısa olduğu için gemi yanlış yerde görünüyordu. Her adımı çizgideki gerçek uzaklığına eşleyince düzeldi: aynı şeyin iki ölçüsü (adım ve uzaklık) karışırsa hata görünmez ama sonuç kayar.

**161.** Kullanıcının işini oyun üstlenebilir: çocuk kıyıya dokununca "burası eğimli" demek yerine oyun altını düzler. Ama otomatik düzeltme iki güvenlik ister: önce plan yap ve uygula, sonra sonucu yine denetle (kare suya döndü mü, liman gemi yolundan koptu mu); tutmuyorsa eski hâline geri al (rollback). İkinci olarak sabit kalması gerekenlere dokunma: yol ve bina köşeleri kilitli, düzlem onların yüksekliğine uyar. Ada bağlantısında da benzer bir fikir: yolları parçalara boyadıktan sonra (155. not) vapur hattı iki parçayı "aynı aile" yapar. Bunun için birleşim-bul (union-find) yapısı kullanıldı: her parça bir köke işaret eder, iki kökü bağlamak tek adımdır.

**162.** Bir varsayımı genişletmek: oyundaki bütün hizmet binaları kareydi (n × n), kod da her yerde tek sayıyla (boyut) çalışıyordu. Havalimanı 3 × 8 olunca önce bu varsayımın geçtiği yerleri aradık (22 yer), sonra hepsini binanın kendi eni ve boyuna (`b.w`, `b.d`) bağladık. Kayıt ve bina kaplama zaten en ve boy tutuyordu; ilk tasarımdaki bu küçük genellik şimdi işi kolaylaştırdı. Uçaklarsa simülasyona hiç girmedi: konumları saatten hesaplanan bir döngü (iniş, bekleme, kalkış). Görüntüde canlı, hesapta bedava; oyunu etkileyen tek şey günlük uçuş geliri.

**163.** Bir hızlandırmanın gizli varsayımı: Three.js ekran dışındaki nesneyi çizmemek için her nesnenin çevresine bir küre çizer ve onu saklar (önbellek). Biz de ağaçlardan yalnızca görüneni GPU'ya gönderiyorduk. İki hızlandırma birbirini bozdu: biz ağaç listesini değiştirdik ama Three.js eski küreyi kullanmaya devam etti, yeni bölgedeki ağaçları ekran dışı sanıp hiç çizmedi. Gölgeler ayrı geçişte çizildiği için orada kaldı; ipucu buydu. Önbelleğin altındaki veriyi değiştiren, önbelleği de geçersiz kılmalı (cache invalidation).

**164.** Bir özelliği bulmak, yapmak kadar önemli: ağaç silme Arazi aracında zaten vardı ama çocuk silmeyi "Yık"ta arıyor. Yeni bir kod yolu yazmak yerine Yık'ın katman listesine bir satır (ağaç) ekledik; vurgu, bedel, geri al gibi her şey mevcut düzenden geldi. Geri al için ayrıca kod gerekmedi, çünkü o, adımdan önceki kaydı saklıyor ve kayıt ağaç bilgisini zaten içeriyor. Yeni şeyi var olan bir kalıba oturtunca, kalıbın bütün özellikleri bedavaya gelir.

**165.** Kutu yerine çizgi: bir tekneyi kutulardan yapmak yerine üstten bakıştaki şeklini (sivri baş, yuvarlak kıç) iki boyutlu bir çizgi olarak çizdik, sonra bu çizgiyi yukarı doğru "çektik" (extrude). Kenarlara küçük bir pah (bevel) ekleyince köşeler yumuşadı. Tek bir yardımcı fonksiyon dört gemiyi de yaptı. Bedeli üçgen sayısı: ilk denemede havalimanındaki park uçağı bina bütçesini aştı ve bekçi test kırmızı yandı. Eğri parça sayısını ve pah basamağını azaltınca biçim aynı kaldı, üçgenler yarıya indi. Bütçe testleri tam bunun için var: güzelleştirirken farkında olmadan oyunu yavaşlatmayı engeller.

**166.** Listeyi koda değil veriye yazmak: yeniden okunacak kayıtları betiğin içine gömmek yerine ayrı bir metin dosyasına (`yeniden.txt`) yazdık. Dosyada ses dosyasının adı değil, metnin koddaki yeri var. Çünkü dosya adının sonundaki iz, metin değişince değişir; yer ise sabit kalır. Yeni bir bozuk ses bulunca betiğe dokunmadan dosyaya bir satır eklemek yeter. Betik bulamadığı satır için uyarı da verir; yazım hatası sessizce kaybolmaz.

**167.** Yetim dosyalar: bir metni değiştirince ona ait ses dosyasının adındaki iz de değişir; eski kayıt diskte kalır ama hiçbir metin onu çağırmaz. Oyun onu hiç çalmaz, yine de yayın paketine girer ve indirme boyutunu büyütür. Kayıtları yüklerken "listede olmayan dosya" denetimi bunları yakaladı (3 dosya). Bir şeyi bir anahtarla bulan her sistemde, anahtarı değişen eski kayıtları ara sıra temizlemek gerekir.

**168.** Hepsi ya da hiçbiri: oyun bir metni okurken onu cümlelere böler ve her cümleye kayıt arar; tek bir cümlenin kaydı yoksa bütün metni tarayıcı sesiyle okur (yarısı insan, yarısı robot sesi olmasın diye). Bu yüzden danışmanın uzun öğütleri, aradaki tek bir "Şunları deneyebilirsin." yüzünden hiç kayıttan çalmıyordu. Oylamada ise "5 saat" gibi sayılar her seferinde başka cümle demek: kayıt yapılamaz. Çözüm, okunan cümleyi sabitlemek ("Oylama birazdan bitiyor"), sayıyı yalnızca ekranda göstermek. Yeni test, oyunun kendi eşleştirme fonksiyonunu kullanıyor; böylece test ile oyun aynı kurala bakıyor.

**169.** Görünür durum, gizli sayaçtan iyidir: ipucunu 3 kez okuduktan sonra susturmak için iki yol vardı. Birincisi gizli bir sayaç: ayar "açık" görünür ama ses gelmez; oyuncu neden sustuğunu anlamaz. İkincisi ayarın kendisini kapatmak: panelde 💡 İpuçları kapalı görünür, merak eden açar ve sayaç sıfırlanır. İkincisini seçtik. Kararı da ayrı, saf bir fonksiyona (`secimOkunacak`) koyduk: ekran, ses ya da tarayıcı olmadan test edilebiliyor.

**170.** Hızlı ileri birleştirme (fast-forward): `main`'e alırken `--ff-only` kullanıyoruz. Bu, main'de olmayan yeni bir birleştirme kaydı yaratmaz; main'in işaretçisini ses-ogut'un ucuna kaydırır. Böylece iki dalın geçmişi aynı kalır, yayındaki sürümün hangi kayıt (1f293cb) olduğu tam bellidir. Main'de bizim bilmediğimiz bir değişiklik varsa komut durur; sessizce karıştırmaz.

**171.** Üzerine yazma ve doğrulama: yeni 5 kayıt eskileriyle aynı adı taşıdığı için kopyalamak eskilerin yerine geçirdi; kod hiç değişmedi. Önce `cmp` ile dosyaların gerçekten farklı olduğunu (yani yeni kayıt geldiğini) denetledik, sonra eksik listesinin 0 kaldığını gördük.

**172.** Ses dosyası ve tarayıcı önbelleği: yayına giden yeni mp3'ler eskileriyle aynı adı taşıdığından, Vite derlemede dosya adına içeriğe göre bir karma (hash) ekler. İçerik değişince karma da değişir, böylece tarayıcı eski kaydı önbellekten çalmaz, yenisini indirir.

**173.** Oyun zamanı ve gerçek zaman: simülasyon her şeyi oyun saniyesiyle sayar; ⏩ basınca bir gerçek saniyede 3 oyun saniyesi geçer. Çocuğu bekleyen bir iş (komşu olayı) bu yüzden hızlı modda 3 kat kısalıyordu. Çözüm, o sayacı oyunun hızına bölmek (`sec / hiz`): böylece yalnızca bu sayaç gerçek saniyeyle akar, geri kalan şehir hızlı kalır.

**174.** Önbellek anahtarına mevsimi katmak: kapsama haritası pahalıdır, yalnızca anahtarı değişince yeniden hesaplanır (bina, yol, patika sürümleri). Havuz kışın daha az hizmet verince harita da değişmeli; bu yüzden anahtara bir bit daha ekledik (`yazAcik`). Ay değişip mevsim dönünce anahtar değişir, harita bir kez yeniden hesaplanır; ötekiler aynı kalır.

**175.** Ekranda güzel duran ayraç, seste sorun çıkarabilir: ipucu ekranda "Evler için alan boya · Şehir: ..." diye tek satır. Oyun okurken metni nokta, ünlem, iki nokta gibi işaretlerden cümlelere böler ve her cümleye kayıt arar. "·" bu işaretlerden değil; birleşik "cümlenin" kaydı olmadığı için bütün metin tarayıcı sesine düşüyordu. Çözüm, ekrana yazılanla okunanı ayırmak: okurken parçaları ayrı cümle yapıp fiyat gibi sayılı parçaları atlıyoruz.

**176.** Tembel yükleme (lazy loading): oyunun 35 MB'ı ses kaydı ama açılışta indirilmiyor. Vite her kaydın yalnızca adresini pakete koyuyor, dosya ilk çalındığında tarayıcı onu getiriyor. Bu yüzden 300 yeni kayıt eklemek açılışı yavaşlatmaz, yalnızca toplam boyutu büyütür. Boyutu küçültmenin yolu ise bit hızı: konuşma müzik değildir, 128 yerine 48 kbps mono çoğu kulakta aynı duyulur ve dosyayı üçte birine indirir.

**177.** Dik izdüşümde (ortografik kamera) uzaklık yoktur: yakın ve uzak nesne aynı boyda görünür. Bu yüzden Three.js nokta boyutunu dünya birimi değil piksel sayar; havai fişek kıvılcımları önce 0.16 piksel çıkıp görünmedi. Çözüm: dünya biriminin kaç piksele denk geldiğini (tuval yüksekliği / görünen alan yüksekliği) her karede hesaplayıp nokta boyunu ona göre vermek. Yakınlaşınca kıvılcım da büyür.

**178.** Tek yuvalı otomatik kayıt tehlikelidir: "en son yazan kazanır". Aynı yuvaya başka bir şehir (deneme haritası, ikinci sekme, yeni harita) yazınca öncekinin izi kalmaz. Yaygın çözüm, üstüne yazmadan önce eskisini bir yedeğe kaydırmaktır (bilgisayarlardaki "önceki sürüm", çöp kutusu mantığı). Bir ders daha: kayıt verisi tarayıcıda (localStorage) durur; tarayıcı verisini temizlemek, başka tarayıcı ya da cihaz kullanmak da şehri "kaybettirir". Önemli şehirleri 💾 dosya olarak da saklamak en sağlam yoldur.

**179.** "Hiçbir şey olmadı" hatalarının çoğu aslında "oldu ama görünmedi" hatasıdır. Dosya seçilince oyun bir onay sorusu soruyordu; soru menünün ekran dışındaki altına çıktığı için kullanıcı hiç görmedi. Arayüzde bir tepki verdiğinde, tepkinin göz önünde olduğundan emin olmak (kaydırmak, odaklamak, sesli söylemek) işin yarısıdır. İkinci ders: tarayıcılar arasında küçük farklar vardır; iPad Safari, sayfaya eklenmemiş dosya seçicisinde seçim olayını bazen kaçırır.

**180.** Telefona uyum için ayrı bir “mobil sürüm” yazmak yerine aynı arayüze CSS medya sorgusu eklendi: `@media (max-width: 560px), (max-height: 460px)`. Yükseklik koşulu önemli: yatay telefon 844 piksel geniştir, yalnızca genişliğe bakılsaydı bilgisayar sanılırdı. Sığmayan şeyi küçültmek yerine öncelik sırası koyduk: hep gereken (saat, hız, para) görünür, ara sıra bakılan (su, trafik) bir dokunuşla açılır. Buna “aşamalı açığa çıkarma” denir. Kırmızı uyarı noktası için JavaScript yazmadık; CSS `:has()` seçicisi “içinde eksik su göstergesi olan şerit” diye sorabiliyor.

**181.** Komşuların mantığını `sim/komsular.ts` içinde “saf fonksiyon” olarak yazdık: `komsuSaat(dünya, durum)` yalnızca verilen sayılara bakar, ekrana ya da tarayıcıya dokunmaz. Bu sayede testte gerçek şehir kurmadan, “fırın 1, tarla 0” diyen sahte bir dünya verip bütün akışı (tanışma, rica, teşekkür) bir saniyede deneyebildik. Bir de tasarım dersi: denemede gelişmiş şehirde komşular zaten var olan şeyleri isteyip bir saat sonra teşekkür ediyordu. Kural “rica gerçek bir eksiği göstermeli” olarak düzeltildi. Bu hatayı test değil, oyunu oynatarak görmek buldu.

**182.** Günlükte “ne oldu” bilgisini toplamak için iki yol vardı: haber balonuna giden her şeyi kaydetmek ya da önemli yerlerde açıkça “günlüğe yaz” demek. İkincisini seçtik. Haberlerin çoğu anlık (“yangın çıktı”, “maç başladı”); bir ay sonra okununca anlamsız. Ölçüt şu: bir ay sonra okununca çocuğa hâlâ “ben bunu yaptım” dedirtiyor mu? Yangının söndürülmesi, kazanılan rozet ve komşunun hatırası bu ölçüte uyuyor, “yangın çıktı” uymuyor. Kayıt olayın kaynağında yapılınca hangi olayın günlüğe girdiğine kod okuyarak karar verilebiliyor.

**183.** Takip modunda “bu kamyon ne taşıyor?” sorusunun cevabını sonradan tahmin etmek yerine, aracın yola çıktığı satıra küçük bir etiket (`amac`) ekledik. Bilgi en doğru hâliyle doğduğu yerde bulunur; sonradan tahmin etmeye çalışmak belirsizlik yaratır (aynı kamyonet bazen paket, bazen ekmek taşır). Bu alanı simülasyon hiç okumuyor, yalnızca ekrandaki kart okuyor; bu yüzden oyunun işleyişi değişmedi, testler aynı sonucu verdi. Kamera takibinde de bir kural koyduk: çocuk haritayı kendisi kaydırırsa takip hemen bırakılır. Oyuncunun eli her zaman otomatik hareketten önce gelir.

## 16 Aralık 2026

**184.** Okun yanındaki yeşil halkanın yarıçapını elle seçmedik; oyunun kapsam formülünden hesapladık. Okulun gücü uzaklıkla `güç × (1 − 0,7 × (uzaklık/menzil)²)` diye azalıyor; bunu “yeterli” eşiğine eşitleyip uzaklığı çözünce halkanın yarıçapı çıkıyor. Böylece ekranda gösterilen ile oyunun gerçekten uyguladığı kural aynı kaynaktan geliyor: biri değişirse öteki de kendiliğinden değişir. Elle yazılmış bir sayı olsaydı, ileride kapsam ayarlanınca halka yalan söylemeye başlardı. Test de tam bunu denetliyor: halkanın kenarında kapsam tam eşikte mi?

185. **Kısmi puan ve “en etkili yer”.** Erişilebilirlikte bir ev ya tam ya hiç sayılınca çocuk bir bank koyduğunda hiçbir şey değişmiyordu: geri bildirim yoktu. Her öğeye üçte bir puan verince her adım çubukta görünür (oyun tasarımında “ilerleme hissi”). Gösterilecek evi seçerken de her eve tek tek bakmak yerine bir toplam tablosuyla (integral image) “bu evin çevresinde kaç eksik ev var” sorusu sabit sürede yanıtlandı; en kalabalık eksik bölge seçilince tek bir bank birçok evi birden düzeltir.

186. **Sürümlü teslimat.** Seslendirme tablosu artık numaralı paket: açık paket kapanana (sesler oyuna eklenene) kadar aynı numarayla yenilenir, kapandıktan sonra bir daha değişmez. Numarayı tek bir dosyada (`paket.txt`) tutmak “şu an hangi paketteyiz?” sorusunun tek doğru yanıtını verir; betik ve insan aynı kaynağa bakar.

187. **Kesintisiz ses döngüsü.** Bir kaydı döngüye alınca sonundan başına geçişte “tık” ya da ani değişim duyulur. Çözüm: parçanın son birkaç saniyesini başına, biri sönerken öteki açılarak (eşit güçte geçiş: karekök eğrileri) bindirmek; böylece son örnek, doğal olarak bir sonraki örneğe (başa) akar. Oyunda ses düzeyi de anlık değil `setTargetAtTime` ile birkaç saniyede değişir: kamera okula yaklaşınca cıvıltı yumuşakça yükselir.

188. **Kuyruk ve öncelik.** Eskiden her yeni konuşma çalanı kesiyordu; deprem haberini sıradan bir trafik uyarısı yarıda bırakıyordu. Şimdi iki tür konuşma var: çocuğun dokunuşuyla gelen (hemen keser, çünkü çocuk o an onu bekliyor) ve kendiliğinden gelen (sıraya girer). Sıra kısa tutulur (en çok iki bekleyen), yoksa çocuk dakikalar önceki haberleri dinler. Bu “sınırlı kuyruk” deseni bildirim sistemlerinde yaygındır. İkinci ders: bir düzeltmeyi ortak bir fonksiyona (metin temizliği) koymak, o fonksiyona bağlı her şeyi değiştirir; ölçünce üç kaydın bozulacağı görüldü, kural yalnızca kayıt aramanın ikinci denemesine taşındı.

189. **Gerçek zaman ile oyun zamanı.** Oyunun içindeki saat hızlanır, durur; ekran süresi ise çocuğun gerçek dakikasıdır. Sayaç bu yüzden oyun tikinden değil, kareler arasındaki gerçek süreden ilerler. Sekme gizlenince tarayıcı kare çizmeyi durdurur; dönünce iki kare arasında dakikalar görünür. Bu büyük boşluk “ekrana bakılmadı” sayılır, uzunsa sayaç sıfırlanır (mola verilmiş). Sürüm bilgisi de derleme anında koda gömülür (`define`): oyun çalışırken git’e soramaz, derleyen araç sorar ve sonucu sabit metin olarak yazar.

190. **“Kim yaptı?” bilgisi.** Aynı işlev (aracı seç) hem çocuğun dokunuşuyla hem oyunun kendisi tarafından çağrılıyordu; işlev farkı bilmediği için her seferinde konuşuyordu. Çözüm, çağrıyı bir “sessiz” sarmalayıcıyla yapmak: sarmalayıcı bir bayrak kaldırır, içerideki seçimler okumayı atlar, çıkışta bayrak eski hâline döner (`try/finally`, hata olsa bile). Böylece onlarca seçim işlevine tek tek parametre eklemek gerekmedi.

191. **Simge tek anlam taşımalı.** Aynı simge iki şeyi gösterirse (🚸 hem yaya geçidi hem okul servisi) çocuk karıştırır. Bu yüzden simgeyi değiştirirken eski kullanım yerlerini de taradık ve okul servisine kendi simgesini (🚌) verdik. Arayüz tasarımında buna “görsel dilin tutarlılığı” denir: bir simge = bir anlam.

192. **Kural ile görüntü birlikte gelmeli.** Banket yalnızca çizilseydi yayalar yine bulvarın ortasından geçerdi ve çocuk “duvarın içinden yürüyor” derdi; yalnızca kural olsaydı yayaların neden dolandığı anlaşılmazdı. Bu yüzden önce kuralı (yol bulmada geçiş maliyeti sonsuz) test ile sabitledik, sonra aynı veriden (`BANKET.turler`) görüntüyü çizdik: tek kaynak, iki kullanım.

193. **Taşkın doldurma (flood fill) ile “nereye kadar?” sorusu.** Şehirlerarası yolu bulmak için harita kenarındaki yol karelerinden başlayıp komşu yol karelerine yayıldık; bölgeye yaklaşan karede yayılmayı durdurduk. Boya programlarındaki kova aracı da aynı yöntemi kullanır. Her karede “yakında bölge var mı?” sorusunu tek tek saymak yerine tümleşik sayaçla (integral görüntü) sabit sürede yanıtladık; böylece 128’lik haritada da hızlı kalıyor.

194. **Fiyat bir davranış ayarıdır.** Gişe ücretini sürücünün rota hesabına “ek süre” olarak koyduk. Ucuz gişede otoyol hâlâ en kısa yoldur; pahalı gişede bedava cadde daha “ucuz” görünür ve araçlar oraya kayar. Böylece tek bir ayar hem geliri hem trafiğin nereden akacağını değiştirir. Gerçek şehirlerde köprü ve otoyol ücretleri de bu yüzden tartışılır: para mı kazanılsın, trafik mi dağıtılsın?

195. **Gürültülü test ile gerçek hata ayrımı.** Gişe eklenince “şehir dışı yolculuk oranı %5’ten fazla” testi düştü (%4,3). Gişeli ve gişesiz karşılaştırınca oran aynı kod içinde bile çalıştırma sırasına göre %5,6 ile %10,5 arasında oynadı: ölçüm oynak. Gişede kuyruk en çok iki araç, yani sıkışma yok. Gişe yavaşlamasını %55’ten %30’a indirdik; daha gerçekçi ve test geçiyor. Ders: kırmızı test her zaman kodun bozuk olduğunu söylemez, ama nedenini ölçmeden eşiği değiştirmemek gerekir.

196. **Ekranda gördüğün yer, dokunduğun yer değildir.** Üç boyutlu oyunda tıklama bir “ışın” gönderir; ışın zemine değdiği kareyi seçer. Havada duran bir köprü ise ekranda zemindeki karesinden yukarıda görünür (burada 30 piksel). Çözüm: ışını zemine varmadan önce köprünün yüksekliğinde kısa adımlarla yürütüp tablaya değip değmediğine bakmak. Hata ayıklarken ilk iş, kuralın mı yoksa dokunuşun mu yanlış olduğunu ayırmaktı: kural testte doğru çıktı, sorun dokunuştaydı.

197. **Ekranda doğru, seste eksik.** Talep kartı üç bölgeyi de doğru gösteriyordu, ama sesli okuma yalnızca birini seçiyordu: gözle bakan için doğru olan, kulakla dinleyen için yanlıştı. Arayüzde aynı bilgiyi iki yoldan veriyorsan (yazı ve ses) ikisini ayrı ayrı denetlemek gerekir. Bu düzeltmede yeni cümle yazmadık; var olan, kaydı yapılmış cümleleri sıraya dizdik, böylece yeni ses kaydı gerekmedi.

198. **Unutulan durum, sonraki işi bozar.** Fareyle yakınlaştırınca kamera imlecin altındaki noktayı sabit tutar; bunun için o noktayı bir değişkende saklar. Ama iş bitince değişken silinmiyordu. Sonra 📍 düğmesi kamerayı olaya götürüp yakınlaştırınca, eski nokta hâlâ “beni sabit tut” diyordu ve kamerayı geri kaydırıyordu. Ders: bir işlem için tutulan geçici bilgi (imleç noktası, izlenen araç) başka bir işlem başlayınca temizlenmeli. Bu yüzden kameraya tek bir `odakla` kapısı açtık: yer gösteren her düğme oradan geçiyor ve önce eskiyi temizliyor. Hatayı önce testte yeniden ürettik (eski yol 2 kareden çok kayıyor), sonra düzelttik.

## 17 Aralık 2026

199. **Sessiz sınır.** Çizimde her araç türüne önceden bir “koltuk sayısı” ayrılır (GPU’ya her karede kaç kopya gideceği). Görev araçlarına 24 koltuk vermiştik, çünkü itfaiye, ambulans azdır. Sonra kargo kamyoneti işleri arttı (kargo, buğday, ekmek, ürün) ve aynı anda 100’ü geçti; 24’ten sonrakiler sessizce çizilmedi. Hata yok, uyarı yok, yalnızca görünmeyen araçlar. Takipte fark edildi, çünkü kamera görünmeyen aracı izlemeye devam etti. Ders: sabit bir sınır koyduğunda, o sınırın aşıldığını söyleyen bir test de yaz. Buradaki test bir gün boyunca her türün en çok sayısını ölçüp koltuk sayısıyla karşılaştırıyor.

## 18 Aralık 2026

200. **Bütçe bir kural değil, bir karardır.** Her bina modeline 1.500 üçgen sınırı koymuştuk, çünkü bir evden şehirde yüzlerce kopya olur: 100 bin üçgen fazlası FPS’i düşürür. Ayasofya ise şehirde tek. 2.500 üçgen, ekranda zaten çizilen 300-400 binin %1’inden az. Aynı sınırı herkese uygulamak yerine “kaç kopyası olacak?” diye sormak gerekir: çok kopyalı şey ucuz olmalı, tek ve göz alıcı olan pahalı olabilir. Oyun geliştiricileri buna “kahraman nesne” (hero asset) der. Testte de bunu yazılı kural yaptık: `tek` işaretli yapıya 5.000, ötekilere 1.500.

201. **Yardımcı fonksiyon bir sözlüktür.** Ayasofya için yazdığımız `minareAyrinti` (kaide, gövde, şerefeler, petek, külah, alem) öteki iki camide de işe yaradı: Sultanahmet’in altı minaresi ve Süleymaniye’nin dört minaresi birer satır oldu. Yalnızca şerefe sayısı ve boy değişiyor. Önce tek bir örneği dikkatle yapıp ondan tekrar kullanılabilir parçalar çıkarmak, beş binayı ayrı ayrı sıfırdan çizmekten hem hızlı hem tutarlıdır. Bir parçayı düzeltince (şerefe aralığını 3 şerefeye göre yeniden ayarladık) hepsi birden düzelir.

202. **Kare olmayan şeyler kare varsayımlarını ortaya çıkarır.** Kıyı denetimi “binanın çevresinde su var mı?” diye bakıyordu ama alanı `boyut × boyut` sayıyordu. Kare binalarda bu doğruydu. Dolmabahçe ise 1×3 uzunluğunda; eski hesap yalnızca ilk karesine bakıyordu, kıyı boyunca uzanan sarayın suyu “görülmüyordu”. Düzeltme küçüktü (fonksiyona ikinci bir boy, `m`, eklemek), ama bulmak için yeni bir biçim gerekti. Yazılımda gizli varsayımlar genellikle ilk kez farklı bir şey geldiğinde görünür; o yüzden yeni biçim eklerken eski kuralları onunla birlikte test etmek iyi bir alışkanlıktır.

203. **Rastgele sayı akışı ortak bir kaynaktır.** Yayaların bir kısmını durağa yollamak için önce tohumlu zar (`rng.next()`) kullandık; iki ilgisiz test bozuldu (araç sayısı, sabah trafiği). Neden: aynı zar herkesin kullandığı tek bir sayı dizisi; bir yerde fazladan bir zar atınca sonraki bütün kararlar kayar. Çözüm, bu karar için diziden çekmek yerine yayanın numarasından türetilen bir karışım (`hash2`) kullanmaktı: aynı sonuç her zaman çıkar, öteki kararlar etkilenmez.

204. **Şansa bağlı test, gizli bir tasarım hatasını gösterebilir.** Yeni olaylar eklenince ‘olaylar kendiliğinden çıkar’ testi bozuldu. İlk tahmin seçim kodumuzdu ama kodu geri alıp denedik: hata sürdü. Kayıt bastırınca gerçek ortaya çıktı: 1500 saniyede yalnızca 2 olay denemesi oluyordu ve ikisi de o kasabada binası olmayan türü (arıza, park temizliği) seçip boşa gidiyordu. Eski testin geçmesi şanstı. Çözüm: önce şehirde gerçekten uygun binası olan türleri süzmek. Böylece hem test sağlam hem oyunda boşa deneme yok. Ders: bir test ‘ilgisiz’ bir değişiklikle bozulunca, değişikliği tek tek geri alıp sebebi daraltmak tahmin yürütmekten hızlıdır.

205. **Rastgele, düzenli görünmeyebilir; düzenli rastgelelik daha doğal durur.** Her binaya 16 renkten bağımsız biri verilseydi şehir ‘konfeti’ gibi görünürdü. Gerçek mahallelerde ise yakın evler benzer tonlardadır. Bu yüzden iki katmanlı seçim yaptık: önce her 8×8 mahalle bir ton ailesi alır (sıcak, serin, yeşil, nötr), sonra binaların çoğu o aileden, birazı başka aileden seçilir. Oyunlarda ve doğa benzetimlerinde bu yaygın bir yöntemdir: büyük ölçekte bir desen, küçük ölçekte gürültü. Bir de ders: ilk paletimiz çok açıktı, testler geçti ama ekranda fark zor görülüyordu. Görsel işler testle değil gözle doğrulanır.

206. **Ölçüt, hedefi değil sonucu ölçmeli.** Mahalle puanında ‘yollar ızgara mı?’ gibi bir biçim kuralı koymadık; ‘evlerin çoğunun yürüme mesafesinde dükkân var mı?’ gibi sonuçlara baktık. Böylece çocuk eğri sokaklı, dağ köyü gibi bir mahalle de kursa yıldız alabilir. Bir de ‘kat hiç düşmez’ kararı: rozet sayacı (ör. gönüllü sayısı) düşse ya da şehir değişse bile kazanılmış kat geri alınmaz. Çocuk için ödülün elinden gitmesi cezaya döner; ilerleme yalnızca ileri gider. Bu tür kararlar kodda küçük bir `if` ama oyun deneyiminde büyük fark yaratır.

207. **Bir sorunun iki kolu olunca çocuk ikisini de görmeli.** Barajdaki su iki yönden değişir: giren (yağmur; depo ve orman bunu artırır) ve çıkan (her gün kullanım; kampanya bunu azaltır). Eskiden depo sayısı girişi değiştirmiyordu, yani ‘10 depo kursam ne olur?’ sorusunun cevabı ‘hiçbir şey’ydi. Şimdi her araç tek bir kola dokunuyor ve su kartı hangisinin sorun olduğunu söylüyor. Danışmanın yalnızca tek öneri vermesi de bilinçli: altı öneriyi birden gören çocuk hiçbirini yapmaz. Test tarafında da bir yöntem öğrendik: hava gibi rastgele bir durumu test etmek için nesnenin o özelliğini testte geçici olarak ‘sabitledik’ (`Object.defineProperty`), böylece sonuç şansa bağlı kalmadı.

**208. Rota motorunda "durum" ne demek?** A* her adımda bir durumdan komşu durumlara geçer. Bizde durum yalnızca kare; araç bir kareye hangi yönden geldiğini bilmez. Tek yön için bu yeter, çünkü karar "a'dan b'ye geçilebilir mi" sorusudur (kenar kuralı). Ama "köprüde dönme" kuralı geliş yönüne bağlı; bunun için ya durumu kare×yön yaparsın (4 kat büyür) ya da yalnızca katlı karelere ayrı bir "üst kat" düğümü eklersin. İkincisi ucuz: kuralı gereken yerde grafiği büyütürsün.

**209. Hep ya da hiç: neden tek bir sayı bütün cümleyi tarayıcı sesine düşürür?** Oyun bir cümleyi kayıtlı parçalara bölmeye çalışır; bir parça bile eşleşmezse bütününü tarayıcı sesiyle okur (yarısı insan, yarısı robot sesi kulağa kötü gelir). "Bugün 12 / 30 paket" gibi sayılı bir parça hiçbir zaman kaydedilemez, bu yüzden yanındaki kayıtlı "Kargo deposu" da robot sesine gider. Çözüm: ekranda sayıyı göster, okunan hâli sayısız tut. İkinci ders: metni kodun içinde birleştirme; veri dosyasında olmayan cümle seslendirme listesine hiç girmez.

**210. Kenar maliyeti ve "ideal süre" adaleti.** Bizim A* bir kareye girmenin maliyetini yalnızca o kareye bakarak hesaplıyordu. Yokuş ise yöne bağlı: aynı kare yukarı çıkarken pahalı, inerken ucuz. Bu yüzden iki kare arasına bir "kenar maliyeti" ekledik (a'dan b'ye). Bu ek her zaman sıfır ya da artı olduğu için A*'ın tahmini (kuş uçuşu en hızlı süre) hâlâ iyimser kalıyor ve en kısa yolu bulma garantisi bozulmuyor. İkinci incelik: trafik puanı "gerçek süre / ideal süre" oranıyla ölçülüyor. İdeal süreye yokuşu katmasaydık, tepeli şehirler hiç kalabalık olmasa bile "trafik kötü" görünürdü. Yokuşu ideal süreye kattık; böylece oran yine yalnızca kalabalığı ölçüyor, yokuş ise yolculuk süresinde ve danışmanda görünüyor.

**211. Güçlü bağlı bileşen: "gidebiliyorum ama dönemiyorum" nasıl bulunur?** İki yönlü yollarda bir kareden ötekine gidebiliyorsan dönebilirsin de. Tek yön bunu bozar: bir çıkmaz sokağı tek yön yaparsan içeri girilir ama çıkılamaz. Hangi binaların bu duruma düştüğünü bulmak için yol ağını "güçlü bağlı bileşenlere" ayırdık: aynı bileşendeki her kare ötekine gidip gelebilir. Kosaraju yöntemi bunu iki taramada yapar: önce ileri yönde gezip her karenin bitiş sırasını yazar, sonra okları ters çevirip bu sıranın tersinden gezer; her yeni gezinti bir bileşen olur. En çok binanın bağlı olduğu bileşen "şehrin ana ağı" sayılır, dışında kalan binalar için uyarı çıkar. Ağın her karesine bir kez bakıldığı için 128×128 haritada bile anında biter.

**212. Kavşakta öncelik: kural mı, yol mu?** Gerçekte katılım rampası ayrı bir şerittir: yan yoldan gelen araç hızlanır, ana yoldaki boşluğu görüp karışır. Biz bunu ayrı yol çizdirmek yerine bir kavşak kuralıyla yaptık: ana yön hiç durmaz, yan yön yalnızca kavşak ve hemen öncesi boşken girer. Simülasyonda “boşluk kollamak” iki soruya iner: kavşağın içinde ana yönden araç var mı, ve ana yoldan kavşağa yarım kareden yakın biri geliyor mu? İkincisini her adımda bir kez hesaplayıp bir kümeye koyduk (her araç için tek tek bakmak yerine). Ana yönü de oyuncuya sormadık: daha çok kolu, daha büyük yolu ve çift yönlü kolu olan eksen ana yol sayılır. Böylece tek yönlü bir giriş yolu kendiliğinden “yan yol” olur. Sonuç: yoğun ana yolu olan T kavşakta aynı sürede yol verden yaklaşık 1,5 kat yolculuk.

**213. Durum uzayını büyütmek: aynı kareyi iki düğüm saymak.** Rota bulucu (A*) normalde "hangi karedeyim" diye düşünür. Ama köprüden dönülmeyen bir kavşakta bu yetmez: aynı karede olsan bile kuzeyden geldiysen yalnızca güneye, batıdan geldiysen yalnızca doğuya gidebilirsin. Yani "nereden geldim" de durumun parçası olmalı. Her kareyi dört yönle çarpsak rota bulucu dört kat yavaşlardı. Biz yalnızca katlı kavşak karelerini iki düğüme böldük: alt kat (kuzey-güney) ve üst kat (doğu-batı). Kavşağa doğu-batı yönünde giren araç üst kat düğümüne girer ve oradan yalnızca doğu-batıya çıkar. Şehrin geri kalanı hiç değişmez. Bu küçük hile, oyun yapımında çok kullanılan bir fikir: kuralı değiştirmek yerine haritayı, kuralın kendiliğinden doğru çalışacağı biçimde yeniden çizmek.

**214. Tasarımı ölçerek seçmek: sezgi neden yanılır?** Yonca kavşağı kurarken "bağlantı halkasını bulvar yapalım, daha çok araç taşısın" demek mantıklı görünüyordu. Ölçünce tersi çıktı: halka koldan büyük olunca rota bulucu onu kestirme sanıp bütün trafiği oraya yığdı, yolculuk sayısı 1070'ten 800'e düştü. Bunu bulmanın yolu her seçeneği aynı senaryoda, aynı süre çalıştırıp tek bir sayıyla (tamamlanan yolculuk) karşılaştırmaktı. İkinci ders: bir sorun çoğu zaman tek nedenli değildir. Elle bağlantı kötüydü çünkü (1) rampa ana yolun iki yönünü birden kapatıyordu, (2) rampa yanlış ekseni ana yol sanıyordu. İkisini ayrı ayrı düzeltip her seferinde yeniden ölçmek, hangisinin ne kadar katkı verdiğini gösterdi. Kural: önce ölç, bir şeyi değiştir, yeniden ölç.

**215. Veri ile oynatıcıyı ayırmak.** Akademi dersini kodla değil veriyle yazdık: `data/akademi.ts` yalnızca adımları (metin, tür, neyi gösterecek) tutar; `ui/ders.ts` ise her dersi oynatabilen genel bir oynatıcıdır. Su akademisini eklemek için yeni kod gerekmez, yeni bir adım listesi yeter. Aynı fikri ilk öğreticiden ödünç aldık: balon, noktalar, Dinle düğmesi aynı. İkinci küçük ders: "bitti mi" kararını veren işlevi (`dersAdimBitti`) ekrandan ayrı, saf tuttuk; böylece tarayıcı açmadan test edilebiliyor. Kural: değişecek olanı (içerik) veride, değişmeyecek olanı (davranış) kodda tut.

**216. Olay kabarcıklanması (event bubbling) ile tek yerden davranış eklemek.** Çekmecede yirmiden fazla çeşit düğme var ve her birinin kendi tıklama işi var. Hepsine "bir de çekmeceyi kapat" satırı eklemek yerine çekmecenin kendisine tek bir dinleyici koyduk. Tarayıcıda bir düğmeye tıklanınca olay önce düğmede çalışır, sonra kabarcık gibi üstteki kutulara doğru yükselir. Böylece düğmenin kendi işi (Cadde'yi seçmek) önce biter, ardından çekmecedeki dinleyici "bu son seçim miydi?" diye bakar ve kapatır. Kararı da saf bir işleve (`cekmeceKapanir`) koyduk: hangi düğme, kilitli mi, alt seçici var mı → kapansın mı. Yeni bir seçici eklendiğinde tek yapılacak iş, adını listeye eklemek.

**217. Mobil arayüz: başparmak haritası.** Telefonda soru "düğme nerede güzel durur?" değil, "başparmak buraya kaç kez uzanacak?" sorusudur. Yatayda iki başparmak alt köşelere, dikeyde tek başparmak ekranın alt üçte birine rahat uzanır. Bu yüzden sık dokunulanlar (kategoriler, onay, geri al) altta, yalnızca bakılanlar (para, nüfus, saat) üstte durur. Ekranın ortası haritanındır; paneller iş bitince kendiliğinden kapanır. Kalın parmak dokunduğu yeri kapattığı için kurulacak şey hayalet önizlemeyle gösterilir; dikey, tek elle oyunda "yerleştir, sonra onayla" iki parmak ihtiyacını kaldırır. Dokunma hedefi en az 44 nokta (Apple) ya da 48 dp (Android) olmalı. Alt çubuk düzeninin güzel yanı iki yönde de çalışmasıdır; sol şerit yalnızca yatayda iyi durur.

**218. Özellik bayrağı: geri dönüşü baştan planlamak.** Telefon alt çubuğunu "beğenmezsem eski hâline döneriz" koşuluyla yaptık. Bunu kolaylaştırmak için yeni düzeni eski kodu silmeden üstüne ekledik ve tek bir bayrağa (`ALT_CUBUK`) bağladık. Bayrak açıkken ekrana tek bir CSS sınıfı (`.alt-cubuk`) eklenir; bütün yeni kurallar yalnızca o sınıfın altında çalışır. Geri dönmek tek satırlık bir değişiklik: bayrağı false yapmak. Büyük şirketler de yeni özellikleri böyle açar: önce küçük bir grupta dener, beğenilmezse bayrağı kapatır. Kural: deneme olan değişikliği eski hâli bozmadan, aç-kapa yapılabilir şekilde ekle.

### 219. Bilgiyi ikiye bölmek: sekme mi, kaydırma mı?
Bir listede çok öğe varsa iki yol var: hepsini tek sırada gösterip kaydırmak, ya da önce kategori seçtirip yalnızca o kategoriyi göstermek. Kaydırma bir dokunuş az ister ama uzun listede çocuk aradığı şeyin nerede olduğunu bilemez ("bilinmeyen uzaklık"). Sekmede bir dokunuş fazladan gelir, karşılığında her grup küçük ve tek bakışta görünür. Kabaca kural: aynı anda görünen öğe sayısı 7-9'u geçiyorsa gruplamak ve son açılan grubu hatırlamak, kaydırmaktan daha az yorar. Taslak görselde bu yüzden en büyük grup dokuz bina.

### 220. `display: contents`: kutuyu silmeden düzenden çıkarmak
Sekmeler için hizmet düğmelerini yeni bir `<div class="gogeler">` içine almam gerekti. Ama bilgisayardaki çekmece, düğmelerin doğrudan ızgaranın çocuğu olmasına göre dizilmişti; araya kutu girince düzen bozulurdu. Çözüm: o kutuya normalde `display: contents` vermek. Tarayıcı kutunun kendisini çizmez, çocuklarını sanki kutu yokmuş gibi üst ızgaraya yerleştirir. Yalnızca telefonda kutuya `display: flex` veriyoruz ve orada gerçek bir kaydırma şeridi oluyor. Aynı HTML, iki ayrı düzen: kod tek, risk az. Bir de ad çakışması dersi: önce düğmelere `data-grup` dedim, sol menü de aynı adı kullanıyordu. `querySelectorAll('[data-grup]')` iki farklı şeyi birden yakalardı. Yeni öznitelik eklerken projede o adı aramak bir dakika sürer, hata ayıklamak saatler.

### 221. Durumu görünür kılmak: "şu an ne yapıyorum?"
Çekmece kapanınca çocuk ekranda yalnızca şehri görüyordu. Elinde hangi aracın olduğunu hatırlaması gerekiyordu, oysa iyi arayüz hatırlamayı değil görmeyi ister (Nielsen'in ilk ilkesi: sistemin durumunu görünür kıl). Kurma etiketi tam bunu yapıyor: "🌳 Park 🪙100 ✕". Üç iş görüyor: neyin kurulacağını söylüyor, dokununca seçim değiştirilebiliyor, ✕ ile çıkış her zaman başparmağın yanında. Kod tarafında küçük bir hile var: etiketin adını ve simgesini yeniden hesaplamadım, çekmecede o an etkin olan düğmeden okudum. Tek doğruluk kaynağı düğmenin kendisi, böylece etiket ile çekmece birbirinden hiç ayrışamaz.

### 222. Bildirim noktası: bilgiyi göstermek yerine haber vermek
Telefonda ekranın her santimi şehre ait olmalı. Görev kartı sürekli açık durunca şehrin üçte birini kapatıyordu. Çözüm, mesaj uygulamalarındaki kırmızı nokta: kart küçük bir rozete iner ("🎯 Görev 9/17" ve ilerleme çubuğu). Yeni görev gelince rozete nokta konur, çocuk merak ederse açar. Buna "aşamalı gösterme" (progressive disclosure) denir: önce özet, isteyene ayrıntı. Kod tarafında noktayı ne zaman koyacağımızı seçmek önemliydi. İlerleme her saniye değiştiği için her güncellemede nokta yakmak gürültü olurdu. Nokta yalnızca görevin kendisi değişince (yeni görev numarası) yanıyor.

### 223. Kural değişince eski kayıtlar: "kırma, yumuşat"
Yeni kural "tarla yalnızca köyde" diyor ama çocukların eski kayıtlarında şehrin ortasında tarlalar var. Üç yol vardı: onları silmek (çocuğun emeği gider, çok kötü), hiç dokunmamak (kural anlamsızlaşır), ya da yumuşak bir ceza: yıkılmazlar ama yarı ürün verirler ve dokununca nedeni söylenir. Üçüncüsünü seçtik. Yazılımda buna "geriye dönük uyumluluk" denir: yeni sürüm eski veriyi açabilmeli ve anlamlı davranmalı. İkinci incelik de şuydu: tarla kırsal bölgenin üstüne kurulunca bölge kendiliğinden siliniyor, yani tarla kendi köyünü yok ediyordu. Bölgenin yoğunluk bilgisi bina kurulunca silinmediği için "altı kırsal çizilmiş tarla da köydedir" kuralını ekledim. Testi önce bu durumu yakalasın diye yazdım.

### 224. Taslağı gerçek parçalarla çizmek
Köy hizmetlerinin taslağını kâğıtta değil, oyunun kendi model kodu ve kendi ışığıyla çizdim. Modeller `SERVICE_MODELS` sözlüğüne `@kirsal` ekiyle girdi ama henüz hiçbir kural onları seçmiyor. Yani kod hazır, oyun ise eskisi gibi. Buna "özelliği yazıp kapalı tutmak" denir. Taslak gerçek parçalardan çıktığı için onay gelince görüntü değişmez, yalnızca "köyün ortasındaysa bunu seç" kuralı eklenir. Küçük bir ders de çıktı: kaidenin üstü ile çim katmanı aynı yükseklikteydi. İki yüzey aynı derinlikte olunca ekran kartı hangisini çizeceğini bilemez, ikisi karışık görünür (z-fighting). Köy kaidesinde çimi biraz yükselterek çözdüm.

### 225. Sabit genişlik telefonda taşar
“Ne istiyorlar?” kartı masaüstü için yazılmıştı: soldan 190 px içeride, 320 px genişlikte. Bu toplam 510 px eder, telefonun ekranı ise 390 px. Kartın sağ ucu, yani ✕ düğmesi, ekranın dışında kalıyordu. Çözüm kartı iki kenara bağlamak oldu (`left: 8px; right: 8px; width: auto`). Böylece genişliği ekran belirler. Yükseklik de üst bölümle alt çubuk arasına sınırlandı (`max-height` + `overflow-y: auto`), uzun içerik kartın içinde kayıyor. ✕ düğmesini HTML'de başlığın önüne aldım ve `position: sticky` verdim, kart kayarken de üstte duruyor. Genel ders: telefonda bir kutuya sabit genişlik ve sabit konum birlikte verilmez, ikisinden biri ekrana göre esnemeli.

### 226. Kural tek yerde, herkes ona sorar
“Bu bina köyde mi?” sorusunu dört yer soruyor: model seçen görüntü, adı yazan seçim kartı, yolu arayan bağlantı kodu ve deneme şehri. Hepsi kendi hesabını yapsaydı er geç biri farklı karar verirdi, örneğin model köy olurdu ama ad şehir kalırdı. Bu yüzden kural tek bir işlevde, `world.kirsalda` içinde duruyor: çevredeki bölge karelerinin en az yarısı kırsalsa bina köydedir. Öteki herkes bu işleve soruyor. İkinci ders önbellek oldu. Bu soru trafikte çok sık soruluyor, her seferinde 49 kareyi saymak boşa iş. Sonucu sakladım ve bölge ya da bina değişince (sürüm sayaçları) belleği temizliyorum. Buna “geçersiz kılınan önbellek” denir. Zor olan saklamak değil, ne zaman unutacağını bilmektir.

### 227. Stok: bugünü yarına taşımak
Şimdiye kadar oyunda ekmek her an "üretim ne kadarsa o kadar"dı: tarla buğdayı anında fırına gidiyordu. Ambar ilk kez bir **stok** getiriyor, yani zaman içinde biriken bir sayı (`ambarStok`). Her saat iki kuraldan biri çalışıyor. Kış değilse üretimin ihtiyaçtan artan kısmı ambara giriyor, ambarın yeri doluncaya kadar. Kışsa ihtiyacın eksik kalan kısmı ambardan çıkıyor. Ekonomide buna "akış ve stok" denir: akış saatte ne kadar geldiği, stok ne kadar biriktiği. Stok zamanla değiştiği için kayda da yazılması gerekiyordu, yoksa oyunu kapatıp açınca ambar boşalırdı. Testte de bir şey öğrendim. Ekmek ihtiyacını testte elle yazdım ama oyun her adımda ihtiyacı nüfustan yeniden hesaplayıp benim yazdığımı siliyordu. Testi gerçek evlerle kurmam gerekti. Ders: bir sayıyı elle değiştirmeden önce, o sayıyı kimin ve ne zaman yeniden hesapladığına bak.

**228. Yayma (dilation) ile alan bulmak.** Her kare için “yakınımda köy var mı?” diye çevresini taramak kare sayısı × çevre kadar iş yapar. Tersini yapmak daha ucuz: yalnızca köy karelerinden başlayıp çevrelerini işaretlemek. Görüntü işlemede buna *dilation* denir; harita oyunlarında etki alanı, kapsama ve “buraya kurulabilir” vurgusu hep böyle çıkarılır.

**229. Gidip gelme yolunu tek formülle çizmek.** Traktörün sıra sıra gidip gelmesi için durum makinesi tutmak yerine zamanı bir “tur” uzunluğuna göre modüle alıp (t mod tur) hangi sırada ve sıranın neresinde olduğunu hesapladık. Böyle saf bir fonksiyon (`siraYolu`) her karede baştan hesaplanır, kayda yazılmaz, test edilebilir: yolun tarlanın dışına çıkmadığını ve zıplamadığını döngüyle denetledik.

**230. Veriyle genelleştirmek.** İkinci ders gelince ders oynatıcısını kopyalamak yerine farkı veriye taşıdık: her adım ne sayılacağını (`olcu`) ve hangi koşulda yapılamayacağını (`kosul`) kendisi söylüyor. Oynatıcı tek kaldı; üçüncü ders artık yalnızca yeni bir veri girdisi. Kural: iki benzer şey görünce, farkı veriye, ortak işi koda koy.

## 231. Taslak önce, kod sonra
Köprü türlerine kod yazmadan önce altı türü tek görselde yan yana çizdik ve kararları (gemi kuralı, açıklık, fiyat) bir plan dosyasına yazdık. Görsel üzerinde "bu olmamış" demek, yazılmış kodu geri almaktan çok daha ucuz. Plan dosyası da yarın "neden böyle yaptık" sorusunun cevabı olur.

## 232. Önce denetle, sonra para al
Köprü çiziminde sıra önemli: önce "bu köprü bu suya uyuyor mu?" diye bakıyoruz, uymuyorsa hiçbir şey yapmadan nedenini söylüyoruz. Para ancak her şey uygunsa alınıyor. Tersini yapsaydık (önce para, sonra denetim) yarım kalan işte parayı geri vermek, yolu sökmek gibi toparlama kodu gerekirdi. "Önce doğrula, sonra değiştir" kuralı hata ayıklamayı da kolaylaştırır.

## 233. İki ayrı "su" tanımı
Simülasyon bir kareyi "su" diye kare türüne bakarak sayıyor, görüntü ise yüksekliğe bakarak köprü karesi buluyor. Kıyıda bu iki tanım bir kare ayrışınca seçilen kemerli köprü asma çizildi: görüntü açıklığın ilk karesine bakmış, orada tür kayıtlı değilmiş. Düzeltme, türü açıklığın herhangi bir karesinden almak. Ders: aynı kavramı iki yerde farklı ölçüyorsan, sınırlarda ayrışacaklarını varsay ve kodu buna dayanıklı yaz.

## 234. Kural iki yönden konmalı
Açılır köprünün kanadı kalkınca üstündeki üst geçide çarpıyordu. Yasağı iki yere koyduk: üst geçit açılır köprünün üstünden geçemez, açılır köprü de üst geçidin altına yapılamaz. Yalnızca birini koysaydık oyuncu öbür sırayla aynı sorunu yine kurabilirdi. Bir kural iki şeyin birlikteliğini yasaklıyorsa, iki şeyin de kurulduğu yerde denetlenmeli.

## 235. Aynı hesabı iki kez yazma
Işıkların askılarla aynı yerde durması gerekiyordu. Askıların yerini hesaplayan kodu ikinci kez yazmak yerine, köprüyü çizen işleve "askıları koyarken yerlerini bu listeye de yaz" dedik. Böylece köprünün biçimi bir gün değişse de ışıklar askılardan kopmaz. Bir şeyin yeri tek bir yerde hesaplanırsa, ona bağlı her şey kendiliğinden doğru kalır.

## 236. Yayma (...) sınırsız değildir
`dizi.push(...baska)` her öğeyi ayrı argüman olarak gönderir. Tarayıcıların argüman sayısı sınırı vardır, Safari'de daha düşüktür. Küçük dizide sorun yok, büyükte sessizce hata verir. Boyu belli olmayan dizileri döngüyle eklemek güvenlidir.

## 237. Ekranda gördüğün ile duyduğun ayrı şeyler olabilir
Kayıtlı sesler sabit cümlelerdir; "12 araba" gibi değişen bir sayı ya da cümlenin ortasındaki bir ad, kaydı olan hiçbir metne denk gelmez ve oyun tarayıcının robot sesine düşer. Çözüm metni iki hâlde tutmak: ekranda ayrıntılı hâl (sayı, ad), seste ise sabit cümlelerden kurulan hâl (`soz`). Ad gerekiyorsa kendi başına bir cümle olur, çünkü adın da ayrı kaydı vardır. Bu tür bir kuralı unutmamanın yolu bir bekçi test: deneme şehrini bir yıl oynatıp çıkan her haberin kayıtla eşleştiğini denetler. Biri ileride sayılı yeni bir haber eklerse test kırmızı yanar.

## 238. Kesmek ile kaybetmek aynı şey değil
Çocuk bir şeye dokununca cevabı hemen duymak ister, bu yüzden dokunuş konuşmayı keser. Ama kesilen cümle bir haber ya da komşunun ricasıysa onu tamamen atmak bilgi kaybıdır. Çözüm öncelik sırası: dokunuş öne geçer, kesilen haber kuyruğun arkasına geri konur ve baştan okunur. İki emniyet var: aynı haber en çok iki kez geri gelir (art arda dokunuşta sonsuz döngü olmasın), ⏹ ise her şeyi gerçekten susturur. Bu kuralı ekrandan ve sesten bağımsız saf bir işleve (`kesinceSira`) koymak, onu tarayıcı açmadan test etmeyi sağladı.

## 239. Taslağı gerçek ekranın üstüne çiz
Bir özelliği kodlamadan önce göstermenin ucuz yolu, çalışan oyunun ekranına geçici bir katman çizmek. Oyundaki kamera bir kare koordinatını ekrandaki piksele çevirebiliyor (izdüşüm). Bu sayede plan alanları gerçek mahallelerin tam üstüne oturuyor; kartlar da düz HTML. Ortaya çıkan görsel kararı verdirir, ama içinde tek satır oyun kodu yoktur, istenmezse atılır. Bir de uyarı: ilk denemede ölçüm ızgaram iki karede bir adım attığı için alanı yanlış yere çizdim. Ölçümün birimini her zaman kontrol et.

## 240. Oyuncunun yazdığı söz, oyunun söylediği söz
Çocuk bölgesine istediği adı yazabiliyor, ama oyun bu adı sesli okumuyor: önceden kaydedilmiş bir ses olamaz, tarayıcının sesi de diğer cümlelerden farklı çıkar. Bu yüzden ekranda çocuğun adı görünür, okunan cümle ise sabit kalır (“Bölgen hazır! Büyütmek için yanına boya.”). Genel kural: kullanıcının girdiği metni ekranda göster, kalıcı sesli metinleri ise önceden belirlenmiş cümlelerden kur. Böylece hem kişisellik hem tutarlı ses korunur.

## 241. Yavaş makinede kırmızı, hızlı makinede yeşil
CI sunucusunda bir test “5 saniyeyi aştı” diye düştü, ama yerelde 2 saniyede geçiyordu. Önce gerçekten yavaşladık mı diye ölçtüm: yeni kodla ve eski kodla üçer kez çalıştırdım, süreler iç içe geçti (1,6–2,2 sn), yani fark gürültüydü. Sorun kodda değil, sınırdaydı: test iki kez bütün deneme şehrini kuruyor ve paylaşılan CI makinesi daha yavaş. Ağır testlere açıkça daha uzun süre vermek doğru çözüm. Ama süreyi uzatmadan önce “gerçekten yavaşladı mı?” sorusunu birkaç ölçümle cevaplamak gerekir; yoksa gerçek bir yavaşlamanın üstünü örtersin.

## 242. Hesabı yalnızca bakılırken yap
Bölgelerim kartındaki nüfus ve eksik hizmet bilgisi her binayı tek tek dolaşarak hesaplanıyor. Bunu her karede ya da her oyun adımında yapmak boşa iş olurdu, çünkü kimse bakmıyorken sonucu kullanan yok. Bu yüzden hesap yalnızca kart açıkken ve 2 saniyede bir yapılıyor. Kural: bir bilgiyi ekranda göstermek için hesaplıyorsan, hesabı göstermeye bağla; bakan yoksa hesap da yok.

## 243. Bir listeyi değiştir, ona bakan her şey birlikte değişsin
Mahalle puanını plan bölgelerine bağlarken rozet koduna hiç dokunmadım, ama “Örnek mahalle” rozeti de kendiliğinden plana göre çalışmaya başladı. Çünkü rozet, albüm ve Bölgelerim kartı aynı `mahalleler()` fonksiyonunu kullanıyor. Bir bilgiyi tek bir yerde üretip herkesin oradan okuması, değişikliği tek noktaya indirir: kuralı bir yerde değiştirirsin, ona bakan her ekran birlikte güncellenir. Aynı hesabı üç yere kopyalasaydım, birini unutup tutarsız sonuçlar görecektik.

## 244. Dengelemeden önce ölç
“Bütçe hızla azalıyor” şikâyetine hemen rakam değiştirerek cevap vermek cazip. Önce üç senaryoyu test ortamında oynattım: dengeli bir ilk şehir aslında artıda (+790/gün), ama yalnız ev kurulan şehirde nüfus 80’de duruyor, çünkü evler iş bulamıyor; gelir durunca hizmet bakımı parayı eritiyor (−458/gün). Deneme şehri ise tersine çok zengin (+16.645/gün). Yani sorun “vergi az” değil, “gelir gerçek hayata bağlı değil ve oyuncu nedenini görmüyor”. Ölçmeden ayar yapsaydım vergiyi artırır, büyük şehri daha da zenginleştirirdim. Denge işlerinde önce senaryoları ölç, hedef aralıkları yaz, sonra ayarla ve aralıkları testle koru.

## 245. Bir hareketin ikinci yolu da olsun
Sürükleyerek taşımak farede kolay, ama küçük ekranda parmak öğeyi kapatıyor ve sürüklemeyi tam doğru yerden başlatmak zorlaşıyor. Erişilebilirlikte genel kural şudur: sürükleme gerektiren her hareketin bir de "dokun, seç, dokun" yolu olmalı. Bunu eklemek için yeni bir taşıma kodu yazmadım; sürüklemenin kullandığı `moveAt` fonksiyonunu yeniden kullandım, yalnızca girişi değiştirdim. Böylece kurallar (nereye konabilir, geri al) iki yolda da aynı kalıyor. Bir de ölçüm dersi çıktı: deneme tarayıcısı yavaş çizdiği için dokunuş 1,5 saniye sürdü ve oyun bunu "basılı tutma" saydı. Testte gördüğün hata her zaman oyunun hatası değildir; önce ortamın kendisini ölç.

## 246. Parayı olduğu yerde kaydet
Aylık raporu yaparken "ay sonunda bütçeye bakıp toplarım" diye düşünmek kolaydı. Ama ay sonunda yalnızca *şu anki* şehir görünür; ay içinde yapılan bir köprünün parası, gelip giden bir geminin geliri kaybolmuştur. Bu yüzden her para hareketini olduğu anda, kendi kalemiyle deftere yazdım: vergi her saat, gişe araç geçince, yapım harcaması `pay` fonksiyonunda. Muhasebede buna "kayıt anında yazma" denir. Bir de kayıt dosyası için küçük bir hile var: kapanan ayın tutarları tam sayıya yuvarlanıyor ve sıfır kalemler atılıyor, böylece 12 aylık geçmiş birkaç yüz bayt yer tutuyor.

## 247. Sayıyı yapıya değil, ilişkiye bağla
Eski vergi "her ev kişi başına 2, her fabrika iş başına 3" diyordu: bina var olduğu sürece para geliyordu. Bu kolay ama yanlış bir şey öğretiyor, çünkü işçisi olmayan fabrika da vergi ödüyordu. Yeni hesap ilişkiye bakıyor: çalışan sayısı nüfus ile işin *küçüğü*, iş yeri yalnızca dolu işi kadar, dükkân yalnızca müşterisi kadar öder. `min(a, b)` burada "iki taraf da gerekir" demenin en kısa yolu: biri eksikse sonuç da eksik. Hesabı saf bir fonksiyona (`vergiKalemleri`) koymak iki şey kazandırdı: tarayıcısız test edilebiliyor, ve "neden eksi?" cümlesini seçen kod aynı sayılara bakarak çocuğa doğru nedeni söyleyebiliyor. Ölçüm de bunu doğruladı: dengeli şehrin geliri neredeyse aynı kaldı, yalnız ev şehri ise artık nedenini söyleyerek eksiye düşüyor.

## 248. Dengeyi aralıklarla koru, tek sayıyla değil
Denge ayarında dört şehir ölçtüm ve her birine "olması gereken" bir aralık yazdım: küçük şehir +300 ile +900, orta şehir +1.000 ile +2.000 gibi. Sonra ayar düğmelerini (vergi oranı, turizm, bakım) bu aralıklara göre çevirdim. Ölçüm asıl sorunu da gösterdi: bir lunapark bakımının iki katı kadar turizm geliri getiriyordu, yani her turizm yapısı bedava para makinesiydi. Yalnızca vergiyi düşürseydim küçük şehirler zorlanacak, büyük şehir yine zengin kalacaktı. Aralıklar bir bekçi teste yazıldı: ileride biri yeni bir hizmet ya da gelir eklerse ve denge bozulursa test kırmızı yanar. Tek bir sayıyı (örneğin "tam 1.418") test etmek kırılgan olurdu, her küçük değişiklikte bozulurdu; aralık ise oyunun hissini korur.


## 249. Önce ölç, sonra ölçeni de ölç
Toplu taşıma kampanyasını planlarken "arabaların payını düşür, trafik rahatlar" demek mantıklı görünüyordu. Ölçünce payı %20 azaltmak hiçbir şeyi değiştirmedi. Araç sayısı 300 tavanına dayanmıştı: yoldan çekilen arabanın yerini hemen bir başkası alıyordu. Dolu bir bardaktan bir kaşık su alıp musluğu açık bırakmak gibi. Nedenini ararken bir ölçümüm de yanlış çıktı: aracın konumunu olmayan bir alandan (`seg`) okumuştum. JavaScript bunun için hata vermez, `undefined` döner ve sayılar inandırıcı görünür. Yanlışı ele veren şey, listedeki yerlerin hiç değişmemesiydi. Doğru alanla bakınca asıl sorun ortaya çıktı: dolu kavşağa zorla giren araçlar. Ders: sonuç şaşırtıcıysa önce ölçüm aletini, sonra dünyayı sorgula.

## 250. Yamayı sökmeden önce neyi tuttuğuna bak
Kavşakta araçlar üst üste biniyordu, suçlu belliydi: "20 saniye bekleyen zorla girer" kuralı. Sınırlayınca şehir tümden kilitlendi. Kural hastalık değil, bir kilitlenmeyi örten yamaymış. Altındaki sorunun adı bilgisayar biliminde de aynı: **deadlock**, yani kapalı bekleme döngüsü. A kavşağındaki araç sokağın boşalmasını, sokaktaki araç B kavşağını, B'deki araç yine aynı sokağı bekliyordu. Çözüm, bir kaynağı tutarken bir sonrakini beklememek: araç kavşağa ancak çıkışta yeri *ayrılmışsa* giriyor. Yolda da kural aynıdır: "Çıkamayacaksan kavşağa girme." Bu arada iki tahminim yanlış çıktı (yayalar suçlu değildi, başka yol aramak işe yaramadı). Ölçüm fark göstermeyince ikisini de sildim; işe yaramayan kod da yarın birinin anlaması gereken koddur.

## 251. Aynı adlı iki sayı, iki ayrı soru sorabilir
Planda deneme şehri için "evlerin %32'si durağa yakın" yazıyordu, oyun %27 gösterdi. Hata yoktu, soru değişmişti. İlk ölçüm her durağı ve sabit 4 kareyi saymıştı; oyun yalnızca *işe yarayan* durağı (hattın öbür ucunda iş ya da dükkân olan) ve her taşıtın kendi yürüme uzaklığını sayıyor. Evleri tek tek saysak %23, içinde yaşayan insanı saysak %27 çıkıyor. Bir yüzde gördüğünde iki şey sor: **neyin yüzdesi** ve **kim sayıldı?** Sınır bu iki sayının arasındaysa (burada %30) tanım, sonucu değiştirir.

## 252. Hareket eden hedefle ilerleme ölçülmez
"8 bina okul bekliyor" görevinde sayaç, baştaki sayıdan *şu an* bekleyenleri çıkarıyordu. Şehir büyürken yeni evler de okul beklemeye başladığı için çocuk 5 evi çözse bile sayaç 0 gösterebiliyordu. Doğrusu, görev başlarken listeyi dondurmak: "bu 8 binadan kaçı çözüldü?" Yapılacaklar listende de böyledir. Güne 8 işle başlayıp 5'ini bitirdiysen, öğlen eklenen 5 yeni iş "hiç ilerlemedin" demek değildir. Hatayı düzeltmeden önce onu gösteren testi yazmak da işe yarar: test eski kodda kaldı, yeni kodda geçti; böylece gerçekten bu hatayı düzelttiğimizi biliyoruz.

## 253. Kaydedilmeyen durum da bir karardır
Oyunda olayların zarı tohumlu: aynı tohum hep aynı diziyi verir. Bu testte çok işe yarar. Ama kayda "zar nerede kaldı" yazılmadığı için her açılışta dizi baştan başlıyordu ve deneme şehri her açılışta 2. saniyede yangın görüyordu. Kitabı her açtığında ayracı kaybedip birinci sayfadan başlamak gibi. Kayıt tasarlarken "neyi yazalım?" kadar şunu da sor: **yazmazsak açılınca ne olur?** Aynı düzeltmenin yan etkisi de ölçülmeli: yükleme kodunu ↩️ geri alma da kullanıyordu, sakin süreyi oraya koysaydık her geri alma olayları ertelerdi.

## 254. Torba, zardan daha adil hissettirir
Gerçek rastgelelik kümelenir: zar üç kez üst üste 6 gelebilir ve oyuncu "hep aynısı çıkıyor" der. Çözüm torba: her türden bir tane koy, boşalana kadar çek, sonra yeniden doldur. Sıra yine sürpriz ama hiçbir tür kaybolmaz. İlk denemede bir tuzağa düştük: torbanın dibinde yeri zor bulunan türler kalınca torba tıkandı ve olay sayısı yarıya indi. Bunu testler değil, **önceki ölçümün aynısını tekrarlamak** gösterdi. Bir şeyi düzelttiğinde yalnızca hedeflediğin sayıya değil, değişmemesi gereken sayılara da bak.

## 255. Haritada aynı kare, dünyada iki ayrı yer
Üst geçidin kesiştiği yer haritada tek kare ama gerçekte iki yol: biri havada, biri yerde. Bilgisayar tek kare görünce "buradan her yöne dönülür" sanıyordu. Çözüm, o kareyi rota hesabında **iki düğüm** yapmak: "üst kat" ve "alt kat". Metro haritasında üst üste çizilmiş ama aktarma olmayan iki hat gibi. Bir de ders: hata bir yerde çıkınca "bu varsayımı başka nerede yaptık?" diye sor. Aynı varsayım tünelde ve "yola bağlı mı" hesabında da vardı.

## 256. Tek model, sekiz renk
Her renk için ayrı kamyon modeli yapmak yerine kasayı **beyaz** bıraktık; ekran kartı çizerken her kamyonun kendi rengiyle çarpıyor (beyaz × mavi = mavi). Böylece yüzlerce kamyon hâlâ tek seferde çiziliyor, bellek de artmıyor. Kabin, cam ve tekerleğe "boyama" işareti konduğu için onlar kendi renginde kalıyor. Renk de rastgele ama kalıcı: numara araç doğarken veriliyor, kamyon yolda renk değiştirmiyor.

## 257. Görev vermeden önce "bu yapılabilir mi?" diye sor
"Parkı süsle" isteğini yazarken test bir hata yakaladı: çevresinde yalnızca iki boş kare olan bir park seçilmişti, görev hiç bitemezdi. Bu yüzden her isteğin iki sorusu var: **başlayabilir mi** (yer var mı, otobüs var mı, köprü var mı) ve **ne kadar ilerledi**. İlk soru "hayır" derse istek hiç gelmez. İkincisi de baştaki sayıyı hatırlar: "beş ağaç var mı" değil, "başladığından beri beş ağaç daha dikildi mi". Bu başlangıç sayısı kayda yazılır; yoksa ↩️ geri al'a basınca sayaç sıfırlanırdı.

## 258. Aynı kuralı tek yerde tut
"Yaz ne zaman?" sorusunun cevabı oyunda zaten vardı: açık havuz için yazılmış bir ay listesi. Plaj için ikinci bir liste yazmak yerine aynısını kullandık. İki ayrı liste olsaydı biri değişince öteki unutulur, havuz kapanmışken denizde yüzülürdü. Zaten hata tam da böyle doğmuştu: havuzun **haberi** mevsimi biliyordu, **görüntüsü** bilmiyordu.

## 259. Görüntü ile hesap ayrı olunca güzelleştirmek ucuz
Trafik hesabı araca yalnızca "kavşağın yüzde kaçındasın?" diye sorar. O yüzdenin ekranda nereye düştüğü ayrı bir iştir. Bu yüzden göbekte dönüşü düz çizgiden yaya çevirdik ama kuyruklar ve yolculuk süreleri hiç değişmedi. Eğimde de aynı: aracın biraz önündeki ve arkasındaki yol yüksekliğine bakıp aradaki farktan açıyı buluyoruz. "Yavaşlatır mı?" sorusunun cevabını da tahminle değil **önce/sonra ölçerek** verdik.

## 260. Bir özelliğin işe yaradığını hangi sayı söyler?
Arabasız günü ölçerken üç sayıya baktık: sokaktaki araç azaldı, durağa yürüyen arttı, trafiğin akıcılığı ise yerinde kaldı. Yalnızca ilk ikisine baksaydık "trafiği çözdü" derdik. Bir özelliğin başarısını ölçmeden önce **hangi sayının değişmesini beklediğini** yaz, değişmeyenleri de söyle. Tıkalı bir kavşak, on araç eksilince açılmaz; onu yolun kendisi çözer.

## 261. Yeni özellik eski özelliğin açığını bulur
Geri Al, kasadaki parayı koruyup şehri bir önceki hâline döndürür. Bugüne kadar bu doğruydu. Kredi gelince aynı kural bir hileye dönüştü: krediyi al, bir adım geri al, para kalsın, borç silinsin. Yeni bir şey eklerken "bu bilgi başka nerede kopyalanıyor, saklanıyor ya da geri alınıyor?" diye sor. Hatalar çoğu zaman yeni kodda değil, yeni kodun eskisiyle **birleştiği yerde** olur.

## 262. Ceza koymadan önce çıkış yolunu dene
"Kredi sürerken kasa boşalırsa yalnızca açık kapanır" kuralı kâğıtta doğru görünüyordu. On sekiz aylık deneme koşusunda kasası sıfırda takılı kalan bir şehir çıktı: gideri azaltmak için yıkım gerek, yıkım için para gerek, para yok. Oyunda buna **kilitlenme** denir. Bir zorluk eklerken en kötü durumdaki oyuncuyu düşün ve şunu sor: buradan kendi çabasıyla çıkabilir mi?

## 263. İki ayrı soruyu tek ayara bağlama
"Kaç yaşındasın?" ile "Ne kadar zor olsun?" benzer görünür ama ayrı sorulardır: dokuz yaşında çok usta bir oyuncu da, on üç yaşında ilk kez oynayan da olabilir. Tek ayara bağlarsak ikisinden biri yanlış oyunu alır. İyi yol: biri ötekine yalnızca **başlangıç değeri** versin, sonra ikisi ayrı ayrı değiştirilebilsin.

## 264. Emoji resim değil, yazıdır
Oyunun kodunda 🪨 bir resim değil, bir **harf numarasıdır**; çizimini cihazın yazı tipi yapar. Cihaz o numarayı tanımıyorsa boş kutu çizer. Bu yüzden aynı oyun bir cihazda doğru, ötekinde eksik görünebilir. Çözüm: cihazda olmayabilecek harfleri oyunla birlikte göndermek. Hatayı düzeltmeden önce kullanıcının koşulunu taklit etmek de önemliydi: bizim makinede her şey doğru görünüyordu.

## 265. "Seçmedi" ile "bunu seçti" aynı şey değildir
Yaş seçilince yardım düzeyi de değişsin istedik. Ama Sim'i kendi isteğiyle seçmiş birinin ayarını ezmek yanlış olurdu. Bu yüzden oyun üç durumu ayırır: Arcade seçti, Sim seçti, **hiç seçmedi**. Yalnızca üçüncüsünde yaşın önerdiği değer kullanılır. Varsayılan değeri ayar gibi kaydetmezsen, sonradan daha iyi bir varsayılan sunabilirsin.

## 266. "Bitti" ile "başarılı" ayrı bilgilerdir
Yayın izleme komutu "tamamlandı, hata kodu 0" dedi; oysa bu yalnızca *izlemenin* bittiğini söylüyordu. Yayının kendi sonucu "failure" idi. Bir işi izlerken iki soruyu ayrı sor: iş bitti mi, sonucu ne? Hatanın nedeni de öğretici: test yanlış sonuç vermedi, 5 saniyelik sınırı 0,03 saniye aştı. Yavaş makinede kopan sınır, kodun değil sınırın sorunudur.

## 267. "Eksik" ile "imkânsız"ı ayır
Ses listesinde kaydı olmayan cümleler görünüyordu; ama asıl tehlike **listede hiç görünmeyen** cümlelerdi. 1900 çağında "rüzgâr gülü" yerine "yel değirmeni" deniyor; bu cümle oyun çalışırken oluştuğu için listeye hiç girmemişti. Bütün kayıtlar tamamlansa bile robot sesi duyulacaktı. Listeyi denetlemek yetmez: oyunun gerçekten söylediklerini üretip listeyle karşılaştırmak gerekir. Şimdi bunu bir test her seferinde yapıyor.

## 268. Çelişki, kodda değil ekranda görünür
"Kurduklarım" düğmesini önce Hizmetler çekmecesine koydum. Kod doğruydu, ama çekmece bir öğe seçilince kendiliğinden kapanıyor: düğme vardı, ona ulaşmak zordu. Bunu testler değil, gerçek ekranda denemek gösterdi. Yeni bir özellik eklerken "çalışıyor mu?" yanında "oyuncu o an bunu görebiliyor mu?" diye de sormak gerekir.

## 269. Tek kural, tek yer
Haritada parlayan kareleri ayrı bir formülle hesaplasaydım, bir gün kurma kuralı değişince ipucu yalan söylemeye başlardı: parlıyor ama kurulmuyor. Bunun yerine ipucu, kurma aracının kendi kuralına soruyor. Aynı bilgi iki yerde yazılıysa er geç birbirinden ayrılır; bir yerde yazıp öbüründen sormak en sağlamıdır.

## 270. İstemeden önce yapılabilir mi diye bak
Oyun "bu eve bank ve ağaç lazım" diyordu ama o evin yanında boş kare yoktu. Hesap doğruydu, istek yapılamazdı. Bir öneri üretirken iki soru sorulur: "Eksik mi?" ve "Oyuncu bunu şu an yapabilir mi?" İkincisi atlanırsa doğru bilgi bile oyuncuyu çıkmaza sokar.

## 271. Kuralı bölünce iki yer kullanır
Büyüme kuralı tek parçaydı: "eksik olan ilk şey ne?" Kart ise bütün listeyi istiyordu. Listeyi yeniden yazmak yerine kuralı küçük bir soruya böldüm: "bu ihtiyaç karşılanıyor mu?" Şimdi büyüme de kart da aynı soruyu soruyor. Büyük bir işlevi küçük sorulara bölmek, onu başka yerde kullanmanın en kolay yoludur.

## 272. Planı yazmadan önce ölç
"Köy kasaba olursa ekmek azalır" demek kolaydı. Deneme şehrinde iki köyü de kasaba yapıp ölçünce gerçek sayı çıktı: günlük buğday 2.400'den 1.200'e iniyor. Ölçüm planı değiştirebilir; tahmin yalnızca planı süsler. Küçük, atılacak bir deneme yazmak bu yüzden boşa iş değildir.

## 273. Öneri veren özellik kendi önerisiyle sınanır
Muhtarlık kartı eksik binanın yerini parlatıyor. Test, parlayan yerlere sırayla gerçekten kurdu ve köy her adımda küçüldü: 30 kareden 8 kareye indi, ambar köyün dışında kaldı. Tek tek bakınca her öneri doğruydu, hepsi birlikte yanlıştı. Oyuncuya yol gösteren bir özelliği, o yolu sonuna kadar yürüyerek dene.

## 274. Yayında çalışan kod geliştirirken çalışmayabilir
`npm run dev` açılışta hata veriyordu, yayındaki oyun ise sağlamdı. Nedeni: bir değişken, tanımlandığı satırdan önce kullanılıyordu. Paketleyici yayın sürümünde kodu dönüştürürken bu hatayı görünmez kılıyor. Testler ve yayın paketi geçse bile ara sıra geliştirme sürümünü de açmak gerekir.

## 275. Yeni özellik eskisini fark ettirmeden azaltabilir
Durak konunca otobüsler duraklar arasında dolaşmaya başladı, testler de geçti. Ama deneme şehrini duraklı ve duraksız ölçünce ortaya çıktı: yolda ortalama 14 otobüs varken 2'ye düşmüştü. Kural "iki durağa bir otobüs" idi ve tek başına makul görünüyordu. Yeni bir şeyi yalnızca kendi içinde değil, eklenmeden önceki hâlle yan yana koyup ölçmek gerekir.

## 276. Belirti nedeni göstermez
"Tarayıcı okuyor" denen iki söz ölçülünce kayıt dosyasından çalıyor çıktı. Hemen kodu değiştirseydik sorun kalırdı. Önce hangi sesin çaldığını izlemek doğru yeri gösterdi; aynı bilgi artık hata ayıklama panelinde duruyor, bir daha tahmin gerekmiyor.

## 277. Şansla geçen test
"İlk on olay farklı olmalı" testi, torbadan çekilmeyen 8 hazır olayı da sayıyordu. Hiç ilgisi olmayan bir özellik (yolcular) olay akışını kaydırınca kırıldı. Test kırılınca önce şunu sor: kural mı bozuldu, test mi yanlış şeyi ölçüyor? Testi geçsin diye gevşetmek yerine ölçtüğü şeyi düzelttik.

## 278. İkinci örnek gelince genelle
Yolcu kodu önce yalnızca otobüs içindi. Tren gelince kopyalamak yerine ortak kısmı ayırdık: durak "kare + tür" oldu, bekleme, binme ve inme tek yerde kaldı. İlk örnekte genellemek tahmindir, ikinci örnekte neyin ortak olduğu görünür.

## 279. "Var mı" değil "ulaşıyor mu"
Durağın yanında patika olması yeterli görünür, ama patika hiçbir yere çıkmıyorsa kimse gelemez. Komşuya bakmak yerine patikadan yürüyerek bir yola varılıyor mu diye bakıyoruz (genişlik öncelikli arama). Bağlantı sorularında hep yolun sonuna bakılır.

## 280. Aynı söz iki yerde iki anlama gelmesin
Oyuncu "Köy" adlı bir alan çiziyor, oyun "burada köy yok" diyor. İki sistem aynı sözcüğü ayrı tutunca hata yokken bile oyun bozuk görünür. Çözüm uyarıyı uzatmak değil, iki tanımı birleştirmektir.

## 281. Ödülün kötüye kullanımını önce kendin dene
Bir kural yazınca "bunu en ucuza nasıl kazanırım?" diye sor. Sanayi planı bedava olduğu için bütün şehri sanayi boyamak herkese kazanç verirdi. "Fabrika evden çok olsun" koşulu hem bu açığı kapattı hem de asıl amacı (fabrikaları ayrı toplamak) anlattı.

## 282. Bütçe testi kızınca bütçeyi büyütme
Süslü muhtarlık üçgen sınırını biraz aştı. Sınırı yükseltmek kolaydı, ama her aşan model bunu yapsa sınırın anlamı kalmaz ve telefon yavaşlar. Uzaktan farkı görülmeyen yerden (çiçek başı, sap) kısmak hem kuralı hem görüntüyü korudu.

## 283. Tahmin etme, kopyada dene
"Kasaba yaparsan ne olur?" sorusunu ayrı bir hesapla cevaplasaydık aynı kuralı iki yere yazmış olurduk; biri değişince öteki yalan söylerdi. Bunun yerine şehrin kopyası alınıp değişiklik orada gerçekten yapılıyor ve sonuç okunuyor. Kopya küçükse (burada saniyenin onda birinden az) en doğru önizleme budur.

## 284. Ceza koymadan önce iyi oyuncuyu ölç
"Fazla üretim zarar versin" kuralı kulağa basit geliyor. Ölçünce dengeli şehirlerin de dükkânların istediğinin 3-4 katı mal ürettiği çıktı; kural düz konsaydı iyi oynayan da ceza alırdı. Yeni bir kuralın eşiği, önce doğru oynanan şehirlerde ölçülüp onların dışına konur.

## 285. Belirtiyi değil nedeni söyle
Ekmeksiz evin simgesi her zaman "market kur" diyordu. Market vardı; eksik olan kışın azalan buğdaydı. Yanlış öğüt, hiç öğüt vermemekten kötüdür: oyuncu söyleneni yapar, bir şey değişmez ve oyuna güvenmez. Bir uyarı yazarken "söylediğimi yaparsa gerçekten düzelir mi?" diye sormak gerekir.

## 286. Yeni kuralı eski ödüllerle çarpıştır
"Fazla mal vergiyi azaltır" kuralı tek başına doğru görünüyordu. Ama liman dükkânlara mal getirir: aynı kural limanı cezaya çevirirdi. Yeni bir ceza eklerken "bugün ödül olan hangi şey bu yüzden zarara döner?" diye sormak gerekir.

## 287. Boş sonuç da bir sonuçtur
Ders "ambar nerede?" diye sorup yanıt bulamayınca hiçbir şey yapmadan dönüyordu. Ekranda bir önceki adımın halkası kaldı ve oyuncuya yanlış yeri gösterdi. "Bulunamadı" durumunda eski görüntüyü silmek de işin parçasıdır.

## 288. Paylaşılan sınırda sıra kimdeyse yol onundur
Yolda aynı anda en çok belli sayıda araç olabilir. Kargo ve servis araçlarına "sınır dolsa da çık" izni verilmişti, otomobiller ise sınır dolunca bekliyordu. Her iki kural tek başına makuldü; birlikte otomobilleri yoldan sildi. Ortak bir sınırı paylaşanlara pay ayırmak gerekir.

## 289. Öğüt, o derdi gerçekten çözmeli
"Paket bekliyor"un iki nedeni vardı: depo uzak ya da kamyonet az. Tek cümle ikisini de önerince uzaktaki bina için boşa çaba harcandı. Bir belirtinin birden çok nedeni varsa önce neden bulunur, sonra yalnızca ona uyan çözüm söylenir.

## 290. Yeni özellik için önce boş bir yuva ara
Her binanın duvar rengi zaten bina başına veriliyordu; oyun rengi kendisi seçiyordu. Boyama özelliği için yeni model ya da çizim gerekmedi, yalnızca "rengi çocuk seçtiyse onu kullan" dendi. Bir özelliği eklemeden önce sistemin o bilgiyi zaten taşıyıp taşımadığına bakmak işi küçültür.

## 291. Eşiği tahmin etme, ölç
"Orman payı %5'in altındaysa görev ver" diye not almıştık. Haritaları ölçünce hiçbirinin %5'in altına düşmediği görüldü: kod doğru çalışacak ama görev hiç gelmeyecekti. Hata vermeyen ama hiç tetiklenmeyen bir koşul, en zor fark edilen kusurlardandır. Bir eşik koymadan önce gerçek değerlerin nerede dolaştığına bakılır.

## 292. İki ayrı geçmiş, bozuk sıra demektir
Şehrin ve arazi fırçasının geri al listeleri ayrıydı. Her biri tek başına doğru çalışıyordu, ama şehir listesi aradaki orman dikimini bilmediği için boyayı geri alırken ormanı da siliyordu. "Geri al" bir sıra işidir: bütün adımlar aynı listeye yazılmazsa sıra bozulur. İki sistem aynı şeyi değiştiriyorsa geçmişleri de ortak olmalıdır.

## 293. Hareketi saklama, saatten hesapla
Leyleklerin yeri hiçbir yere kaydedilmiyor: "saat 11.20'de 7. leylek nerede?" sorusunun cevabı her seferinde aynı formülden çıkıyor. Bu yüzden oyunu duraklatınca sürü durur, kaydı açınca kaldığı yerden görünür, geri al da onu bozamaz. Bir şeyin yeri zamandan hesaplanabiliyorsa onu saklamamak, bir hata türünü baştan yok eder.

## 294. Çeşitlilik parça birleştirerek ucuza gelir
On iki yeni evin hepsi aynı birkaç parçadan yapıldı: kutu gövde, üç çeşit çatı, pencere sırası, balkon. Parçaların yerini ve boyunu değiştirince villa da çıkıyor, ikiz kule de. Ekran kartı için asıl bedel ev sayısı değil, farklı biçim sayısı: aynı biçimden yüz ev tek komutla çizilir, her yeni biçim yeni bir komut ister. Bu yüzden biçim eklerken önce komut sayısını ölçtük.

## 295. Elle yazma, kuraldan türet

Otuzdan fazla bina modeline arka pencereyi tek tek yazmak yerine bilgisayara bir kural öğrettik: “ön yüzde bir pencere sırası gördüğünde aynısını öbür yüzlere de diz, önünde duvar varsa atla.” Buna yordamsal üretim denir. Kazancı iki türlüdür: iş kısalır ve ileride eklenecek binalar da kendiliğinden pencereli olur. Bedeli de vardır: kuralın istisnaları (vitrin camı, bitişik duvar) düşünülmeli ve testle korunmalıdır. Pencereler binanın kendi kalıbına eklendiği için ekran kartına giden çizim emri sayısı değişmedi, yalnızca üçgen sayısı biraz arttı.

## 296. Uyarlanan denetim: az kural, doğru ölçüm

Düz ışık saate bakar, akıllı ışık yola bakar. Kural kısa: yeşil yönde araba kalmadıysa ve öbür yönde bekleyen varsa sırayı ver. Yine de iki sınır gerekir. En az süre olmazsa ışık titrer, en çok süre olmazsa kalabalık yol öbürünü sonsuza kadar bekletir. Üst sınırı seçerken yalnızca iyi görünen duruma bakmadık: uzun sınır dengesiz kavşakta daha çok kazandırdı ama iki yolu da dolu kavşakta düz ışıktan kötü çıktı. İyi ayar, bir durumda rekor kıran değil, hiçbir durumda zarar vermeyendir.

## 297. Kar yağdırmanın ucuz yolu: gölgelendirici

Kışlık ev, kışlık ağaç, kışlık okul diye yeni modeller yapmak yüzlerce model demekti. Bunun yerine ekran kartına kısa bir kural verdik: yüzey yukarı bakıyorsa rengini beyaza yaklaştır, renk yeşilse çimendir, onu da ört. Aynı kural bütün şehre uygulanır, yeni şekil ya da çizim çağrısı gerekmez. Bedeli şu: kural rengi okuduğu için, yeşil boyanmış ama çim olmayan bir şeyin üstü de karlanabilir.

## 298. Durum mu, hesap mı: ıslak yolun hafızası

Oyundaki hava bir hesaptır: tohum, gün ve saat verilince hep aynı sonuç çıkar, kaydetmek gerekmez. Yolun ıslaklığı ise bir durumdur: "az önce yağmış mıydı" sorusunun cevabı geçmişe bağlıdır. Çabuk ıslanıp yavaş kurumasını istediğimiz için bir önceki değeri aklımızda tutup her adımda biraz ilerletiyoruz. Hesaplanabilen şeyi hesaplamak, yalnızca gerekeni hatırlamak hataları azaltır: unutulacak ya da bozulacak daha az şey kalır.

## 299. Haritada etiket: hepsini göstermek göstermemektir

On sekiz mahallenin yıldızı telefonda üst üste bindi ve hiçbiri okunmadı. Harita çizenlerin eski çözümü burada da işe yaradı: önce yazıyı kısalt, yine sığmıyorsa önemlisini bırak, ötekiler yakınlaşınca çıksın. Kural, ekranı bilmeyen küçük bir işlevde duruyor: noktaları alıyor, kalacakları veriyor. Böylece telefon olmadan da kırk etiketle denenebiliyor.

## 300. Ekran görüntüsü testin görmediğini görür

Pazarın akşam görüntüsü hazırdı, bütün testler geçiyordu, balon da "Pazar toplandı" diyordu. Ama ekranda tezgâhlar hâlâ açıktı: görüntüyü yükleyen kod `kapali` ekini bir çağ adı sanmış, modeli atlamıştı. Kural doğru, resim yanlıştı. Ekrana bakmak hatayı buldurdu; ardından yazılan küçük test de aynı hatanın bir daha gizlenmesini önlüyor.

## 301. Bir maske, bin bina

Yüzlerce binayı parlatmak için hepsini yeniden boyamak gerekmez. Haritanın her karesi için bir bayt tutan küçük bir resim (maske) ekran kartına gönderilir; her bina çizilirken kendi karesine bakıp "parlayacak mıyım?" diye sorar. Böylece 1 bina da 350 bina da aynı maliyettedir. Yık aracının kırmızısı için kurulan bu düzen, çetelenin yeşili için hiç değişmeden kullanıldı.

## 302. Yüzde neyin yüzdesi?

Çarşıya %10 ek gelir verdik, kulağa iyi geliyor. Ölçünce günde yalnızca 40 altın çıktı, çünkü yüzde bütün gelirden değil, o bölgedeki dükkânların iş yeri vergisinden alınıyor. Bir oranı seçmeden önce "neyin yüzdesi?" diye sormak ve gerçek şehirde ölçmek gerekir. Oyuncu fark etmiyorsa kural doğru çalışsa da ödül yok gibidir. Sonunda %25 seçildi: günde 100 altın.

## 303. Koşulu açık bırakma

İlk kural "bölgede okul ve sekiz ev olsun" idi. Ama haritanın bir ucuna okul, öbür ucuna ev koyan biri de bunu sağlardı; çocuklar o yolu yürüyemezdi. Koşula "yürüme mesafesinde" eklenince kural, öğretmek istediği şeyi ölçmeye başladı. Bir kural yazarken "bunu amacına uymadan nasıl sağlarım?" diye sormak, açığı oyuncudan önce buldurur.

## 304. Tavan, ödülü nasıl siler?

Çeşit bonusunun bir üst sınırı (tavanı) var. Çeşidi az olan şehir yeni ödülü alır, zaten tavanda olan büyük şehir hiçbir şey almaz. Tavan dengeyi korur ama oyuncu nedenini bilmezse oyunu bozuk sanır. Bu yüzden kart açıkça "çeşit zaten bol, fazlası eklenmez" der. Görünmeyen sınır hata gibi görünür, söylenen sınır kural gibi.

## 305. Yeni kural, eski kuralın varsayımını bozabilir

"Orman dik" önerisi planlı yerleri atlıyordu; çünkü eskiden plan "buraya bina yapacağım" demekti. Doğa planı bir anlam kazanınca bu varsayım yanlış oldu: çocuğun ağaç için ayırdığı yer hiç önerilmiyordu. İki kural da tek başına doğruydu, birlikte yanlıştı. Yeni özellik eklerken aynı bilgiyi kullanan eski yerleri aramak, bu tür sessiz hataları bulur.

## 306. Hareketi ekran kartına yaptırmak

Bir sürünün kanadını çırptırmanın pahalı yolu, her karede bütün köşelerin yerini işlemcide hesaplayıp ekran kartına göndermektir. Ucuz yolu: model bir kez gönderilir, her leylek için yalnızca iki sayı (omuz ve uç açısı) yollanır, köşeleri ekran kartı büker. Binlerce köşe yerine 52 sayı gider. Uç açısının omuzdan biraz geç gelmesi de hareketi canlı gösterir.

## 307. Genel kural, beklemediğin şeyi de yakalar

Gölgelendiricideki kural "eğimli ve kırmızı yüzey çatıdır, rengini çeşitlendir" diyordu. Dükkân tentesi de eğimli ve kırmızıydı; bu yüzden çoğu dükkânın tentesi koyu renge dönüyordu. Kural evler için doğruydu ama kimse tenteye bakmamıştı. Çözüm, kuralı zorlaştırmak yerine tenteye küçük bir işaret koymak oldu: "ben çatı değilim".

## 308. Göz yakalamadan test yakalar, test yakalamadan göz

Bayrakta iki hata vardı. Yıldızın ucu ters yöndeydi; uzaktan bakınca fark edilmiyordu, "ucu aya bakar" diyen küçük test yakaladı. Bazı bayraklar ise ayna gibi tersti; test tek bir bayrağın ölçüsüne baktığı için bunu göremedi, yakından çekilen ekran görüntüsü gösterdi. Test kuralı denetler, göz bütünü görür; ikisi birbirinin yerine geçmez.

## 309. Parçaların toplamı bütünü tutmalı

Bina kartındaki kazanç, bütçe kartındaki vergiden ayrı hesaplanıyor. Aynı parayı iki yerde hesaplamanın tehlikesi, birinin değişip ötekinin eski kalmasıdır. Bu yüzden bir test bütün kartları toplayıp bütçeyle karşılaştırıyor. Muhasebede buna mutabakat denir: iki ayrı kayıt aynı sonuca varıyorsa ikisine de güvenebilirsin.

## 310. Kaynağı bir tane tut

Rayı çizen kod ile treni yürüten kod aynı yayı bilmek zorunda; biri 1,2, öteki 0,5 kare sansaydı tren rayın dışından giderdi. Bu yüzden yarıçapı tek bir işlev söylüyor, ikisi de ona soruyor. Bir bilgi iki yerde yazılıysa er geç ayrışır; tek yerde duruyorsa ayrışamaz. Buna tek doğruluk kaynağı denir.

## 311. Bir işaret tek anlama gelmeli

Fabrikaya ürününü çatıda göstermek kolaydı ama çatıda nesne zaten "burası dükkân" demek. Aynı işaret iki anlama gelirse ikisi de okunmaz olur. Bu yüzden fabrikanın ürünü bahçeye kondu. Tasarımda buna görsel dil denir: yeni bir şey eklerken önce o işaretin zaten bir anlamı var mı diye bakılır.

## 312. İkonun güvenli alanı

Telefonlar ikonu kendi biçimine keser: daire, damla, yuvarlak kare. Kesin görünen yer yalnızca ortadaki, çapı ikonun %80’i kadar olan dairedir; buna güvenli alan denir. Bizim resimde el sol alt köşedeydi, yani tam kesilen yerde. Kural: anlatmak istediğin şey ortada, kenarda yalnızca gök ve çim gibi kesilse de olur şeyler.

## 313. Ayar kime ait?

Bir ayarı saklamadan önce sorulacak soru: bu kime ait? Ses düzeyi cihaza aittir, hangi şehri açarsan aç aynı kalmalı. Zorluk ise şehre aittir, çünkü kuralları değiştirir. Yanlış yere konan ayar tek başına denendiğinde doğru çalışır; hata ancak ikinci şehir açılınca görünür. Bu yüzden ayarlar en az iki kayıtla denenir.

## 314. Hazır birleşimler

İki ayarın ikişer seçeneği varsa dört birleşim olur; üç ayarda sekiz. Oyuncu bunları tek tek düşünmek zorunda kalırsa çoğu varsayılanda bırakır. Çözüm hazır birleşimdir (preset): altta ayarlar ayrı durur, üstte anlamlı adları olan birkaç paket görünür. Kodda da kazanç var: paket yalnızca küçük bir tablodur, kurallar değişmez, eski kayıtlar bozulmaz.

## 315. Sessiz ret

Bir düğme çalışıyor ama koşul tutmadığı için hiçbir şey yapmıyorsa, oyuncu bunu “bozuk” diye okur; haklıdır da. Kural kodda evet/hayır döndürüyorsa neden bilgisi kaybolur. Çözüm, soruyu “olur mu?” yerine “neden olmaz?” diye sormaktır: cevap boşsa olur, doluysa ekrana yazılacak neden zaten eldedir. Gişede tam bunu yaptık.

## 316. Biriken ilerleme: sıfırla mı, durdur mu?

Bir hedef “altı ay boyunca şu koşul sağlansın” diyorsa iki tasarım var. Koşul bozulunca sayacı sıfırlarsan oyuncu tek aksaklıkta her şeyi kaybeder; durdurursan yalnızca bekler. İlki gerilim yaratır, ikincisi güven. Çocuk oyununda ikincisini seçtik. Kodda da kolay: her saat koşula bakılır, tamamsa sayaç bir artar, değilse hiçbir şey yapılmaz.

## 317. Şans var ama hile yok: tohumlu zar

Maçın sonucu her seferinde yeni bir zarla belirlenseydi, oyuncu kaybedince kaydı yeniden açıp kazanana kadar deneyebilirdi. Bunun yerine zar, şehrin tohum sayısından ve maçın gününden hesaplanıyor: sonuç önceden bilinmiyor ama aynı şehir aynı günde hep aynı sonucu veriyor. Sonucu değiştirmenin tek yolu takımı güçlendirmek. Yan faydası da var: hata ararken aynı maç istendiği kadar tekrar oynatılabiliyor.

## 318. Tek zar mı, çok zar mı?

Kupayı tek bir final maçı belirleseydi, en güçlü takım bile bir kötü zarla bütün yılı kaybedebilirdi. Kupa yıl içindeki galibiyet sayısına bağlanınca şans maçlara dağılıyor: tek maçta sürpriz yine olur ama yıl sonunda çoğunlukla iyi hazırlanan takım öne çıkar. Oyun tasarımında genel kural şu: ödül büyüdükçe onu tek bir zara bağlamamak gerekir. Aynı düşünce sınav notlarında da var; tek sınav yerine birkaç sınavın toplamı gerçek durumu daha iyi gösterir.

## 319. "Solda" demek yerine göstermek

Öğretici "soldaki kart" diyordu ve bilgisayarda doğruydu. Telefon düzeni değişince kart üste, menü alta taşındı ama cümle yerinde kaldı. Kod hata vermedi, testler de geçti; yanlışı ancak oyunu baştan oynayınca gördük. Ders: bir metin ekranın düzenini anlatıyorsa düzen her değiştiğinde bozulabilir. "Parlayan düğmeye bas" gibi bir cümle ise düğme nereye giderse gitsin doğru kalır.

## 320. Kutunun dışına taşan ışık

Parlayan düğmenin ışığı ilk denemede neredeyse hiç görünmedi. Işık, düğmenin dışına yayılan bir gölgeydi; düğme ise yana kayan bir menünün içindeydi. Kayan kutular taşan her şeyi keser, yoksa kayan düğmeler menünün dışına da çizilirdi. Işığı düğmenin içine alınca (`inset` gölge ve sarı zemin) sorun bitti. Ölçüm betiği "hedef parlıyor" diyordu, çünkü yalnızca sınıf adına bakıyordu; kusuru ancak ekran görüntüsüne bakınca gördük. Bir şeyin kodda var olması, gözle göründüğü anlamına gelmez.

## 321. Bilgiyi merak anında vermek

Bütün menüleri baştan anlatan uzun bir tur yapabilirdik ama çocuk o sırada menüyü henüz merak etmiyor, söyleneni de unutur. Şimdi cümle, çocuk menüyü kendi açtığı anda çıkıyor: soru aklındayken gelen cevap daha kolay hatırlanır. Aynı bilginin ikinci kez söylenmemesi de önemli; bunun için cihaz hangi menünün anlatıldığını hatırlıyor. Bu bilgi şehre değil cihaza yazılıyor, çünkü öğrenen şehir değil oyuncu.

## 322. Eksi zaman olur mu?

Oyun her karede "son kareden beri ne kadar geçti" diye sorar ve kamerayı o kadar ilerletir. Tarayıcı ilk karenin saatini bazen yükleme bitmeden yazıyor; oyun kendi saatini daha geç kurduğu için fark eksi çıkıyordu. Yumuşak geçiş formülü eksi sürede ters çalışır: hedefe yaklaşmak yerine katlanarak uzaklaşır. Kamera milyonlarca birim uzağa gidiyor, harita bir iki saniye görünmüyordu. Çözüm tek satır: süreyi sıfırın altına indirmemek. Dışarıdan gelen her sayıya "en az, en çok kaç olabilir" diye sormak, böyle hataları baştan önler.

## 323. Aynı sayıyı iki yere yazmak

Kartın üstten uzaklığı bir yerde, en çok boyu başka bir yerde yazılıydı. Biri 150'ye taşınınca öteki eski sayıyla kaldı ve kart ekranın altından taştı. Şimdi boy, üstten uzaklığın kendisinden hesaplanıyor: "ekran eksi başladığın yer". Birbirine bağlı iki sayıyı elle yazmak yerine birini ötekinden türetmek, biri değişince ötekinin unutulmasını önler.

## 324. Önce ölç, sonra tasarla

Boru sızıntısı iki oyun yılında on kez çıkıyor ama suya ortalama etkisi yalnızca binde üç. Oyunda bir kuralın bulunması, oyuncunun onu hissettiği anlamına gelmez. Yeni özellik eklemeden önce var olanın ne kadar görüldüğünü ölçmek, bazen yeni kural değil daha iyi bir görüntü gerektiğini gösterir.

## 325. Renk nerede karışıyor?

Aynı karartma telefonda koyu, bilgisayarda soluk çıktı. Yüksek kalitede görüntü ekrana gitmeden önce bir ara resme çiziliyor ve orada renkler ışık miktarı gibi, yani doğrusal karışıyor. Yüzde 60 siyah, ışığı yüzde 40'a indirir ama göz bunu çok daha aydınlık görür. Yarı saydam bir şey iki yerde farklı görünüyorsa ilk bakılacak yer, karışımın hangi renk uzayında yapıldığıdır.

## 326. Rastgelelik sırasını bozmamak

Kaçağın hangi karede çıkacağı rastgele görünmeli. Oyunun ortak zarını bir kez daha atsaydık, ondan sonraki bütün olaylar kayar, aynı tohumla açılan şehir başka gelişirdi. Bunun yerine olayın kendi numarası karıştırılıp kare seçiliyor: sonuç dağınık görünür ama zar hiç atılmaz. Yalnızca görüntüyü ilgilendiren çeşitlilik için kimlikten türetmek, ortak zarı kullanmaktan güvenlidir.

## 327. Hedefi en dar koşula göre koy

Beş ders var, akla gelen en üst rozet eşiği de beş. Ama derslerden biri eski çağlarda kapalı; o şehirlerde rozet hiç tamamlanamazdı. Bir hedef koyarken "en çok kaç olabilir" sorusu en geniş duruma göre değil, en kısıtlı duruma göre sorulur.

## 328. Aynı yükseklikte iki yüzey

Köy karelerinin yeşil çimeni ile altındaki gri kaidenin üst yüzü tam aynı yükseklikteydi. Ekran kartı hangisinin önde olduğuna karar veremez, sonuç piksel piksel değişebilir; buna derinlik çakışması denir. Çözüm yüzeylerden birini gözün göremeyeceği kadar, burada karenin binde dördü kadar kaydırmaktır. Titreyen ya da bir görünüp bir kaybolan yüzeyde ilk şüpheli budur.

## 329. Eski planı ölçmeden uygulama

Fotoğraf albümünün eski planında çağ kaydırıcısı “yalnızca görüntü anahtarı” diye yazıyordu. Koda bakınca çağın her binada ayrı saklandığı ve birkaç ayrı görünümde kullanıldığı ortaya çıktı. Plan yazıldığı günün bilgisidir; işe başlamadan önce dayandığı varsayımları koda bakarak yeniden sınamak, yarı yolda büyüyen işleri önler.

## 330. Önce yer var mı diye yoklamak

Tarayıcının deposu sınırlıdır ve ne kadar yer kaldığını güvenilir biçimde söylemez. Fotoğraf yazıldıktan sonra oyun geçici bir parça daha yazmayı dener ve hemen siler. O parça sığmıyorsa fotoğraf geri alınır, çünkü yer şehir kaydına lazımdır. Kaynak paylaşan iki özellikte hangisinin öncelikli olduğuna baştan karar vermek, dolduğu gün sürpriz yaşatmaz.

## 331. "Çalıştı" demek sonuca bakmak değildir

Önce ve sonra fotoğrafında ilk deneme bütün sayılardan geçti: iki resim vardı, yılları ve yerleri doğruydu. Resme bakınca “Önce”de hiç bina yoktu. Çağ değişince binalar yeniden büyümeye başlıyor, resim de tam sıfır boydaki kareyi alıyordu. Bir işin yapıldığını saymak kolaydır; doğru yapıldığını görmek için sonucun kendisine bakmak gerekir.

## 332. İndirmek ile paylaşmak aynı şey değildir

Telefonda bir resmi vermenin iki yolu var: cihaza indirmek ya da paylaşma penceresini açmak. Paylaşma penceresi daha kolaydır, ama mesajlaşma uygulamalarını da gösterir. Çocuk oyununda bu yüzden indirme seçildi. Bir özelliği eklerken kolay yolun yanında ne getirdiğine de bakmak gerekir.

## 333. Eklemeden önce saymak

“Şehre daha çok hikâye ekleyelim” deyince ilk akla gelen yeni olaylar yazmaktı. Önce sayıldı: kalabalık bir şehirde zaten 18 saniyede bir haber çıkıyor. Yani sorun azlık değil, hikâyelerin izlenememesiydi ve plan buna göre değişti. Kısa bir ölçüm, yanlış şeyi iyi yapmaktan korur.

## 334. Yeni şey, eski saate bakmalı

Kardan adam için ayrı bir “kış başladı” kuralı yazılmadı. Çatılardaki karı belirleyen eğri kardan adamın boyunu da belirliyor. Böylece kar erirken o da küçülüyor ve ikisi hiç çelişmiyor. Aynı bilgi iki yerde tutulursa bir gün biri değişir, öbürü eski kalır.

## 335. Yeni oyunun altında eski çözüm dursun

Kayıp kediyi artık çocuk arıyor, ama polisin bulma kuralı silinmedi. Çocuk ilgilenmezse, bulamazsa ya da izin yolu yıkılırsa eski kural devreye giriyor. Yeni bir özelliği çalışan eskisinin üstüne kurarsan, yeni özelliğin takıldığı yerde oyun durmaz.

## 336. Farkı ölçmeden önce gürültüyü ölç

Konvoy trafiği yavaşlatıyor mu diye bakarken ilk ölçüm "20 sefer az" dedi. Sonra konvoysuz şehri iki ayrı rastgelelikle koştuk: ikisinin arasında da 8 sefer fark çıktı. Konvoylu sonuç bu aralığın içindeydi. Bir değişikliğin etkisini söylemeden önce, hiçbir şey değişmeden sonucun kendi kendine ne kadar oynadığını bilmelisin.

## 337. Ortalamaya değil, en kötü duruma bak

Fırlatma için "açık havayı bekle" kuralı ortalamada 1-3 dakika bekletiyordu, kulağa hoş geliyor. Ama 60 haritayı 6 yıl boyunca denediğimizde en şanssız çocuk 24 dakika bekliyordu. Ortalama, kuralın çoğu zaman nasıl hissettirdiğini söyler; en kötü durum, birinin oyunu bırakıp bırakmayacağını.

## 338. İlerlemeyi nesneye değil, dünyaya bağla

Uydunun ne kadarının bittiği teknoloji merkezi binasında değil, şehrin kaydında duruyor. Bina yalnızca çalışmanın yapıldığı yer. Böylece merkez yıkılıp başka yere kurulunca uydu kaldığı yerden sürüyor. Bilgiyi binanın içine yazsaydık bina silinince emek de silinirdi ve bunu engellemek için her yıkma, taşıma ve geri alma yoluna ayrı kod gerekirdi. Bir bilgiyi nereye koyacağını seçerken şunu sor: "Bu şey yok olunca bilgi de yok olmalı mı?"

## 339. Önce sonucu kaydet, sonra gösteriyi oynat

Çocuk geri sayım düğmesine bastığı anda oyun uyduyu "gökte" diye kaydediyor. Duman, alev ve kamera ondan sonra oynayan bir gösteri. Tersini yapıp kaydı gösterinin sonuna bıraksaydık, 13 saniyenin ortasında tablet kapanınca aylarca süren iş yarım kalırdı. Banka uygulamaları da böyle çalışır: para önce aktarılır, yeşil tik canlandırması sonra gelir. Önemli bir olay ile onun görüntüsünü ayrı tut ve önemli olanı önce yaz.

## 340. Tahmin neden hiç yanılmıyor?

Oyundaki hava rastgele görünür ama değildir: her dilimin havası şehrin tohum sayısından hesaplanır. Aynı tohum ve aynı zaman her seferinde aynı sonucu verir. Bu yüzden uydu geleceği tahmin etmez, oyunun birazdan yapacağı hesabı önceden yapar. Tek tuzak, kuralın iki yerde yazılmasıdır: kurak yaz yağmuru sildiği için tahmin de silmelidir. Test bunu, tahmini alıp zamanı ileri sararak ve gerçekleşen havayla karşılaştırarak denetler. Gerçek hava tahmini ise yanılabilir, çünkü dünyanın tohumunu bilmiyoruz.

## 341. Yeni kalabalık nasıl bedavaya gelir?

Maça giden taraftarlar için fazladan yaya eklemedik. Şehirde aynı anda yürüyebilecek kişi sayısının bir tavanı var; taraftar, o an sokağa çıkacak sıradan bir yayanın yerini alıyor. Böylece hesap yükü aynı kalıyor, yalnızca kişinin amacı, rengi ve gideceği yer değişiyor. Atkı ve bayraklar da tek bir çizim komutuyla hepsine birden çiziliyor. Oyunlarda kalabalık hissi çoğu zaman sayıyı artırarak değil, var olan kişilere bir amaç vererek kurulur.

## 342. Geri dönüş düğmesi neden göründüğünden zordur?

Bir ayarı açıp kapatmak kolaydır, ama iki durum arasında gidip gelmek açık kapı bırakabilir. Bütçeliye her geçişte başlangıç parası verilseydi, oyuncu serbeste geçip dönerek sonsuz para kazanırdı. Çözüm, durumu silmek yerine dondurmaktır: kasa, kredi ve rapor saklanır, dönünce aynı yerden sürer. İyi bir sınama sorusu şudur: “Bu düğmeye on kez üst üste basarsam ne kazanırım?” Cevap “hiçbir şey” olmalı.

## 343. Neyi ölçebildiğini bilmek

Oyun, çocuğun su dersini bitirdiğini bilir ama suyu öğrendiğini bilemez. İkisi arasındaki fark küçük görünür, oysa özet “öğrendi” derse büyüğe yanlış güven verir. Bir rapor tasarlarken her satır için şunu sor: “Bunu gerçekten ölçtüm mü, yoksa tahmin mi ediyorum?” Ölçemediğin yerde yargı yerine soru koymak daha dürüsttür: sofrada sorulan bir soru, öğrenip öğrenmediğini oyundan iyi gösterir.

## 344. Sayacı kapıya koymak

Bir binaya kaç kişinin girdiğini öğrenmek için her odaya sayaç koymak yerine kapıya bir tane koymak yeter. Oyunda da yol, park ve ağaç araçlarının her birine sayaç eklemedik; hepsinin geçtiği “geri al” kapısında şehrin önceki ve sonraki hâlini karşılaştırdık. Böylece hiçbir araç unutulmaz ve geri alınan iş kendiliğinden düşer. Dikkat edilecek yanı, kapıdan beklenmedik şeylerin de geçmesidir: yol çizmek toprağı da düzelttiği için başta “araziyi şekillendirdi” diye sayılıyordu.

## 345. Ses dosyaları oyunlarda nasıl saklanır?

Geliştirme sırasında her cümle ayrı dosyadır; konuşması bol oyunlarda bu sayı on binleri bulur. Fark yayında çıkar: masaüstü ve konsol oyunları bunları çoğu zaman birkaç büyük ses paketinde toplar, çünkü diskten tek dosya okumak hızlıdır. Bizim oyunumuz tarayıcıda çalıştığı için tersi daha iyidir: 1685 kayıt 84 MB tutar ama yalnızca o an gereken cümle iner, oyuncu hepsini beklemez.

## 346. “Yeni” ne demek?

Bir rozetin bu hafta kazanıldığını anlamak için rozetin var olması yetmez, az önce yok olması da gerekir. Bu yüzden oyun saniyede bir şehre bakar ve bir önceki bakışla karşılaştırır. Tuzak şehir açılırken: eski kayıttaki yirmi rozet, boş bir başlangıçla karşılaştırılırsa hepsi “bu hafta kazanıldı” görünür. Çözüm, şehir açılınca ilk bakışı sayım değil başlangıç noktası saymaktır. Değişim ölçen her yerde önce şunu sor: neye göre yeni?

## 347. Yüzeyin bir “ön yüzü” var

Üç boyutlu modelde her yüzey, hangi yöne baktığını bir okla (normal) söyler. Oval tribünde oku yanlışlıkla ters çevirmiştim: telefonda her şey doğru görünüyordu, bilgisayarda yüksek grafikte tribün simsiyahtı. Çünkü telefon ışığı yüzeyin şeklinden hesaplıyor, yüksek grafikteki köşe gölgesi ise oka güveniyor. Aynı veriyi iki ayrı yer kullanıyorsa birinde doğru görünmesi yetmez; bu yüzden her grafik düzeyine ayrı bakılır ve artık bir test okların yönünü denetliyor.

## 348. Tahmin edilen sayı eskir, ölçülen sayı eskimez

İhtiyaç simgesinin yüksekliği kodda sabit bir sayıydı ve ilk binalar için doğruydu. Sonra daha uzun ev biçimleri eklendi, kimse o sayıyı hatırlamadı ve simge binanın içinde kaldı. Şimdi yükseklik modelin kendisinden ölçülüyor; yarın daha uzun bir bina eklense de simge çatının üstünde durur. Bir sayı başka bir şeyin sonucuysa onu elle yazma, o şeye sor.

## 349. Model mi, desen mi?

Bir meydanda yüzlerce taş var ama oyunda tek taş bile yok. Bilgisayar her noktayı boyarken “bu nokta taşın içinde mi, arasındaki çizgide mi?” diye bir hesap yapıyor. Şekli yandan görünen şeyi (tribün, çatı) model yapmak gerekir, dümdüz yüzeydeki ayrıntıya desen yeter. İnce desenin tek tuzağı uzaklıktır: taş ekranda bir noktadan küçük kalınca titreşir, bu yüzden uzaklaştıkça ortalama renge yumuşatılır.

## 350. Rastgele ama hep aynı

Meydandaki kar öbekleri rastgele duruyor ama oyunu her açışında aynı yerdeler. Çünkü gerçek bir zar atılmıyor: her noktanın yeri bir hesaba sokuluyor, sonuç zar gibi karışık çıkıyor. Aynı yer hep aynı sonucu verdiği için öbekler titremez, kaydetmeye de gerek kalmaz. Komşu sonuçlar yumuşakça birbirine karıştırılınca da kare kare lekeler yerine kar öbeği görünür.

## 351. Söz ile kural aynı şeyi söylemeli

Oyunun kuralı üç yapıyı da kabul ediyordu ama cümlesi yalnızca birini söylüyordu. Oyuncu kuralı göremez, yalnızca cümleyi bilir; bu yüzden eksik cümle de bir hatadır. Düzeltirken ikinci bir uyuşmazlık çıktı: yeşil halka banka için çizilmişti, postane o kadar uzağa yetişmiyordu. Bir cümle değişince onunla birlikte görünen her şeye bakmak gerekir.

## 352. Tahmini ölçmek

Planı yazarken “trafik ekipleri yavaşlatmazsa rota seçmenin anlamı olmaz” diye düşündüm. Ölçünce yanlış çıktı: kısa görünen yol bugünkü kuralla da en hızlıdan geç varıyor, trafiği eklemek bunu neredeyse hiç değiştirmiyor. Farkı yolun genişliği yapıyor. Ölçmeseydik gereksiz bir kural yazacak, üstelik ekipleri de yavaşlatacaktık. Büyük bir işe başlamadan önce en önemli varsayımı küçük bir deneyle sınamak ucuzdur.

## 353. Ölçümü de sınamak

Planda “kısa yol %22, eski rota %16 geç” yazmıştım; ikisi de yanlıştı, çünkü ölçüm betiği yokuşları saymıyordu. Düzelttiğim ilk hâlde de “kısa yol en hızlıdan daha hızlı” çıktı. Bu imkânsızdı ve hatayı ele verdi: betik yolu yol olmayan karelerden geçirmişti. Bir sayıya güvenmeden önce “bu sonuç mümkün mü?” diye sormak ve oyunun kendi hesabını kullanmak gerekir.

## 354. Yardım, kararı elinden almamalı

Rota aracının ilk hâli bir dokunuştan sonra yolun kalanını en hızlı biçimde tamamlıyordu. Kullanışlıydı ama oyunun asıl sorusunun cevabını da veriyordu. Bir araca kolaylık eklerken “bu, oyuncunun vermesi gereken karar mı, yoksa yalnızca el emeği mi?” diye sorulur: emek azaltılır, karar bırakılır.

## 355. Bekleme anını karara çevirmek

Oyunlarda tempo, gergin ve sakin anların sırasıyla kurulur. Ama sakin an tamamen boşsa oyuncu yalnızca bekler. Görev Merkezi'nde arada bir haber gelir (“Hava çok kuru, yangın çıkabilir”) ve çocuk ekibi önceden yola koyabilir. Zorlama yoktur, ama düşünen kazanır. İşe yarayıp yaramadığı da ölçüldü: ortada bekleyen ekip çoğu çağrıda 4-7 saniye kazandırıyor. Kazandırmasaydı bu düğme süs olurdu.

## 356. Dikkati çalma, haber ver

Birden çok iş aynı anda sürünce en kolay hata, yeni gelen işi öne atmaktır: çocuk yol çizerken ekran değişir ve düşündüğü yarım kalır. Burada yeni çağrı yalnızca haber verir, geçiş kararı çocuğundur ve yarım bıraktığı yol olduğu gibi bekler. Kodda karşılığı da basittir: “süren çağrılar” ile “bakılan çağrı” ayrı tutulur. Süre hepsinde işler, ama dokunuşlar yalnızca bakılana gider.

## 357. Animasyonu "zamanın fonksiyonu" yazmak

Ambulans sahnesinde "görevli bir adım at, sonra bir adım daha" diye durum tutmuyoruz. Tek bir fonksiyon var: işin kaçıncı saniyesindeyiz → herkes nerede? 5,4. saniyeyi sorunca hep aynı cevabı verir. Böylece oyun duraklayınca, hızlanınca ya da kamera sonradan açılınca sahne bozulmaz; 14 saniyeyi testte 0,05 saniye adımlarla gezip kimsenin ışınlanmadığını da denetleyebiliriz.

## 358. Testin haklı çıktığı an

"İş bitmeden yetişemeyecekse destek önerme" kuralını yazınca eski bir test kaldı. İlk tepki testi değiştirmek olabilirdi. Oysa test doğruydu: kural, yoldaki desteği de şimdiden çalışıyor sayıyordu, bu yüzden ikinci desteği gereksiz görüyordu. Doğrusu, her ekibin yalnızca vardıktan sonraki işini toplamak. Kalan test önce "hangimiz yanılıyor?" sorusudur.

## 359. Kilitli düğme neden kötü bir öğretmendir

Soluk bir düğme "şimdi olmaz" der ama "neden"i söylemez; oyuncu bozuk sanır. Bu kez de öyle oldu: eksik olan ekip sayısıydı, sen yolu suçladın. Daha iyi yol düğmeyi basılabilir bırakıp basılınca eksik olanı söylemek ve oraya işaret etmektir. Aynı iş, ama hata mesajı yerine yol tarifi.

## 360. Aynı sahneyi iki yerde oynatmak

Sahneyi çizen kod "Görev Merkezi" diye bir şey bilmiyordu; yalnızca birkaç bilgi okuyordu: olay ne, araç nerede durdu, iş kaçıncı saniyede. Kendi şehrindeki olaylara da aynı küçük bilgi kartını doldurunca yüzlerce satırlık çizim kodu değişmeden orada da çalıştı. Buna arayüz denir: iki taraf birbirini değil, aradaki kartı tanır.

## 361. Özellik anahtarı

Yeni bir özelliği tek bir "açık mı?" ayarına bağlamaya özellik anahtarı denir. Sorun çıkarsa kodu sökmek yerine anahtar kapatılır. Ama anahtar ancak kapalı hâli de denenirse işe yarar; bu yüzden test, kapalıyken eski davranışın döndüğünü ayrıca denetler.

## 362. Görünmez katman

Yön okları haritanın üstünde duran saydam, tam ekran bir katmanda çiziliyor. Saydam olması dokunuşu geçirmesi demek değildir: katman bütün dokunuşları yuttu ve harita tepkisiz kaldı. Gözle bakınca her şey doğru görünüyordu; hatayı, o noktada en üstte hangi öğe var diye soran deneme buldu.

## 363. Ad ile kimlik ayrı

Düğmede artık "Görev Modu" yazıyor, ama kodun içindeki kısa adı hâlâ "merkez". Ekranda görünen ad ile kodun kullandığı kimlik ayrı tutulursa, adı değiştirmek tek satırdır ve ona bağlı kayıtlar, örneğin en iyi vardiya puanı, bozulmaz.

## 364. Tasarım pikseli

Haritadaki düğmelerin yeri gerçek pikselle değil, "tasarım pikseli" ile yazıldı. Oyun açılınca ekrana bakıp bir tasarım pikselinin kaç gerçek piksel olduğunu hesaplıyor; resim, yerler ve yazılar aynı sayıyla büyüyüp küçülüyor. Böylece düğme her ekranda kendi şehrinin altında kalıyor. Yazıların bir de alt sınırı var, küçük telefonda okunmaz olmasınlar diye.

## 365. Ölç, sonra karar ver

Küçük canlı pencere şehri ikinci kez çiziyor, yani bedava değil. "Hızlı bilgisayarda açılsın" demek kolay, ama oyun bilgisayarın hızlı olup olmadığını adından bilemez. Bu yüzden iki saniye boyunca kaç kare çizebildiğini sayıyor: yeterliyse pencereyi açıyor, açınca yavaşlarsa kapatıyor. Açma sınırı (45) ile kapatma sınırı (36) bilerek farklı. Aynı olsaydı pencere sınırda bir açılıp bir kapanırdı. Evdeki termostat da aynı nedenle iki ayrı sıcaklık kullanır.

## 366. Hangi saat?

Günlük hep "Günaydın" diyordu, çünkü cümle tek ve sabitti. Düzeltirken ilk soru şuydu: hangi saate bakmalı, senin saatine mi, şehrin saatine mi? Oyunda iki saat var ve ekranda görünen şehrinki. Gökyüzü karanlıkken "İyi günler" demek tuhaf olurdu, bu yüzden selam şehrin saatine uyuyor. Bir programda aynı adı taşıyan iki bilgi varsa, hangisini kullandığını açıkça seçmek gerekir.

## 367. Kapatmadan çıkmak

Ana ekrana dönmenin kolay yolu sayfayı baştan yüklemekti. Ama o zaman şehir yalnızca kayıttan geri gelir; cihazda yer kalmadığı için kayıt yazılamadıysa kaybolurdu. Bu yüzden oyun kapanmıyor, ana ekranın arkasında bekliyor. Kayıt da ayrıca yazılıyor. Önemli bir şeyi tek bir yola bağlamamak, yani bir yol bozulursa ötekinin çalışması, programcılıkta sık kullanılan bir güvenlik kuralıdır.

## 368. Davet et, bölme

Kendi şehrinde çağrı gelince kartı hemen açmak kolaydı. Ama çocuk o sırada yol çiziyorsa işi yarıda kalırdı. Bu yüzden oyun yalnızca haber veriyor ve simge gösteriyor. Dokunan yönetiyor, dokunmayanın şehrinde ekip kendisi gidiyor ve ceza yok. Oyuncunun isteyerek girdiği bir görev, önüne açılan pencereden daha az rahatsız eder.

## 369. Ölçüyü değiştirirsen iyileşmeyi göremezsin

İkinci itfaiyeyi kurunca hedef süre de yeni istasyona göre kısalsaydı, çocuk daha hızlı varır ama karnesi aynı kalırdı. İyileşmeyi görmek için hedefi eski şehre göre sabit tutmak gerekir. Aynı şey deneylerde de geçerlidir: önce ve sonra aynı cetvelle ölçülür. Bu planı hazırlarken ben de bir ölçü hatası yaptım; taslakta itfaiye yerine otobüsün hızını kullanmıştım. Sayılar önceki ölçümle uyuşmayınca fark ettim.

## 370. Çok seçenek, seçememek demektir

İkinci istasyon haritada 75 yere kurulabiliyordu ve ilk hâlinde hepsini gösterdim. Mavi yerler birbirine yapıştı, parmakla istediğine dokunmak zorlaştı. Oysa yan yana iki yerin sonucu neredeyse aynıydı. Şimdi her küçük bölgeden yalnızca en iyi yer görünüyor. Çocuk daha az yer görüyor ama gerçekten farklı yerler arasında seçim yapıyor.

## 371. Zincir, en yavaş halkası kadar hızlıdır

Irmağa hızlı bir köprü yapmak itfaiyenin yolunu ortalama 1,2 saniye kısalttı. Köprüye giden dar sokağı da genişletince kazanç 3 saniyeye çıktı. Köprünün kendisi değişmedi, ama önündeki dar yol artık onu yavaşlatmıyordu. Bir şeyi hızlandırmak istersen önce en çok nerede beklendiğine bak: orası düzelmeden başka yeri iyileştirmek az işe yarar.

## 372. Önce herkesin geçtiği yeri düzelt

Şehirde on üç sokağı tek tek genişletip ölçtük. En çok işe yarayan, en uzun ya da en kalabalık sokak değildi; istasyonun kapısından başlayan sokaktı. Çünkü ekip nereye giderse gitsin önce oradan geçiyor. Bir işin her seferinde tekrarlanan adımını biraz hızlandırmak, ara sıra yapılan bir adımı çok hızlandırmaktan daha çok kazandırır.

## 373. Az örnek seni kandırabilir

Rozet eşiğini koymadan önce zayıf yatırımları 25 vardiyayla ölçtük ve “6 saniyeyi geçmiyor” dedik. Test aynı şeyi yeniden deneyince 8 saniye çıktı. 3600 vardiyayla ölçünce gerçek sınır göründü ve eşik 8’den 10’a çıktı. Nadir olan şey az denemede hiç görünmez; “hiç olmuyor” demeden önce kaç kez denediğine bak.

## 374. Önce ölç, sonra vaat et

Üst geçidin “trafiği çözeceğini” sanmak kolaydı. Oyuna eklemeden önce kaynağa geçici bir deneme kancası koyup aynı kaydı üç türlü yürüttük: hiçbir şey yok, yaya geçidi, üst geçit. Ortadaki araçlar yaya geçidinde yavaşladı, üst geçitte yavaşlamadı; ama şehrin biten yolculuk sayısı belirgin değişmedi. Asıl fark otoyolda çıktı: karşıya geçen yaya sıfırdan iki yüze yükseldi. Aynı başlangıçtan yalnızca tek şeyi değiştirerek denemek (kontrollü deney), bir özelliğin neye yaradığını ve neye yaramadığını yazmaya başlamadan gösterir.

## 375. Geçici olan silinince ne olur?

Üst geçidi kurmak işin yarısıydı. Öbür yarısı şu sorulardı: altındaki yol yıkılırsa, yanına kavşak gelirse, merdivenin indiği patika silinirse ne olacak? O sırada köprünün ortasında yürüyen biri varsa? Hesaba katmasaydık o yaya otoyolun ortasında kalırdı. Bir şeyi eklerken onun dayandığı şeyleri (yol, patika) yazıp her biri değişince ne olacağına karar vermek, hataların çoğunu daha doğmadan yakalar.

## 376. “Yoksa” dalına dikkat

Gece dükkâna yürüyen yayalar bilerek yazılmamıştı. Kural “sabahsa işe, akşamsa eve, yoksa dükkâna” diyordu. Gece, kimse düşünmediği için “yoksa”nın içine düşmüştü. Bir kuralın “geri kalan her şey” bölümünde neler olduğunu sayıp görmek, sessiz hataları bulmanın en kolay yollarından biridir.

## 377. “Var mı?” ile “kaç?” farklı sorudur

Üst geçidi haritada 1 sayısıyla tutuyorduk. Asansörlü olana 2 dedik. Kodda “1 mi?” diye soran her yer asansörlü geçidi bir anda görmez olurdu; “0 değil mi?” diye soranlar ise hiç etkilenmedi. Bir şeyin yalnızca var olup olmadığını öğrenmek istiyorsan tam sayısını sorma: ileride yeni bir çeşit gelince kod kendiliğinden doğru kalır.

## 378. Öğüt verilen yerde öğüt uygulanabilmeli

Danışman “bu geçidin yerine üst geçit koy” demeden önce, oyuncunun oraya dokununca geçeceği denetimin aynısını çalıştırıyor. Kare eğimliyse ya da köprü başındaysa eski öğüdü veriyor. Öneren kod ile izin veren kod ayrı kurallar kullansaydı, çocuk söyleneni yapar ve “buraya olmaz” yanıtını alırdı. Aynı soruyu iki yerde soruyorsan cevabı tek yerden al.

## 379. Plan ile gerçekleşen ayrı şeylerdir

İzlenen kişinin kartı sabahtan yazılmış planı gösteriyordu. Kişi dükkâna yetişemeyince kart yine de oraya gitmiş gibi sayıyordu. Artık gidilemeyen durak plandan çıkıyor ve sayaç yalnızca gerçekten varılan yerleri sayıyor. Ekranda ilerleme gösteriyorsan onu niyetten değil, olan bitenden hesapla.

## 380. Tavan, altındaki ritmi gizler

Şehirde gece az, sabah çok araba çıksın diye bir saat eğrisi var. Ölçünce araç sayısının bütün gün aynı kaldığı görüldü: yollar tıkalı olduğu için sayı hep en üst sınırda duruyor ve eğri hiç görünmüyor. Bir ayar etkisiz görünüyorsa önce başka bir sınırın onu örtüp örtmediğine bak.

## 381. Zincir en dar halkası kadar akar

Bütün şehir tıkalı görünüyordu ama sebep tek bir dar sokaktı. Yolcu sayısını onda bire indirmek bile işe yaramadı, o sokağı genişletmek geçen araba sayısını ikiye katladı. Dar yer genişleyince sıra bir sonraki dar yere gelir, o yüzden ilk düzeltmede sonuç hemen görünmeyebilir. Bir şeyi hızlandırmak istiyorsan önce en yavaş noktayı ölçerek bul.

## 382. Sorunu gösterirken bütününü göster

Danışman eskiden tıkanan tek kareyi gösteriyordu. O kareyi genişleten çocuk hiçbir değişiklik görmüyordu, çünkü kuyruk yandaki dar kareye geçiyordu. Şimdi yolun tamamı parlıyor ve ilk düzeltmede fark görülüyor. Bir öğüt doğru olsa bile sonucu görünmüyorsa insan ona güvenmez; öğüdü, uygulayınca işe yarayacak büyüklükte ver.

## 383. Düğme koymadan önce neyi değiştirdiğini ölç

"Otobüs ekle" düğmesi planlarken önce otobüs sayısını iki katına çıkarıp ölçtük: trafik neredeyse aynı kaldı, çünkü hesap otobüs sayısına hiç bakmıyordu. Düğmeyi hemen yapsaydık çocuk basacak ama bir şey değişmeyecekti. Ölçü seçmek de önemli: otobüsün başarısı daha çok araba yolculuğu değil, daha az arabadır.

## 384. İki yer aynı saate bakmalı

Vapur eskiden yalnızca ekranda yüzüyordu; oyunun hesabı onun nerede olduğunu bilmiyordu. Yolcu binebilsin diye vapurun yerini tek bir tarifeden (oyun saatinden) hesapladık: hem ekran hem yolcu oraya bakıyor. Aynı bilgi iki yerde ayrı ayrı tutulursa er geç ayrışır, yolcu boş suya biner. Tek kaynak, iki okuyan.

## 385. Ağ, parçalarının toplamından büyüktür

Tek başına duran iskeleye kimse gelmiyordu, çünkü yanında ev yoktu. Yanına bir otobüs durağı koyunca durağın ulaştığı bütün evler iskelenin de müşterisi oldu. Ama ölçünce bedeli de çıktı: bütün durakları tek otobüs turu gezdiği için her yeni durak turu uzatıyor ve otobüsü seyrekleştiriyor. Gerçek şehirlerde de durak eklemek yetmez, yanına otobüs eklemek gerekir.

## 386. Gösterilen ile hesaplanan ayrı olabilir

Durakta 49 kişi bekliyor ama ekranda 8 kişi duruyor. Oyunlar kalabalığı çoğu zaman böyle anlatır: hesap gerçek sayıyla yapılır, sahneye onu hissettirecek kadar figür konur. Böylece telefon yorulmaz, bilgi de doğru kalır.

## 387. Azalan verim

İlk otobüs isteğin %36'sını taşıdı, ikincisi 30, üçüncüsü 21, dördüncüsü 11 puan ekledi. Her yeni otobüs öncekinden az işe yarar, çünkü yolcuların çoğu zaten taşınmıştır. Bu yüzden “ne kadar çok, o kadar iyi” yerine “nerede yeter” diye sormak gerekir; kart da bunu “Önerilen” sayısıyla söyler.

## 388. Üçgen bütçesi

Ekran kartı her şekli üçgenlerden çizer, bu yüzden her modele bir sınır koyarız. Haydarpaşa ilk hâlinde 6.602 üçgendi, sınır 5.000'di. Sundurmaların gizlediği avlu kemerlerini, traverslerin görünmeyen yüzlerini ve kulelerin kapalı kapaklarını çıkarınca 4.924'e indi ve görüntü neredeyse hiç değişmedi. İyi sadeleştirme, kimsenin görmediği yerden kısmaktır.

## 389. Genel kural ve istisna

Oyunda uzun yapılar yüzünü yola döner; bu çoğu bina için doğrudur. Haydarpaşa'da ise tanınan yüz denize bakandır. Koda "Haydarpaşa ise şöyle yap" yazmak yerine `denizeBak` diye bir özellik ekledik. Yarın denize bakması gereken başka bir yapı gelirse aynı özelliği işaretlemek yeter.

## 390. Bir özelliği eklemek, onun yolunu da açmaktır

Garın yolcu alanını 4 kareden 7 kareye çıkarmak tek satırlık bir işti. Ama gar, yol ile rayın arasına girince yolcunun istasyona giden yolunu kapatıyordu: sayı büyüyor, kimse trene binemiyordu. Bu yüzden yolcuyu garın ön kapısından geçirip perona çıkardık ve bir test yazdık: kişi yürür, bekler, biner, hiçbir yerde sıçramaz. Yeni bir şey eklerken yalnızca "ne kazandırıyor" diye değil, "eskiden çalışan neyin önüne geçiyor" diye de sormak gerekir.

## 391. Çalışıyor görünmek yetmez, ölçmek gerekir

Yeni seferler testlerden geçti, ekranda da düzgün görünüyordu. Yine de ölçünce durakta bekleyenler iki katına çıkmıştı. Trenlerin yerini yazdırınca neden ortaya çıktı: üçü aynı noktadaydı. Biri hemzemin geçitte takılınca arkadaki ona yetişiyor, sonra hep birlikte gidiyorlardı; durak önce üç treni birden, sonra uzun süre hiçbirini görmüyordu. Gerçek hayatta otobüslerin art arda gelmesi de böyle olur. Çözümü de aynıdır: ilk durakta (bizde gar) aralığı yeniden açmak, yani önceki yeni kalktıysa sıradakini biraz bekletmek.

## 392. Bilgisayar 0,1'i tam yazamaz

Tramvay her adımda 0,16 kare ilerler. Bunları toplayınca 45. karedeki durağa tam 45'te değil, 44,9999999'da varıyordu. Program "45'e geldi mi?" diye sorunca cevap hayırdı; bir sonraki adımda ise durak "çok yakın, demek ki buradan kalktım" diye atlanıyordu. Sonuç: o durağa hiç tramvay uğramıyordu. Bilgisayar küsuratlı sayıları yaklaşık tutar. Bu yüzden "eşit mi?" yerine "yeterince yakın mı?" diye sorulur.

## 393. Tanınmayı ayrıntı sayısı değil, doğru ayrıntı sağlar

Eski vapurda da baca ve pencere vardı ama "bir tekne" gibi duruyordu. Tanınmasını sağlayan birkaç işaret oldu: siyah borda, sarı baca, açık güverte, sıra sıra pencere. Oyunda nesneler küçük görünür; o yüzden önce uzaktan seçilen büyük renkler ve biçim kurulur, can simidi gibi küçükler sonra gelir. İyi sınama: modeli değil, oyundaki uzak görüntüyü yan yana koymak.

## 394. Simetri hatayı saklar

Eski vapurun başı ve kıçı aynıydı. Bu yüzden iskeleden çıkarken önce geri geri iskelenin içine girdiğini kimse fark etmedi. Başı belli olan vapuru koyunca hata hemen göründü. Yazılımda da böyledir: deneme verisi fazla düzgünse (hep aynı sayı, hep simetrik biçim) hatalar görünmez. İyi bir deneme, sağı solu birbirinden farklı olan örnekle yapılır.

## 395. Kayıtta sıra numarası varsa yeni öğe sona eklenir

Kayıt dosyası "simit tezgâhı" diye yazmaz, süsün listedeki sıra numarasını yazar; böylece kayıt küçük kalır. Bunun bir bedeli var: listenin ortasına yeni bir süs eklersek ondan sonrakilerin numarası kayar ve eski şehirlerdeki banklar fenere dönüşür. Bu yüzden yeni öğe kayıt listesinin sonuna yazılır, ekrandaki yeri ise ayrı bir listeden gelir.

## 396. Aynı adı taşıyan iki liste

Programda "yönler" listesi iki yerde vardı ve sıraları farklıydı: birinde 0 numara doğu, ötekinde güney demek. Bir parçayı taşırken yanlış listeyi kullanınca bütün banklar çeyrek tur döndü. Testler geçiyordu, hatayı ekran görüntüsü gösterdi. Bir sayının anlamı hangi listeye ait olduğuna bağlıysa, listeye kendi adını vermek ve sırasını testle sabitlemek gerekir.

## 397. Boş liste de bir durumdur

İskeleler, uzun hatta denizdeki şamandıralarla birlikte tek parça çiziliyordu. Kısa hatta şamandıra sayısı sıfıra inince "hepsini birleştir" işlemi boş listeyle karşılaştı ve durdu; şamandırayla birlikte iskeleler de çizilmedi. Testlerde hep uzun hat kullanıldığı için görülmedi. Bir şeyi sayarken üç durumu denemek gerekir: çok, bir ve hiç.

## 398. Hareketi çizme, tarif et

Bir figürü oynatmak için her karesini ayrı çizmek gerekmez. Görevlinin duruşu yalnızca dört sayıdır: sol kol, sağ kol, gövde eğimi, ellerin yaklaşması. "Saplama" ve "kaldırma" diye iki duruş yazılır, aradaki kareler bu sayıların karışımıyla kendiliğinden çıkar. Animasyonda bunlara ana kare denir. Kürek de aynı sayılardan hesaplanan iki elin arasına yerleştiği için elden kaymaz.

## 399. Kim kimi izliyor?

Önceden hortumun ucu bir yere, görevli başka bir yere ayrı ayrı çiziliyordu; kol oynayınca ikisi ayrılırdı. Şimdi sıra belli: önce duruş, duruştan elin yeri, elden lansın yeri, lanstan suyun başladığı nokta. Bir şey değişince arkasındakiler kendiliğinden doğru yere gelir. Birbirine bağlı şeylerde tek bir kaynak seçip ötekileri ondan hesaplamak, her birini ayrı ayarlamaktan sağlamdır.

## 400. Saate değil, duruma bak

Görevlinin sedyeyi ne zaman tutacağını saniye saniye yazabilirdik: "2,8'de tut, 11,2'de bırak". Bunun yerine uzaklığa bakıyoruz: sedyenin ucuna gelince tutar, uzaklaşınca bırakır. Yürüyüş süresi yarın değişse bile el yine doğru anda uzanır. Davranışı saate bağlarsan her değişiklikte yeniden ayar gerekir; duruma bağlarsan kendini ayarlar.

## 401. Hikâyeyi bekleyen kişi anlatır

Kedi aramasında polislerin işi belliydi, ama sahneyi asıl anlatan kedisini bekleyen kişi oldu: önce sesleniyor, sonra eğilip seviyor. İzleyen, olayın önemini işi yapandan çok etkilenen kişinin tepkisinden anlar. Bir sahne sönük kalıyorsa yeni hareket eklemeden önce "bundan kim etkileniyor, ne yapardı?" diye sormak işe yarar.

## 402. Test geçer, göz yakalar

Komşunun el salladığını test doğruladı: kol açısı doğruydu. Ama ekran görüntüsünde komşu yandaki evin duvarına gömülüydü, yani hareketi kimse göremezdi. Test "hesap doğru mu?" sorusunu yanıtlar, "oyuncu bunu görüyor mu?" sorusunu yanıtlamaz. Görsel işlerde ikisi de gerekir.

## 403. Tahmin etmek mi, biraz geriden gelmek mi?

Simülasyon saniyede 10 adım atar, ekran ise 60 kare çizer. Aradaki kareleri doldurmanın iki yolu var: aracın nereye gideceğini tahmin etmek ya da bilinen yerini biraz geriden izlemek. Tahmin gecikmesizdir ama araç durunca yanılır ve görüntü geri zıplar. Geriden izlemek saniyenin dörtte biri kadar gecikir ama hiç yanılmaz. Oyuncu bu küçük gecikmeyi fark etmez, zıplamayı hemen fark eder.

## 404. Test de yanılabilir
Arka tekerlek testi önce “arka, önün içinden geçmiyor” diye kaldı. Kolay yol beklentiyi gevşetmekti; onun yerine tekerleklerin izini sayı sayı yazdırdık. Hata testteydi: her karede yeni bir araç nesnesi yaratıyor, program da onu ilk kez gördüğü araç sanıp geçmişini unutuyordu. Test düzelince bu kez gerçek bir kusur çıktı: uzun aracın arkası kaldırım köşesine fazla yaklaşıyordu. Yanlış kurulmuş bir test, hem olmayan hatayı gösterir hem de olanı saklar.

## 405. Eğmek yerine kaydırmak
Bir kutuyu döndürerek eğersen bir kenarı yere gömülür, öteki havaya kalkar. Araçları yatırırken bunun yerine kaydırma (İngilizcesi shear) kullandık: yerdeki nokta hiç oynamaz, yükseldikçe yana kayma artar. Üst üste duran bir deste kâğıdı yandan itmek gibi: alttaki kâğıt yerinde durur, en üstteki en çok kayar. Gerçek araçta da tekerlek yolda kalır, yaylanan gövdedir.

## 406. Hız, ilerleme yüzdesi değildir
Bisikletlinin karedeki yerini yüzdeyle tutuyoruz: 0 giriş, 1 çıkış. Ama virajın iç yanından geçen yol kısa, dış yanından geçen uzun. Yüzdeyi her karede aynı hızla artırırsan bisikletli içeride yavaşlar, dışarıda koşar. Doğrusu her karede “kaç adım yol gittim” diye sormak, sonra onu o yolun uzunluğuna bölmek. Kare değişirken artan pay da yeni yolun boyuna çevrilmeli; test bizi tam o noktada yakaladı.

## 407. Torbadan çekme ve gizli yan etki
Olaylar bir torbadan çekilir gibi seçilir: torba bitmeden aynısı gelmez. Olaylara saat koyunca sinsi bir sorun doğdu: gece torbada az olay olduğu için torba çabucak boşalır ve yeniden dolar. Eski kod dolarken herkesi geri koyuyordu; yani gece geçince dün öğlenki sergi hemen yine gelebilirdi. Çözüm, yalnızca o saatte çıkabilenleri geri koymak. Yeni bir kural eklerken sor: eski kural hangi varsayıma dayanıyordu?

## 408. Küçük sayıların yuvarlanması
Sokaktaki yaya sayısı nüfusun yüzde 5'i olarak hesaplanıp aşağı yuvarlanıyordu. Bin kişilik şehirde sorun yok; on kişilik köyde 0,5 kişi, yani hep sıfır. Oranla çalışan her kuralı en küçük durumda da dene: büyükte görünmeyen kusur küçükte tam bir sessizliğe döner.

## 409. Ağırlık her zaman sıklık demek değildir
Olaylar torbadan çekiliyor: her tür turda bir kez gelir. Ağırlık yalnızca sırayı etkiler, sayıyı değil; ağırlığı yarıya indirmek olayı seyrekleştirmezdi. Bir ayarı değiştirmeden önce onun gerçekte neyi değiştirdiğini ölç. Çözüm, türün bazı turlarda sırasını savması oldu.

## 410. Görünen zaman ile işleyen zaman
Takvime gün eklemek için oyunun zamanını değiştirmek gerekmiyor. İşleyen zaman (tik) aynı kalır; ekrandaki tarih ondan hesaplanan bir yazıdır. Bütçe, tarım ve mevsim işleyen zamana bağlı olduğu için hiçbiri etkilenmez. Yeni bir bilgi gösterirken önce sor: bu bir kural mı, yoksa var olan durumun başka bir anlatımı mı?

## 411. Ondalık sayılarda sınır tuzağı
Bilgisayar 20,9999999 + 24 işlemini 45 diye yuvarlayabilir; tam sınıra düşen bir denetim bu yüzden bir yerde “bayram”, öbür yerde “bayram değil” der. Test bunu yakaladı, hata oyunda değil testin seçtiği sayılardaydı. Çözüm: sınırın tam üstünü değil, aralıkların ortasını denemek.

## 412. İki saat aynı anda değişmeli
Ekranda iki zaman göstergesi varsa (gökyüzü ve tarih), oyuncu ikisinin birlikte değişmesini bekler. Hesap doğru olsa da biri dönerken öteki 30 kez değişirse “bozuk” görünür. Gösterilecek bilgiyi azaltmak bazen onu doğru göstermenin en iyi yoludur.

## 413. Bir parçayı değil, zamanı durdur
Trafiği dondurmanın iki yolu var: her aracın hızını sıfırlamak ya da oyunun saatini ilerletmemek. İlkinde yeni araçlar çıkmaya, ışıklar dönmeye, olayların süresi akmaya devam eder ve sistem bozulur. İkincisinde her şey aynı anda durur ve kaldığı yerden sürer. Ortak bir saat kullanan sistemlerde duraklatma tek satırlık, güvenli bir iştir.

## 414. Ayın takvimi neden kayar?
Ramazan, Ay’a göre hesaplanan takvimdedir. Ay’ın bir turu yaklaşık 29,5 gün sürer, on ikisi 354 gün eder; Güneş yılı ise 365 gündür. Aradaki 11 gün yüzünden Ramazan her yıl biraz erken gelir ve yaklaşık 33 yılda bütün mevsimleri dolaşır. Kodda bunun için tablo gerekmedi: bilinen bir başlangıç günü ve 354,367 sayısı yetti. Doğruluğunu, bilgisayarın hazır takvimiyle 150 yılı karşılaştıran bir test denetliyor.

## 415. Tek ana bakan sınama neden yanıltır?
Kent meydanı için deneme şehrine tek bir patika karesi eklenince siren rotası sınaması kırıldı. Patika trafiği mi bozmuştu? Şehri beşer kez farklı rastgele başlangıçla çalıştırınca görüldü ki biten yolculuk aynı: ortalama 724 ve 717, koşuların kendi oynaması zaten bu kadar. Kırılan şey, kalabalığa yalnızca bir anda bakan sınamaydı. Doğru çözüm eşiği gevşetmek değil, kuralı birkaç anda denetlemekti. Bir sonuç değişince önce sor: bu gerçek bir etki mi, yoksa olağan dalgalanma mı? Bunu ancak ölçümü yineleyerek anlarsın.

## 416. Bilgisayar bir marşı dosyasız nasıl çalar?
Bandonun marşı bir ses dosyası değil, 64 sayılık bir liste: her sayı bir nota, 0 “önceki nota uzasın”, −1 “sus” demek. Kod her notayı çalınacağı anda üretir: iki testere dişi dalga ve açılıp kapanan bir süzgeç boruya, hızla sönen hışırtı trampete, kalından inen kısa bir ses davula benzer. Zamanlama ekran karesine bırakılmaz, çünkü kareler düzensiz gelir ve ritim aksar. Kod çeyrek saniye ilerisini ses kartının kendi saatine yazar, kart da tam vaktinde çalar. Çalgıcıların kolları da aynı saate bakar; bu yüzden müzikle birlikte hareket ederler.

## 417. Ölçümün kendisi bozuk olabilir mi?
Sağlık ocağını ölçerken ilk sonuç “sağlık gelse de hiçbir ev büyümüyor” dedi. Hastaneli deneme olmasa buna inanabilirdim. Ama hastanenin işe yaradığını zaten biliyorduk; o da sonuç vermeyince sorun sağlıkta değil, deneme şehrindeydi: su kulesi yolun üstüne denk gelmiş, hiç kurulmamıştı. Sonucunu önceden bildiğin bu denemeye kontrol denir. Yeni bir şeyi ölçerken yanına bir kontrol koy; kontrol yanlış çıkarsa önce ölçümü düzelt.

## 418. Bir ihtiyacı ikiye bölmek
Eskiden tek bir ihtiyaç vardı: “sağlık”. Sağlık ocağını ona bağlasaydık, ucuz ocak hastanenin yerini tamamen alırdı ve kimse hastane kurmazdı. Bu yüzden ihtiyacı ikiye ayırdık: “sağlık” küçük evlerin, “hastane” apartmanların ihtiyacı. Ocak yalnızca birincisini verir, hastane ikisini de. Böylece eski şehirler bozulmaz, çünkü hastanesi olan zaten ikisine de sahiptir. Yeni bir kural eklerken eskisini silmek yerine, eskiyi yeninin üst kümesi yapmak çoğu zaman en güvenli yoldur.

## 419. Kural değişince eski ödüle ne olur?
Köyün listesine yeni bir madde eklemek kolay, ama dün “tamam” olan köy bugün “eksik” görünürdü ve çocuk hiçbir şeyi bozmadan ödülünü kaybederdi. Bunu önlemek için kayda küçük bir iz koyduk: 1, köy eski listeyle kutlandı; 2, yeni listeyle. Eski kayıtlarda zaten 1 yazıyordu, bu yüzden dönüştürme gerekmedi. Programcılar buna geriye uyumluluk der. Kuralı değiştirirken hep şu soruyu sor: “Eski kurala göre kazanmış biri şimdi ne görecek?”

## 420. Aynı soruyu tek yerde sormak
“Bu binadan ambulans çıkar mı?” sorusu kodda iki ayrı yerde soruluyordu: olağan olaylarda ve çocuğun ekipleri yönettiği modda. İkisi de “bina hastane mi” diye bakıyordu. Yalnızca birini değiştirseydik ambulans bir modda ocaktan çıkar, ötekinde çıkmazdı. Bunun yerine soruyu tek bir işleve verdik; iki yer de ona soruyor. Kural bir daha değişirse tek satır yeter. Programcılar buna tek doğru kaynak der.

## 421. Varsayımı ölçmeden kural yazma
Planın başında “su basan yolu kapatırsan trafik rahatlar” diye düşünmüştük. Aynı şehri dört durumda çalıştırıp biten yolculukları saydık: kapatmak trafiği hızlandırmadı, ama suda duran arabayı yarıdan aza indirdi. Kural aynı kaldı, gerekçesi değişti: hız değil güvenlik. Ölçmeseydik oyun çocuğa yanlış bir şey öğretecekti. Aklına yatan bir neden, doğru neden olmayabilir; ucuzsa önce dene.

## 422. Rastgele görünen şey aslında hesap
Oyunda hava rastgele değişiyor gibi durur, ama her saatin havası şehrin tohum sayısından hesaplanır. Aynı tohum hep aynı havayı verir. Bu yüzden fırtına tahmini için ayrı bir “gelecek” saklamadık: aynı hesabı birkaç saat sonrası için çalıştırdık, tahmin de hep tuttu. Uydu ile teknoloji merkezi arasındaki fark yalnızca hesabın kaç dilim ileriye baktığı. Gerçek meteoroloji de hesap yapar, ama havanın başlangıç hâlini tam ölçemediği için yanılabilir.

## 423. Tarifeyi durdurma, tarifeye yeniden bin
Vapurların yeri yalnızca saatten hesaplanıyor. Fırtınada onları durdurmak için her vapura bir gecikme saati eklemeyi planlamıştık; o zaman gecikmeyi saklamak, kayda yazmak ve hattaki öbür vapurlarla aralığı korumak gerekirdi. Bunun yerine tarife hiç durmadı: vapur iskelede kaldı, tarifedeki yeri yine o iskeleye gelince ona katıldı. Sonuçta hem sıçrama olmadı hem aralık bozulmadı. Metroyu kaçırınca da saati değiştirmezsin, sıradakini beklersin. Zor görünen bir işte bazen önce sormak gerekir: bunu gerçekten saklamam gerekiyor mu?

## 424. Çalışan ama işe yaramayan kural
Su basacak yolu önce "en uzun kıyı yolu" diye seçtik. Kod hatasızdı ama ölçünce o yoldan on saatte yalnızca beş araba geçtiği çıktı: oyuncu yolu kapatsa da kapatmasa da hiçbir şey değişmeyecekti. Aynı şehirde on karelik işlek bir kıyı yolu vardı, onu da "kapanırsa mahalle yalnız kalır" denetimi bütünüyle eliyordu; oysa 3-5 karelik parçaları güvenle kapanabiliyordu. Yeni kural örnek yolculuklar çiziyor ve en çok geçilen parçayı alıyor. Bir özelliğin testi iki soru sormalı: doğru çalışıyor mu, ve oyuncunun kararı sonucu gerçekten değiştiriyor mu? İkincisi ancak ölçerek görülür.

## 425. Saklama, hesapla
Bir yolun kaç önlemi olduğunu kayda yazabilirdik. O zaman ağaç kesilince, set yıkılınca, geri al'a basılınca ya da eski kayıt açılınca o sayıyı da düzeltmek gerekirdi; biri unutulsa kart yalan söylerdi. Bunun yerine önlemi hiç saklamadık: her sorulduğunda şehirdeki ağaca, sete ve depoya bakılıp hesaplanıyor. Pahalı olmasın diye sonuç, şehir değişene kadar akılda tutuluyor. Kayda giren tek yeni bilgi setin hangi karelerde olduğu. Buzdolabındaki yumurtayı deftere yazmak yerine kapağı açıp saymak gibi: defter eskir, dolap eskimez.

## 426. Saat 19 neden 18,9999
Düğün 19'dan önce çıkmalıydı ama test 19'da da çıktığını gösterdi. Bilgisayar ondalıklı sayıların çoğunu tam saklayamaz: üçte biri 0,3333 diye yazmak gibi, bir yerde keser. Saat adımlardan hesaplanınca 19 yerine 18,9999999 çıkıyor, "19'dan küçük mü" sorusuna da evet diyor. Çözüm, tam sayı beklediğimiz yerde önce yuvarlamak, sonra karşılaştırmak. Sınır değerleri (tam 16, tam 19) testte ayrıca denemeye değer; hatalar en çok orada saklanır.

## 427. Işığın kenarı neden yumuşak olmalı
Kestanecinin mangalı gece yere turuncu ışık vuruyor. İlk denemede bu, düz renkli bir daireydi ve yere yapıştırılmış kâğıt gibi durdu. Gerçekte ışık kaynaktan uzaklaştıkça azalır, belli bir kenarı yoktur. Çözüm yeni bir lamba eklemek değildi: aynı dairenin ortasına parlak, kenarına siyah renk verdik, aradaki geçişi ekran kartı kendisi doldurdu. Işığı zemine ekleyerek çizdiğimiz için siyah kenar hiçbir şey eklemiyor, yani görünmüyor. Gerçek lamba her karede yeniden hesap ister; bu yöntem neredeyse bedava.

## 428. Kareyi tut, eğriyi göster
Şehrimiz karelerden oluşuyor; kaydetmek, silmek ve fiyat hesaplamak kareyle kolay. Ama çapraz bir kıyıya kare dizince testere dişi çıkıyor. Çözüm ikisini ayırmak: oyunun hafızasında yine kareler durur, ekrana çizerken bu karelerin ortasından yumuşak bir eğri geçiririz. Eğriyi bulmak da basit: her nokta, komşularının ortalamasına doğru çekilir, sivri köşeler böylece törpülenir. Veri ile görüntüyü ayırmak programcılıkta çok işe yarar: birini değiştirirken öteki bozulmaz.

## 429. Görünen yer ile seçilen yer
Kordon ekranda kıvrılarak gidiyor ama oyunun hafızasında hâlâ kareler var. Bu yüzden bir fener, ait olduğu karenin dışında, hatta suyun üstündeki karede görünebiliyor. Eski kural “parmağın altındaki kareyi seç” dediği için fenere dokununca su seçilirdi. Çözüm, dokunulan noktadan eğriye bakıp en yakın kordon karesini bulmak. Kural şu: bir şeyi olduğu yerden farklı çiziyorsan, dokunmayı da aynı farkla geri çevirmelisin.

## 430. Bir ölçüm yetmez
Kordona yürüyüş eklenince trafik bozuldu mu? Şehri bir kez çalıştırıp bakmak yanıltır: zar her seferinde biraz farklı gelir, biten yolculuk sayısı zaten kendi kendine oynar. Bu yüzden şehri her iki durumda 15'er kez, farklı zarlarla çalıştırıp ortalamalara baktık: 1300 ve 1272. Her ortalamanın yanında bir de oynama payı var, burada yaklaşık 8. Aradaki 28 fark bu paydan birkaç kat büyük olduğu için rastlantı olması zor. Fark 5 çıksaydı “bir şey değişti” diyemezdik.

## 431. Dönüşün de bir bedeli var
Bilgisayar yol ararken her adıma bir bedel yazar ve toplamı en ucuz olanı seçer. Yalnızca uzunluğa bedel yazarsak sahil yolu kıyının her girintisine uyup iki karede bir döner, çünkü dönmek ona bedavadır. Biz bir dönüşe dört kare yol kadar bedel yazdık. Kural aynı kaldı, “en ucuzu bul”, ama sonuç düz ve sakin bir yola dönüştü. Çoğu zaman yöntemi değiştirmek gerekmez; neyi pahalı saydığını değiştirmek yeter.

## 432. Kural bir yerde dursun
“Simit tezgâhı yalnızca İstanbul'da” kuralı iki yerde soruluyordu: düğmeyi gösterirken ve şehre koyarken. Yalnızca birini değiştirseydik ya düğme görünür ama tezgâh konmazdı ya da konabilen şeyin düğmesi olmazdı. Bu yüzden iki yer de artık aynı küçük soruyu çağırıyor: “bu süs bu haritaya konur mu?” Kural değişince tek satır değişiyor ve iki yer birbiriyle çelişemiyor. Aynı bilgiyi iki yere yazmak, yazılımda en sık hata çıkaran alışkanlıklardan biridir.

## 433. Aynı yeri iki farklı cetvelle ölçmek
İskelede yolcular havada duruyordu. Yolcu da iskele de “zemin nerede?” diye soruyordu ama farklı yerlere: yolcu gerçek arazi yüksekliğine, iskele ekranda yumuşatılmış yüzeye. Düz yerde iki cevap aynı olduğu için hata gizli kaldı, eğimli kıyıda ortaya çıktı. Çözüm, birine küçük bir düzeltme payı eklemek değil, ikisine aynı cetveli vermekti. Bir hata yalnızca bazı yerlerde görünüyorsa, önce “aynı şeyi iki ayrı yerden mi hesaplıyoruz?” diye bakmak iyi bir alışkanlıktır.

## 434. Boş yer kimin için boş?
Meydandaki süslerin hepsi küçüktü, bu yüzden yayalar, bando ve kalabalık “karenin ortası doludur, kenarı boştur” diye varsayıyordu. Çay bahçesi bütün kareyi kaplayınca bu varsayım sessizce bozuldu: hiçbir hata çıkmadı, ama insanlar masaların içinden geçecekti. Yeni bir şey eklerken yalnızca “yerine sığıyor mu?” diye değil, “bu yeri başka kim kullanıyor ve neyi varsayıyor?” diye de sormak gerekir. Yanıtı bulmanın yolu, o yeri okuyan bütün kodu aramaktır.

## 435. Kare mi, çizgi mi?
Oyunun kuralları kare kare düşünür: “bu su karesinin yanında kara var mı?” Ama göz kareyi görmez, kıyı çizgisini görür. İlk denemede tekne karenin kenarına paralel duruyordu; kordon eğri olunca müşteriler suyun içinde kaldı. Çözüm: kural kareyle çalışmaya devam ediyor, görüntü ise kıyıyı iki noktadan yoklayıp aradaki eğimi buluyor ve tekneyi ona göre döndürüyor. İki noktadan eğim bulmak, okuldaki doğru denkleminin ta kendisi. Kurallar basit kalsın, görüntü ince ayar yapsın: ikisini ayırmak ikisini de kolaylaştırır.

## 436. Önce ölç, sonra karar ver
Baraj için ilk akla gelen kural “gerçek bir vadiyi kapatsın” idi: doğru ve güzel. Ama kod yazmadan önce haritalarda sayınca, böyle yerlerin çoğu haritada yalnızca birkaç tane, Geniş ova’da ise neredeyse hiç olmadığı çıktı. O kuralla çocuk barajı kuracak yer bulamazdı. Üç yöntemi aynı haritalarda saydık ve yatağı oyan yöntem kıyıların kabaca yarısında çalıştı. Birkaç dakikalık ölçüm, günler süren yanlış bir geliştirmeyi önler: buna mühendislikte “fizibilite” (yapılabilirlik) denir.

## 437. Yeni kural yazmak yerine var olan kurala katıl
Baraj gölünün üstüne ev, yol, süs, ray ve ağaç konmamalıydı. Her araca ayrı ayrı “burada göl var mı?” diye sordurmak yerine göl karelerini barajın kendi alanı saydık. Oyunda her araç zaten “bu karede bina var mı?” diye soruyor; böylece hepsi kendiliğinden doğru davrandı, göle dokununca da barajın kartı açıldı. Yeni bir şeyi eski bir kavramın içine oturtabilirsen hem daha az kod yazarsın hem de unutulan yer kalmaz.

## 438. Sayıyı göstermek yerine sonucunu göster
Barajın doluluğu oyunda zaten hesaplanıyordu, ama yalnızca su kartında bir yüzde olarak duruyordu. Şimdi aynı sayı gölün yüzünü alçaltıyor, savağı ve dereyi inceltiyor. Kural da denge de değişmedi; yalnızca var olan bilgi görünür oldu. Küçük bir çocuk “%30” yazısını okumaz, ama kuruyan gölü görünce su tasarrufunun ne işe yaradığını anlar.

## 439. Dengeyi önce kâğıtta dene
Suyu zorlaştırmak için oyuna hemen yeni kural yazmadık. Önce kuralı küçük bir hesapta 100 harita ve 10 yıl boyunca koşturduk: kaç barajla kaç yıl susuz geçiyor? Sayılar uygun çıkınca oyuna yazdık ve oyunun içinde yeniden ölçtük. İki sonuç birbirini tuttu (iki barajla krizli yıl %65 ve %61). Böyle bir ön hesap, ayarı oyunu bozmadan değiştirmeyi sağlar; oyunun içinde ikinci kez ölçmek de hesabın unuttuğu bir şey olup olmadığını gösterir.

## 440. Hata mesajı, hatadan sağlam olmalı
WebGL kapalıysa oyunun kodu daha açılırken duruyor. Uyarıyı da o kodun içine yazsaydık, uyarı da onunla birlikte dururdu. Bu yüzden denetim sayfanın kendisinde, birkaç satırlık eski usul kodla duruyor ve oyundan önce çalışıyor. Bir de doğru nedeni söylemek önemli: eskiden aynı durumda 25 saniye sonra “internet yavaş” deniyordu; kullanıcı boş yere modemini yeniden başlatırdı.

## 441. Haberin hep geleceğine güvenme
Oyun parmakları “dokundu” ve “kalktı” haberleriyle sayıyordu. Bir “kalktı” haberi kaybolunca sayı sonsuza kadar yanlış kaldı. Sağlam program yalnızca haberleri toplamaz, arada bir gerçeğe bakıp kendini düzeltir: her yeni dokunuşta “ekranda başka parmak var mı?” diye sorar. Böylece haberin neden kaybolduğunu bilmesek bile hata bir sonraki dokunuşta kendiliğinden biter.

## 442. Ortalama yer, hiç kimsenin yeri olabilir
Oylamada kazananın yeri, oy veren evlerin ortası alınarak bulunuyordu. Küçük şehirde bu işe yarar. Büyük haritada ise iki ayrı semt oy verdiyse orta nokta aralarındaki göle düşebilir: iki semtin de istemediği bir yer. Ortalama, veriler bir aradayken iyi bir özettir; veriler iki kümeye ayrılınca önce kümeyi seçmek gerekir. “Hangi mahalle?” sorusu tam olarak bunu düzeltiyor.

## 443. Söz verdirmeden önce tutulabilir mi diye bak
Oylama artık bir yapıyı seçenek yapmadan önce “bu mahallede bunun kurulacağı boş bir yer var mı?” diye soruyor. Yoksa çocuk kazananı kurmak ister ama hiçbir yer kabul etmez; hata kuralda olduğu hâlde suçu kendinde arar. Oyun tasarımında da programda da iyi bir kural şudur: bir iş istemeden önce onun yapılabilir olduğunu denetle.

## 444. Puan ver, sonra topla
“Ev nereye?” sorusunun tek doğru cevabı yok. Oyun her boş kareye küçük puanlar veriyor: iş yakınsa artı, okul yakınsa artı, fabrika yakınsa eksi, ağaç kesilecekse düşük. Ama en yüksek puanlı tek kareyi seçmek yanlış olurdu, çünkü oraya bir tek ev sığar. Bu yüzden yan yana karelerin puanları toplanıyor ve en iyi *yer* bulunuyor. Karar verirken de böyledir: önce ölçütleri yaz, sonra tek bir parlak özelliğe değil toplama bak.

## 445. Ortalamaya göre değil, kötü yıla göre plan yap
Ortalama bir yılda yeten baraj, kurak yılda yetmeyebilir. Bu yüzden su kartı “kaç baraj gerekir” sorusunu ortalama yıla değil kurak yıla sorar, üstüne büyüme payı ekler. Mühendisler buna güvenlik payı der: köprü de her günkü yüke göre değil, en kalabalık güne göre yapılır. Payın bir bedeli vardır (daha çok para), ama yokluğunun bedeli daha büyüktür.

## 446. Kendini besleyen döngüye dikkat
Baraj boşaldıkça daha az su verir. Boşalma hızını “o an gelen suya göre” hesaplasaydım, azalan su hızı artırır, artan hız suyu daha da azaltırdı: kartopu gibi. Bu yüzden hız, barajın dolu hâline göre bulunuyor. Böyle kendini büyüten döngüler hayatta da var (borcun faizi, trafikte artan kuyruk). Bir şey hızla kötüleşiyorsa önce “sonuç, nedeni besliyor mu?” diye sormak işe yarar.

## 447. Süreyi değil işi ölç
“200 milisaniyede bitsin” diyen test bende geçti, GitHub'ın yavaş makinesinde kaldı: aynı kod, farklı bilgisayar. Test artık süreyi değil, kaç yere bakıldığını sayıyor; bu sayı her makinede aynı. Ama başarısız test yine de işe yaradı: yavaşlık gerçekti ve sınırı gevşetmek yerine nedeni düzeltildi.

## 448. Yükü artırmadan önce israfı bul
Çiçekleri ayrıntılı yapmak yükü ne kadar artırır diye ölçünce başka bir şey çıktı: oyun, ekranda görünmeyen çiçekleri de çiziyormuş. Yakından bakarken telefonda haritanın yalnızca %2'si görünür. Önce bu israfı kesersek yeni ayrıntıya yer açılır. Ölçmenin güzel yanı bu: sorduğun sorunun yanında, sormadığın bir sorunun cevabını da verebilir.

## 449. Yenisini yazmadan önce eldekine bak
Ekran dışını eleme işini yapan parça oyunda zaten vardı: binalar ve ağaçlar kullanıyordu, süsler ona bağlanmamıştı. Yeni bir sistem yazmak yerine süsleri ona bağlamak birkaç satır sürdü ve denenmiş bir parçayı kullandı. Bir işe başlarken “bunu bizde yapan var mı?” diye bakmak hem zamanı hem hatayı azaltır.

## 450. Eşikte titremeyi önlemek
Kamera 30'un altına inince ayrıntılı, üstüne çıkınca sade çiçek çizilseydi, tam sınırda duran oyuncuda modeller sürekli değişirdi. Bu yüzden iki ayrı eşik var: yaklaşırken 30, uzaklaşırken 32. Evdeki termostat da böyle çalışır: 21'de açılıp 22'de kapanır, yoksa kombi durmadan açılıp kapanırdı. Buna histerezis denir.

## 451. Belirti ile neden ayrı yerdedir
Görüntüde “denize taşan” bir şey vardı, ama kum denize uzamıyordu: kendi karesinin içinde kalıyor, karenin alçak köşesi suyun altına iniyordu. Belirtiye bakıp plajı küçültseydik kum kıyıya yetişmezdi. Nedeni bulunca çözüm basitleşti: su çizgisinin altını çizme. Önce “bu neden böyle görünüyor?”, sonra “nasıl düzeltirim?” diye sormak bu yüzden işe yarar.

## 452. Zemini kaldırınca üstündekiler ne olur?
Kıyı taşını düz bir rıhtıma çevirmek yalnızca taşı yükseltmek değildi: üstündeki fener, bank ve yürüyen insanlar eski yükseklikte kalsaydı taşa gömülürdü. Bir şeyi değiştirmeden önce “buna kim yaslanıyor?” diye sormak gerekir. Yazılımda buna bağımlılık denir; hepsi aynı yükseklik bilgisini kullanınca bir daha değiştirmek de kolaylaşır.

## 453. Eş yükselti eğrisi
Dağ haritalarındaki kıvrımlı çizgiler aynı yükseklikteki noktaları birleştirir; çizgiler sıklaştıkça yamaç dikleşir. Teras duvarları da bu eğriler boyunca örülür, çünkü duvarın üstü ancak öyle düz kalır. Taslakta önce kare kare denedik, kutu yığını gibi durdu; yükseklik çizgilerini izleyince gerçek bir yamaç bahçesine benzedi.

## 454. Komşusuna bakan parça
Oyuncu çitin her karesini ayrı koyar, ama ekranda tek uzun çit görünür. Her kare dört yanına bakar: “Yanımda da çit var mı?” Varsa oraya yarım tahta uzatır, komşusu da öbür yarısını çizer. Büyük bir planı bilen kimse yoktur; basit bir kuralı herkes uygulayınca köşeler ve kapılar kendiliğinden doğru çıkar.

## 455. Kaydet, aç, aynı mı?
Oyun ağaçları tek tek değil, “bu karede ağaç var” diye kaydeder; dosya böylece küçük kalır. Ormanda bank için yer açınca bu kısaltma yetmedi: oyun yeniden açılınca kesilen ağaçlar geri gelir, bankın içinden çıkardı. Bu yüzden her yeni özellikte bir deneme yapılır: kaydet, aç, ikisi aynı mı? Buna gidiş dönüş testi denir.

## 456. Haritadaki çizgiler
Dağ haritalarında kıvrılan çizgiler vardır: aynı çizgi üzerindeki her yer aynı yüksekliktedir. Bunlara eş yükselti eğrisi denir. Çizgiler sıksa yamaç dik, seyrekse yumuşaktır. Teras duvarları da bu çizgileri izler; o yüzden dik yerde basamaklar daralır, yumuşak yerde genişler. Gerçek çiftçiler de yamaçta toprağı ve suyu tutmak için böyle teras yapar.

## 457. Ölçümdeki oynama payı
"435 ± 10" şu demek: aynı denemeyi yeniden yaparsan sonuç aşağı yukarı 425 ile 445 arasında çıkar. Trafikte zar olduğu için her koşu biraz farklıdır. İki sonuç birbirine bu pay kadar yakınsa "bu daha iyi" denmez, fark rastlantı olabilir. Bu yüzden bir kez değil birkaç kez ölçülür ve pay da söylenir.

## 458. Dalga dalga arama
Oyun "hangi evler buraya yürüyebilir?" sorusunu suya atılan taş gibi çözer. Tabelanın yanındaki kaldırımdan başlar, her turda bir kare öteye yayılır, 20. karede durur. Dalganın değdiği evler sayılır. Böylece her ev için ayrı ayrı yol aramak gerekmez. Buna genişlik öncelikli arama denir; harita uygulamaları da benzer yöntemler kullanır.

## 459. Geldiğin yoldan dönmek
Toplanan aileler eve dönerken oyun yeni bir yol aramaz. Gelirken geçtikleri köşelerin listesini ters çevirir, sondan başa okur. Bu hem işlemciyi yormaz hem de kişi yolun ortasındayken bile çalışır: yalnızca yönü değişir, yeri değişmez. Test bunu şöyle denetler: hiç kimse bir anda bir adımdan uzağa gidemez.

## 460. Sertifika zinciri nedir?
Tarayıcı bir siteye bağlanırken "sen gerçekten o musun?" diye sorar. Site kimliğini gösterir; o kimliği imzalayan kurumu, onu da imzalayan daha büyük kurumu göstermesi gerekir. Buna sertifika zinciri denir. Aradaki halka eksikse bazı tarayıcılar onu kendileri tamamlar, birçok program ise durur. Denetimi kapatmak bağlantıyı açar ama karşıdakinin gerçek olup olmadığını artık bilemezsin. Bu yüzden kapatmak çözüm değildir.

## 461. Gerçek dağ oyuna nasıl girer?
Dünya'nın yüksekliği uydu ve uçaklardan ölçüldü. Bu ölçümler resim gibi saklanır: her noktanın rengi aslında bir yükseklik sayısıdır. Oyun şehrin üstüne 129'a 129 noktalık bir ağ serer ve her noktada bu sayıyı okur. Sonra yükseklik biraz abartılır, çünkü 36 kilometre 128 kareye sığarken dağlar olduğu gibi küçültülse neredeyse düz kalırdı. Kabartma haritalarda da aynı yöntem kullanılır.

## 462. Yayınlanan harita neden değişmez?
Oyun kaydı bütün dağları tek tek yazmaz; "İzmir haritası" der ve üstüne senin yaptıklarını ekler. Dosya küçük kalır. Ama haritanın verisi sonradan değişirse eski kayıttaki yollar bir gün denizin içinde uyanabilir. Bu yüzden bir test verinin parmak izini saklar: tek bir sayı bile değişse test durur ve bizi uyarır.

## 463. Asansör eskiden nasıl buharla çalışırdı?
Su kaynayınca buhar olur ve çok daha fazla yer kaplamak ister. Kapalı bir silindirde bu buhar pistonu iter; piston da bir çarkı döndürür. İzmir'deki Tarihî Asansör 1907'de böyle çalışıyordu, 1985'te elektrikli motora geçti. Çaydanlığın kapağını oynatan güçle aynı güçtür. Buharın yanına yaklaşılmaz, çünkü çok sıcaktır.

## 464. Ses yüksekliği nasıl ölçülür?
İki kayıt aynı en yüksek noktaya ulaşsa bile biri kulağa daha gür gelebilir. Bu yüzden yayıncılar LUFS denen bir ölçü kullanır: sesin tamamına bakar ve kulağın duyduğu gürlüğü hesaplar. Yeni 368 kayıt da eskiler de -16,4 LUFS çıktı; oyunda sesler birbirine geçerken biri bağırıp öteki fısıldamaz.

## 465. Bilgisayar nehrin yolunu nasıl bulur?
Su hep en kolay yoldan, alçağa doğru akar. Bilgisayara da aynı kuralı verdik: yüksek yerden geçmek pahalı, alçaktan geçmek ucuz. Sonra "başlangıçtan bitişe en ucuz yolu bul" dedik. Bu yönteme Dijkstra denir; telefondaki yol tarifi de benzer bir yöntem kullanır. Ankara Çayı'nın haritadaki yatağını böyle bulduk.

## 466. Küçük model gerçeğine nasıl benzer?
Her taşı çizmek gerekmez. Göz önce birkaç ipucuna bakar: genel oran, tekrar eden parçanın sayısı ve renk. Anıtkabir'i tanıtan şey önündeki 8 sütun ve uzun meydanı, Kale'yi tanıtan şey sık dizilmiş burçları, Meclis'i tanıtan şey pembe taşı ve geniş saçağıdır. Biz de üçgenlerimizi bu ipuçlarına harcadık: bir modelin en çok 5000 üçgeni var.

## 467. Fırsat maliyeti nedir?
Bir şeyi seçince vazgeçtiğin en iyi öteki seçeneğe fırsat maliyeti denir. Boş arsaya tarla kurarsan ekmeğin olur, ama oraya kurabileceğin parktan ya da fabrikadan vazgeçersin. Tarlanın gerçek bedeli yalnızca parası değil, kaçırdığın öteki iştir. Ekonomide iyi karar, “kaç para?” kadar “yerine ne yapabilirdim?” diye de sorar.

## 468. Yenileme payı neden gerekir?
Bir yol yapıldığı gün yepyenidir, ama her yıl biraz eskir. Yirmi yıl sonra onarım parası bir anda gerekirse belediye zorda kalır. Bunun için her ay küçük bir pay ayrılır; muhasebede buna amortisman denir. Kasada para görünse bile o paranın bir kısmı aslında eskiyen yolların parasıdır.

## 469. Kayan pencere nedir?
“Son 24 ay” her ay bir adım ileri kayar: yeni ay girer, en eski ay çıkar. Buna kayan pencere denir. Böylece bir kötü ay bütün emeği silmez, zamanı gelince pencereden çıkar gider. Hava durumundaki “son 30 günün ortalaması” da böyle hesaplanır.

## 470. Fırsat maliyeti nedir?
Bir şeyi seçince vazgeçtiğin en iyi öteki şeye fırsat maliyeti denir. Kendi ekmeğini üretmek para olarak ucuz olabilir, ama tarlanın durduğu yere fabrika ya da ev kurulamaz. Bu yüzden ülkeler her şeyi kendileri üretmez: iyi yaptıklarını satar, ötekini alırlar. “Kaça mal oldu?” sorusunun yanına “yerine ne yapabilirdim?” sorusu da konur.

## 471. Bileşik faiz nedir?
10.000 liran ayda %0,3 kazanırsa ilk ay 30 lira gelir. İkinci ay faiz artık 10.030 liraya hesaplanır, yani faiz de faiz kazanır. Buna bileşik faiz denir. Borçta da aynı kural sana karşı çalışır: vade uzadıkça taksit küçülür, ama borç daha uzun süre durduğu için toplam faiz büyür.

## 472. Şartlı destek neden tuzak olabilir?
“Yarısını biz ödeyelim” denince her şey ucuz görünür. Ama öteki yarısını ve sonraki yıllar boyunca bakımını sen ödersin. Zaten gerekli olan bir yapı için destek büyük fırsattır; gerekmeyen bir yapıyı yalnızca indirimli diye yapmak ise pahalıya gelir. Mağazadaki indirimde de aynı soru geçerlidir: “İndirim olmasa da alır mıydım?”

## 473. “Olmasa da olacak mıydı?” sorusu
Teşvikten sonra 12 dükkân açıldıysa “12 dükkân kazandık” demek kolaydır. Ama 8'i zaten açılacaktıysa teşvik yalnızca 4 dükkân getirmiştir ve bütün para o 4'ü için harcanmıştır. Bir şeyin işe yarayıp yaramadığını anlamak için olanla değil, o şey yapılmasaydı olacak olanla karşılaştırırız. İlaç denemelerinde bir gruba boş hap verilmesinin nedeni de budur. Oyunda bunu tahmin edebiliyoruz, çünkü aynı şehri bir de teşviksiz oynatıp sayıyı denetledik; gerçek hayatta geri sarma düğmesi yoktur.

## 474. Bir kerelik para, her aylık gider
Hediye gelen parayla alınan şeyin bakımı da varsa, hediye biter ama bakım kalır. Oyunda 6.700'lük hibe bir kez gelir, büyük şehirdeki bir lunapark ise her ay yaklaşık 440 götürür: on beş ayda hibe kadar para gider. Bu yüzden bir şeyin fiyatına bakarken iki sayı sorulur: “Kaça alıyorum?” ve “Her ay bana kaça mal olacak?” Evcil hayvan, araba ya da telefon hattı alırken de aynı iki soru geçerlidir.

## 475. Kurala uyan ama oyunu bozan yol
Bir oyunu sınamanın iyi yolu, onu “doğru” oynamak değil, kuralların izin verdiği en tuhaf yolu denemektir. Deneme oyuncumuz okulsuz, susuz bir şehirle en zengin belediye oldu; çünkü kurallar bunu cezalandırmıyordu. Tasarımcılar buna baskın strateji der: bir yol ötekilerin hepsinden iyiyse seçim yapmanın anlamı kalmaz. Aynı bakış sınav, yarışma ya da ev kuralları için de işe yarar: “Biri bunu yalnızca kazanmak için oynasa ne yapardı?”

## 476. Sabit ek mi, yüzde mi?
Yüksek vergi eskiden her şehirden 12 kişi eksiltiyordu: 100 kişilik kasabada büyük, 3.000 kişilik şehirde hiç. Aynı kuralı yüzdeye çevirince etki şehirle birlikte büyüdü. Günlük hayatta da böyledir: 10 liralık indirim simitte çok, buzdolabında hiçtir. Bir kural yazarken önce şunu sor: “Büyüdüğünde de aynı etkiyi yapsın mı, yoksa onunla birlikte büyüsün mü?” Bir de döngüye dikkat: insan azalınca dükkân, dükkân azalınca insan azalır; %5'lik bir fark sonunda %25'e çıkabilir. Bu yüzden döngülü sistemlerde yüzdeler küçük tutulur ve denenerek ayarlanır.

## 477. Beğenmediğini bulmak için önce ayır
“Sesler güzel ama bir şey rahatsız ediyor” cümlesiyle düzeltme yapılamaz, çünkü kulak hepsini aynı anda duyar. Sesleri tek tek dinleyince suçlu ortaya çıkar. Aşçı da tuhaf bir tadı ararken malzemeleri ayrı ayrı tadar. Telefon sesini ilk kez tahminle düzeltmiştik ve yanıldık; bu kez önce ayırıp sonra değiştireceğiz. Karışık bir sorunda en hızlı yol çoğu zaman tahmin etmek değil, parçaları ayırıp tek tek denemektir.

## 478. Yumurtaları iki sepete koymak
Güneş paneli kışın, rüzgâr gülü yazın zayıf. Tek başına ikisi de yılın bir bölümünde yetmez; birlikte neredeyse hiç dalgalanmazlar. Çünkü zayıf zamanları aynı ana denk gelmiyor. Buna çeşitlendirme denir. Dondurmacının kışın salep satması da, birikimi tek yere koymamak da aynı fikirdir. İşe yaraması için önemli olan sayının çokluğu değil, parçaların farklı zamanlarda zorlanmasıdır: iki ayrı güneş paneli çeşit sayılmaz.

## 479. Bilgi, ancak bir kararı değiştiriyorsa değerlidir
Fırtınayı üç dakika önce bilmek güzel; ama o sürede yapabileceğin farklı bir şey yoksa bilginin parası da yoktur. Uzmanlar buna bilginin değeri der: bilerek verdiğin kararın sonucu ile bilmeden verdiğinin sonucu arasındaki fark. Bir uyarıyı değerli yapmak için onu daha erken vermek yetmez, erken davranana yapacak bir iş de vermek gerekir.

## 480. Hızı sınırlamak, sonucu sınırlamak değildir
Aileler sırayla taşınınca ilk ay dörtte bir kalabalık oluyor, ama üçüncü yılda şehir aynı büyüklüğe geliyor. Çünkü sınır musluğun genişliğini değiştiriyor, kovanın boyunu değil. Şehrin son büyüklüğünü iş, su ve hizmet belirler. Bir sistemde "ne kadar hızlı" ile "en çok ne kadar" ayrı sorulardır; birini değiştirirken ötekini bozup bozmadığını ölçmek gerekir.

## 481. Bilginin değeri, onunla yapabildiğin iş kadardır
Fırtınayı bir gün önceden bilmek, tek dokunuşluk bir önlem için bir işe yaramıyordu: son dakikada da basılabiliyordu. Önlem zaman isteyince aynı bilgi değer kazandı. Bir oyunda "erken uyarı" satmak istiyorsan önce hazırlığı uzun süren bir iş koymalısın.

## 482. Hata mesajı tahmin değil, neden söylemeli
"İtfaiye yok" cümlesi, araç yola çıkamayınca da söyleniyordu; oyuncu da çözümü yanlış yerde, yeni itfaiye kurmakta arardı. Bir işlem birkaç ayrı nedenle başarısız olabiliyorsa her nedenin kendi mesajı olmalı.

## 483. Menzil nereden ölçülür?

Bir çember çizdiğinde iki soru vardır: çemberin merkezi kim, uzaklık nereye kadar ölçülüyor? Oyun halkayı evin çevresine çiziyordu ama deponun ortasına kadar ölçüyordu; kenarı halkanın içinde duran depo bu yüzden "uzak" sayılıyordu. Ayrıca oyuncu halkayı deponun menzili sanıyordu. Ders: ekranda gösterilen sınır ile hesapta kullanılan sınır aynı olmalı ve ne olduğu yazmalı.

## 484. Kesintisiz dönen ses nasıl yapılır?

Tren takırtısı 8 saniyelik bir kayıt ama tren geçtikçe hiç bitmiyor gibi duyulmalı. Kaydın sonu başına bağlanırsa eklemede "tık" duyulur. Çözüm: devamındaki 1,5 saniye kısılırken baştaki 1,5 saniye açılır ve üst üste biner; ekleme yeri kaybolur. Bir tuzak daha var: mp3 dosyasının başında görünmeyen kısa bir boşluk bulunur. Bu yüzden dosyanın iki ucuna pay bırakıldı ve oyun ortadaki bölümü döndürüyor.

## 485. Dolan halka neden bedava?

Ekrandaki bütün simgeler tek seferde çizilir. Halka için yeni nesne eklemek yerine her simgeye bir sayı verildi: onarımın yüzde kaçı bitti. Ekran kartı simgenin her noktasında "bu nokta kenarda mı, dolan bölümde mi?" diye bakıp rengini seçiyor. Pahalı olan çok sayıda ayrı çizim yaptırmaktır; zaten çizilen bir şeyin rengini değiştirmek neredeyse bedavadır.

## 486. Ortalama neden son günden adil?

Yalnızca son güne bakan karne, dokuz yıl ihmal edip son ay park yığanı ödüllendirir. Yılların ortalamasında her yıl eşit sayılır, geç gelen çaba eskiyi silmez. Okul notu da böyledir: tek sınav değil, dönem boyunca yapılanlar sayılır. Neyi ölçtüğün, insanların nasıl oynayacağını belirler.

## 487. Dışarıdan gelen dosyaya neden güvenilmez?

Arkadaşının yolladığı dosya bozulmuş ya da kurcalanmış olabilir. Oyun onu açmadan önce her alanı denetler: harita gerçekten var mı, süre 2, 4 ya da 10 mu, sayılar sayı mı? Şehir adı ekrana kod olarak değil düz yazı olarak basılır. Kural şudur: başkasından gelen her bilgi, denetlenene kadar yalnızca bir iddiadır.

## 488. Ölçümün gerçekten ölçtüğünü nasıl anlarsın?

İç içe şehir denemesi ilk seferde düzenli şehirle rakamı rakamına aynı çıktı. Bu iyi haber gibi durur ama kuşkuludur: farklı iki şehir aynı sonucu vermez. Değiştirdiğimiz ayarın hiç çalışmadığı ortaya çıktı. Beklediğin farkı göremiyorsan önce ölçü aletini denetle, sonra sonuca inan.

## 489. Aynı yükseklikteki iki yüzey neden titrer?

Ekran kartı her noktada kameraya en yakın yüzeyi çizer. İki yüzey tam aynı yükseklikteyse hangisinin yakın olduğu küçücük yuvarlama farklarına kalır: bir çizgide biri, ötekinde diğeri görünür. Çözüm birini kıl payı alçaltmaktır. Aynı hata onlarca binada olduğu için gözle aramak yerine hepsini tarayan bir test yazıldı; o test bundan sonra eklenenleri de denetler.

## 490. Işıklandırılmayan renk gece neden parlar?

Oyundaki çoğu yüzey güneşin rengine göre boyanır: gece hepsi birlikte kararır. Bölge boyası gibi işaretler ise her zaman okunsun diye ışıktan etkilenmeyen bir malzemeyle çizilir. Rengi hiç değişmez, ama çevresi karardığı için lamba gibi görünür. Parlaklık tek başına değil, yanındakiyle karşılaştırılınca algılanır.

## 491. Akan su nasıl çizilir?

Çeşmedeki su aslında hiç yer değiştirmez; yaylar sabit çubuklardır. Ekran kartı onların üstüne açık ve koyu şeritler boyar ve şeritleri her karede biraz aşağı kaydırır. Göz hareketli deseni görünce suyun aktığını sanır. Berber dükkânının dönen direği de aynı yanılsamayla yukarı çıkıyor gibi görünür. Binlerce damlayı tek tek hareket ettirmekten çok daha ucuzdur.

## 492. Yüz lambayı gerçek ışık yapmadan yakmak

Gerçek bir ışık kaynağı eklenince ekran kartı her noktada o lambayı ayrıca hesaplar; yüz lamba yüz hesap demektir. Işık haritası bunu tersine çevirir: lambaların yeri bir kez küçük bir resme parlak lekeler olarak çizilir. Sonra her nokta yalnızca kendi yerine karşılık gelen lekeye bakar. Bir lamba da olsa bin lamba da olsa bakış tektir. Resim yalnızca lamba eklenince ya da silinince yenilenir.

## 493. Çimen lambanın altında neden neon oldu

Işık, yüzeyin kendi rengiyle çarpılır. Doygun yeşil güçlü ışıkla çarpılınca çiğ görünür. Rengi yarı yarıya griye yaklaştırınca ışık doğal durur; gözümüz de loş ışıkta renkleri daha soluk görür.

## 494. İki sürümün hızı nasıl adil karşılaştırılır

Aynı sürümü iki kez ölçünce bile farklı sayı çıkar; buna ölçüm oynaması denir. Bu yüzden sıra eski, yeni, yeni, eski olur: bilgisayar zamanla yavaşlasa bile iki taraf da eşit etkilenir. İki sürümün farkı, aynı sürümün kendi oynamasından küçükse "fark ölçemedim" denir, "hızlandı" ya da "yavaşladı" denmez.

## 495. Harfler de küçük karelerden yapılır

Tabeladaki İTFAİYE yazısı resim değil, model parçasıdır. Her harf 3'e 5 kareden oluşur; yan yana kareler tek şerit olarak birleştirilir. Böylece harf başına yalnızca birkaç levha gerekir ve ayrı bir resim yüklenmez. Eski bilgisayar oyunlarındaki yazılar da böyle çizilirdi.

## 496. Garajdaki araç nereye gittiğini nereden biliyor

Garaj ayrı bir sayaç tutmaz. Her karede şehre bakıp "bu istasyondan kaç araç dışarıda?" diye sayar: yolda olanlar, olay yerinde çalışanlar, dönenler. Ayrı sayaç tutulsaydı bir yerde eksik ya da fazla sayılınca hata sonsuza dek kalırdı. Zaten bilinen bir şeyi ikinci kez saklamak yerine hesaplamak, yazılımda çok hatayı baştan önler.

## 497. Kafes anten neden üçgenlerle örülür

Çatıdaki anten kulesinin ayakları arasında çapraz çubuklar vardır. Dört çubuktan yapılan kare itilince yamulur, üç çubuktan yapılan üçgen ise yamulmaz. Köprüler, vinçler ve elektrik direkleri de bu yüzden üçgenlerle örülür: az demirle sağlam dururlar.

## 498. Bir kez yaz, listeye bir satır ekle

İtfaiyenin araç sistemi polise de lazım oldu. Kodu kopyalamak yerine "hangi bina, hangi araç, nerede durur" bilgisi bir listeye taşındı. Yeni bir bina için artık listeye bir satır eklemek yetiyor. Kopyalansaydı bir hatayı iki yerde birden düzeltmek gerekirdi ve biri mutlaka unutulurdu.

## 499. Üçgen alınlık nereden geliyor

Belediyenin girişindeki sütunların üstünde duran üçgene alınlık denir. Yaklaşık 2.500 yıl önce Ege kıyılarındaki tapınaklarda kullanılıyordu; Bergama, Efes ve Priene'de kalıntıları var. Sonradan mahkeme, müze ve belediye gibi yapılar da aynı biçimi aldı, çünkü insanlar onu görünce "burası önemli bir yer" diye düşünür.

## 500. Akrep neden rakamın tam üstünde durmaz

Saat buçukta akrep iki rakamın ortasındadır, çünkü o da hiç durmadan yürür. Yelkovan bir turu bir saatte, akrep on iki saatte atar; yelkovan akrepten on iki kat hızlıdır. Belediyenin kulesinde bu, bir oyun saati 15 saniye sürdüğü için gözle görülür: yelkovan 15 saniyede bir tur atar, akrep bir rakam ilerler.

## 501. Bilgi tek yerde dursun, herkes oradan okusun

Kesintinin nerede olduğu oyunda tek bir listede yazar. Evler, stadyum ışıkları ve mahya o listeye bakıyordu; lambalar bakmıyordu, bu yüzden yanık kalıyorlardı. Lambalara ayrı bir liste yapmak yerine aynı listeyi okutmak yetti. İki ayrı liste olsaydı biri güncellenir, öteki unutulurdu.

## 502. Aynı para, erken gelirse daha değerlidir

Deneme şehrine 24. ayda verilen 3.000 altın, iki yıl sonra nüfusu üçte birden fazla artırdı. Para tek başına çoğalmadı: okula ve su kulesine dönüştü, onlar yeni aileler getirdi, aileler vergi verdi. Ekonomide buna paranın zaman değeri denir. Kredi faizinin nedeni de budur: bugünkü para, yarınki aynı paradan daha çok iş görür.

## 503. İyi bir seçimin tek bir doğru cevabı olmaz

Oyuna iki seçenek koymak yetmez. Biri her durumda daha iyiyse ortada karar yoktur, yalnızca bulunacak bir cevap vardır; tasarımcılar buna baskın strateji der. Bunu anlamanın yolu denemek değil saymaktır: yüzlerce yerde iki seçeneği yan yana hesaplayıp hangisinin kaç kez kazandığına bakarız. İlk kuralda sayı sıfırdı. Bedeli yere, döneme ve şehrin doluluğuna bağlayınca cevap da değişmeye başladı.

## 504. Geri dönüşü olmayan düğme iki adım ister

Yol yapmak tek dokunuştur, çünkü yanlışsa Geri Al vardır. Arsa satışının geri alması yok. Böyle işlerde arayüz bilerek bir adım ekler: önce İncele, sonra Sat. Her düğmeye “emin misin?” sormak işe yaramaz; insan bir süre sonra okumadan onaylar. Ek adım yalnızca geri dönülemeyen işte durursa dikkat çeker.

## 505. Bir çit, dokuz binayı tek yapıya çevirir

Arsadaki site aslında oyunda zaten bulunan dokuz ayrı apartman. Aynı biçimi ve rengi alıp ortak bir duvar ve kapıyla çevrilince göz onları tek site olarak görür; psikolojide buna ortak bölge ve benzerlik ilkesi denir. Yeni bina modeli çizmek yerine bu ilkeyi kullanmak, bir arsayı en çok 2.000 üçgenle çözdü.

## 506. Gider ile net etki aynı şey değildir

Satılan sitenin aylık altyapı gideri 554, ama geri alınca kasa ayda yalnızca 232 kazanıyor: giden 270 kişinin 321 vergisi de kayboluyor. Bir şeyi kapatmanın kazancını hesaplarken yalnızca giderine değil, onunla birlikte giden gelire de bakılır. Muhasebede buna artımlı (farksal) analiz denir.

## 507. Üçgen sayısı artınca kare süresi neden artmadı?

Taslakta pazar 1.272 üçgenden 4.412'ye çıktı ama kare süresi ölçülebilir biçimde değişmedi. Çünkü ekranda o anda yaklaşık 500 bin üçgen var; 3 bin eklemek binde altı demek. Kare süresini tek bir modelin ağırlığı değil, o modelden ekranda kaç tane olduğu belirler. Bu yüzden şehirde bir iki tane bulunan yapıya ayrıntı eklemek ucuz, her sokakta duran ağaca eklemek pahalıdır.

## 508. Uzaktaki şey neden daha sade çizilir?

Bahçenin iki modeli var: yakında 4.044, uzakta 616 üçgen. Uzaktan bakınca bir elma ekranda bir noktadan küçük kalır; onu ayrıntılı çizmek hem boşa emektir hem de titremeye yol açar. Oyunlar bu yüzden aynı nesnenin birkaç ayrıntı düzeyini saklar (LOD, ayrıntı düzeyi). İşin püf noktası iki modelin boyunun, renginin ve yerinin aynı olmasıdır; o zaman geçiş göze batmaz.

## 509. Tanıdık ayrıntı, çok ayrıntıdan iyidir

Bir yapının ne olduğunu üçgen sayısı değil, tanıdık birkaç işaret anlatır: okulda saat, bayrak ve basket potası; hastanede H levhası, acil kapısı ve ambulans. Tasarımda buna siluet ve ipucu denir. Önce "bunu görmeden de okul derdim" dedirten üç dört parçayı seçmek, sonra kalan bütçeyi pencereye ve bahçeye harcamak iyi bir sıradır.

## 510. Aynı işi yapan ikinci şey için yeni kod yazma

Hastanenin ambulansı, itfaiye ve polis araçları için yazılan garaj koduna tek satırlık yeni bir kayıtla eklendi: hangi bina, hangi araç, nerede durur. Kod işi, liste ise neye uygulanacağını bilir. Buna veriyle yönetilen tasarım denir; yeni bir araç eklemek kolaylaşır ve bir hata düzeltilince hepsinde düzelir.

## 511. Ortalama başka, bir tane daha başka

Örnek şehirdeki ilk müze ayda 120 kazandırıyor, ikincisi 14 kaybettiriyor. Çünkü turist sayısı iki katına çıkmıyor ama bakım iki katına çıkıyor. Ekonomide bir tane daha eklemenin etkisine marjinal getiri denir. Yeni bir şey kurarken sorulacak soru "bunlar ortalama ne kazandırıyor" değil, "bir tane daha kurarsam ne değişir" olmalı.

## 512. "Olsaydı" sorusunu şehri bozmadan sormak

Kart, "bir müze daha olsaydı bütçe ne olurdu" sorusunu gerçek şehre müze koymadan soruyor: şehrin üstüne yalnızca bina listesi değişik ince bir kopya seriliyor, bütçe ona bakıp hesaplıyor, sonra kopya atılıyor. Böylece kart ile bütçe aynı formülü kullanır ve birbirini yalanlayamaz. Aynı hesabı iki yere ayrı ayrı yazmak, zamanla birinin eskimesi demektir.

## 513. Aynı adı iki yerde kullanmak

Kartın satırlarına verdiğim `bsatir` adı, Bölgelerim kartında zaten kullanılıyormuş. Stil dosyasında adlar bütün oyunda geçerlidir: birine yazdığın kural ötekini de boyar. Testler bunu görmez, çünkü hesap doğru, yalnızca görüntü etkilenir. Çözüm, kuralın başına kartın adını yazmak: "yalnızca bu kartın içindeki satırlar". Yeni bir ad koymadan önce aramak daha da iyisi.

## 514. Üçgenin hangi yüzü görünür?

Taslakta teknenin yan yüzü kaybolmuş, içi görünüyordu. Üç boyutlu çizimde her üçgenin bir ön yüzü vardır; hangisi olduğunu köşelerin sırası belirler. Bilgisayar arka yüzleri çizmez, çünkü kapalı bir cisimde onları kimse görmez ve böylece işin yaklaşık yarısından kurtulur. Köşeleri ters sırayla yazınca dış yüz arka sayıldı ve çizilmedi. Sırayı çevirmek yetti.

## 515. Tek ölçüm neden yetmez?

Yeni modellerin oyunu yavaşlatıp yavaşlatmadığına bakarken eski ve yeni sürümü ikişer kez ölçtük: eski 221 ve 200, yeni 212 ve 201 milisaniye. Yalnız ilk ölçümlere baksaydık yeni sürüm daha hızlı derdik, oysa daha çok üçgen çiziyor. Aynı sürümün iki ölçümü arasındaki fark (21) sürümler arasındaki farktan büyükse sonuç "ayırt edilemiyor"dur, "hızlandı" değil.

## 516. Rafların içi neden boş?

Marketin camında dolu raflar görünüyor ama arkasında oda yok: ürünler camın yarım milimetre önüne dizilmiş renkli kâğıtlar gibi. Oyunlarda buna "görünen kadarını yap" denir. Kamera içeri girmediği için gerçek bir iç mekân çizmek yalnızca bilgisayarı yorar. Aynı hile film setlerinde de var: sokaktaki dükkânların çoğu yalnızca ön cepheden ibarettir.

## 517. Dönüşümlü ölçmek

Liseden sonra ilk ölçüm yeni sürümü yaklaşık 14 milisaniye yavaş gösterdi. Bilgisayarın hızı dakikadan dakikaya değiştiği için iki sürümü yan yana açık tutup sırayla (eski, yeni, yeni, eski...) yedişer kez ölçtük ve ortancalarını, yani sıraladığımızda ortada kalan değerleri karşılaştırdık: 149 ve 152. Ortanca, tek bir kötü ölçümden etkilenmez. Hoşumuza gitmeyen sonucu görmezden gelmek de, tek ölçümle paniklemek de yanlış; doğrusu daha iyi ölçmek.

## 518. Hata yutmak ne zaman doğru?

Kodda 61 yerde hata yakalanıyor ve çoğu bilerek susuyor: ses çalmazsa oyun sürsün. Bu doğru, çünkü kayıp küçük. Ama kayıt yapılamadığında susmak yanlış: çocuk şehrini kaybeder ve nedenini bilmez. Ölçü şu: hata yüzünden oyuncu bir şey kaybediyorsa söyle, kaybetmiyorsa sessizce sürdür.

## 519. Onar, atla ya da reddet

Bozuk kayda tek bir tepki vermek yanlış. Para alanı bozuksa başlangıç değeriyle onarılır; tek bina okunamıyorsa atlanır; yollar hiç okunamıyorsa kayıt reddedilir. Ölçü, kaybın boyu: küçük bir bozukluk yüzünden bütün şehri kaybettirmemek, ama yarım bir şehri de sağlammış gibi açmamak. Reddedilen kayıt bile silinmez, kenara konur: bugün açılamayan dosya yarınki düzeltmeyle açılabilir.

## 520. Ekran kartının belleğini elle boşaltmak

JavaScript kullanılmayan nesneleri kendisi siler, ama ekran kartına yüklenen dokuyu silmez; onu bırakmak için `dispose()` demek gerekir. Three.js'te malzemeyi bırakmak da içindeki dokuyu bırakmaz. Bizdeki sızıntı buydu: boya dokusu her şehir yüklemesinde kartta kalıyordu. Bulmanın sağlam yolu tahmin değil, oluşturulan ve silinen dokuları saymak: artan sayının boyu (256×256) suçluyu doğrudan gösterdi.

## 521. Isınma karesi ölçüme karışmasın

Ekran kartı bir görünümü ilk kez çizerken önce gerekli küçük programları (gölgelendirici) hazırlar; o kare saniyelerce sürebilir. Cihaz ölçümünün ilk denemesinde bu 2,7 saniyelik kare "Yakın" sahnesinin sonucuna karıştı ve sahne olduğundan yavaş göründü. Çözüm, her sahnede ilk 1,5 saniyeyi ayrı yazmak. Ölçüm yaparken önce neyin ölçüldüğünden emin olmak gerekir; yanlış sayı, hiç sayı olmamasından kötüdür.

## 522. Ortalama neden düşmüş?

Telefonda 52 kare/sn çıkan sahnede karelerin %95'i 17 ms'ydi, yani oyun aslında 60'ta akıyordu; ortalamayı bir iki uzun kare düşürmüştü. Sürekli yavaşlık sahneyi sadeleştirerek, tek takılma ise o anda ne olduğunu bularak çözülür. Yalnızca ortalamaya baksaydık yanlış işe, modelleri sadeleştirmeye girişirdik.

## 523. Kendi ölçüm aletinden de şüphelen

Telefondaki 4,5 saniyelik donmayı önce "grafik ayarı Yüksek'ten Orta'ya indi" diye açıkladık. Düzeltmeyi yazıp aynı ölçümü yineleyince donma yerinde duruyordu: asıl neden, ölçüm ekranının kendisinin gölgeyi açmasıydı. Üstelik alet, düzey değişiminin olduğu kareyi saymıyordu; "19 ms" iyi bir sonuç değil, kör noktaydı. Bir düzeltmeyi, sorunu ilk gösteren ölçümle yeniden sınamadan bitti sayma.

## 524. 60'a dayanan ölçüm payı göstermez

Dört ölçümde de her sahne 60 kare/sn çıktı, çünkü ekran bu ölçümde saniyede 60 kez yenilendi. Oyun kareyi 5 ms'de de bitirse 15 ms'de de, sonuç aynı görünür. Yani "akıcı" diyebiliriz, "daha iki katını kaldırır" diyemeyiz. Payı görmenin yolu daha zayıf bir cihazda ölçmek ya da yükü bilerek artırmaktır.

## 525. Hedef sayının yanına neden konduğunu yaz

"300 çizim çağrısından az" hedefi oyun küçükken konmuştu. Oyun büyüdü, sayı aşıldı, oyun yine akıcıydı. Asıl istenen akıcılıktı; çağrı sayısı yalnızca onun tahminiydi. Nedeni yazılmayan hedef ya boşuna sıkar ya da sessizce unutulur.

## 526. Doğru yolu hata anında değil, önceden öğret

"Dosyaya kaydet" düğmesi vardı ama çoğu kişi onu ancak kayıt bozulunca arar. Öğretmenin iyi zamanı, oyuncunun kaybedecek bir şeyi olduğu ve sakin olduğu andır: şehir büyümüş, araç seçili değil, acil olay yok. Sık çıkan hatırlatma okunmadan kapatılır, o yüzden araya gün konur.

## 527. Fazla güzel sonuç da bir uyarıdır

iPhone'da dört ölçümün hepsi kuruşu kuruşuna aynı çıkınca "harika" deyip geçtik. Oysa gerçek ölçümler her seferinde biraz oynar; tıpatıp aynı sayılar aletin bozuk olduğunu gösteriyordu. Eski telefonda da aynı tekrar görülünce hata ortaya çıktı. Kötü sonuca baktığın kadar kusursuz sonuca da şüpheyle bak.
