/** Otobüs durağı (SORULAR 169, `docs/plan-otobus.md`): yola konur, belediye otobüsleri duraktan durağa dolaşır. */
export const OTOBUS = {
  /** Yol aracındaki tür numarası (yol türü değil, yolun üstüne konan öğe). */
  tur: 11,
  /** Durağa yürüme uzaklığı (kare, her eksende). Tramvay 3, tren 4: ray daha uzaktan insan toplar. */
  yakin: 2,
  /** Durağa yakın evlerin otobüse binme payı (raylınınkinden az) ve şehir genelinde en çok. */
  pay: 0.2,
  azamiPay: 0.15,
  /** İki durak arasında yol boyunca en az bu kadar kare boş kalır. */
  ara: 2,
  /** Durakta bekleme (saniye) ve karenin neresinde durduğu (0..1). */
  bekle: 2.5,
  yer: 0.55,
  /** Durak kavşağın hemen çıkışındaysa kısa bekler: arkasında kuyruk kavşağı tıkamasın. */
  bekleKavsak: 1,
  /** Kaç durağa bir otobüs; her belediye en çok kaç otobüs çalıştırır. */
  durakBasina: 1,
  belediyeBasina: 6,
  /** Yeni otobüs bu aralıkla (saniye) yola çıkar. */
  cikis: 1.5,
  /** Geldiği yöne geri dönmenin rota cezası (saniye): blok yakınsa dolaşır, uzaksa durakta döner. */
  geriDonus: 12,
  /** Yolcular: durakta en çok kaç kişi bekler, otobüse kaç kişi sığar, kaç saniye sonra vazgeçilir. */
  bekleyenAzami: 4,
  kapasite: 12,
  sabir: 120,
  /** Yola çıkan yayaların bu kadarı otobüse binmeyi dener. */
  yolcuPay: 0.35,
  /** Yolcunun çıktığı ve gittiği binalar durağa en çok bu uzaklıkta (kare); yürüyüş en çok bu kadar köşe. */
  yolcuYakin: 3,
  yolcuYol: 40,
  /** Sıranın karedeki yeri: yol boyunca ilk kişi, aralık; yolun ortasından sıra ve otobüs kapısı. */
  siraBas: -0.2,
  siraAra: 0.12,
  siraEn: 0.37,
  kapiEn: 0.24,
};

export type DurakRed = 'yol' | 'duz' | 'otoyol' | 'kopru' | 'tunel' | 'gecit' | 'ray' | 'yakin';
export type DurakSonuc = 'belediye' | 'birDaha' | 'bagsiz' | 'basladi';

export const OTOBUS_METIN = {
  ad: 'Otobüs durağı',
  /** Durak neden konamadı. */
  red: {
    yol: 'Otobüs durağı yolun üstüne konur. Bir yola dokun',
    duz: 'Durak düz yola konur. Kavşağın ve dönemecin biraz uzağına dokun',
    otoyol: 'Otoyolda otobüs durmaz. Durağı mahalledeki bir yola koy',
    kopru: 'Köprüye ve üst geçide durak konmaz. Karadaki bir yola koy',
    tunel: 'Tünelin içine durak konmaz. Açıktaki bir yola koy',
    gecit: 'Burada yayalar karşıya geçiyor. Durağı biraz yanına koy',
    ray: 'Burada ray durağı var. Otobüs durağını biraz yanına koy',
    yakin: 'Yakında bir otobüs durağı var. Biraz uzağa koy',
  } as Record<DurakRed, string>,
  /** Durak konunca söylenen yönlendirme. */
  sonuc: {
    belediye: 'Durak hazır! Otobüsler belediyeden gelir, şimdi bir belediye kur',
    birDaha: 'İlk durak hazır! Bir durak daha koy, otobüs ikisi arasında gidip gelsin',
    bagsiz: 'Otobüs bu durağa ulaşamıyor. Durakların yolunu birbirine bağla',
    basladi: 'Otobüs hattı hazır! Otobüsler artık duraktan durağa gidiyor',
  } as Record<DurakSonuc, string>,
  /** Durağa dokununca (yalnızca ekranda; sesi tanıtım cümlesi). */
  dokun: (bekleyen: number, binen: number, arac: string) => `👥 ${bekleyen} kişi bekliyor · ${arac} Bugün ${binen} kişi bindi`,
  haberKalkti: '🚏 Yol değişti, buradaki otobüs durağı kalktı. Yeni bir yere koyabilirsin',
};
