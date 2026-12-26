import type { Cag } from './binalar';

/**
 * Yaya üst geçidi (SORULAR 230, docs/plan-ustgecit.md): bulvarın ve otoyolun düz karesine konur.
 * Yayalar merdivenden çıkıp yolun üstünden geçer, araçlar durmaz.
 * Ölçüler karenin ortasına göre (kare): merdivenin gidişi, köprünün yarı boyu.
 */
export const YAYA_UST = {
  /** false: düğme çıkmaz, kayıttaki geçitler yüklenmez, yayalar eskisi gibi yürür. */
  acik: true,
  /** Yol aracındaki tür numarası. */
  tur: 12,
  caglar: ['1950', 'gunumuz'] as readonly Cag[],
  /** Köprünün yoldan yüksekliği. */
  yukseklik: 0.4,
  /** Yayanın gözünde merdivenin zahmeti (rota maliyeti); yaya geçidi 0,3. */
  maliyet: 1.2,
  /** Bulvar: merdiven kaldırımda, yol boyunca iner. Yürüyen iç yandan geçer. */
  bulvar: { kaldirim: 0.395, merdiven: 0.462, ust: 0.09, alt: 0.49 },
  /** Otoyol: merdiven yolun iki yanındaki patikaya iner. */
  otoyol: { ust: 0.5, alt: 0.92 },
  /** Karşılıklı yürüyenler arasındaki pay. */
  serit: 0.03,
  /** Merdivenin bastığı yer köprünün ortasından en çok bu kadar alçak ya da yüksek olabilir. */
  egim: 0.16,
  /**
   * Asansör (♿, 2. adım): duran geçide bir daha dokununca eklenir, yalnızca günümüzde. acik false: eklenmez,
   * kayıttaki asansörler merdivenli geçit olarak yüklenir. pay: yayaların üçte biri asansöre biner.
   * Kule merdivenin öbür yanında: yol boyunca `boyuna`, karşıya `bulvar`/`otoyol` kadar uzakta.
   */
  asansor: { acik: true, caglar: ['gunumuz'] as readonly Cag[], maliyet: 0.8, her: 3, boyuna: -0.155, bulvar: 0.475, otoyol: 0.575 },
  /** Öğretme (3. adım): danışman öğüdü, istek görevi, yaya geçidinin yerine koyma. false: üçü de kapalı. */
  ogret: true,
};

export type YayaUstRed = 'yol' | 'duz' | 'kopru' | 'gecit' | 'durak' | 'ray' | 'yan' | 'dik' | 'yakin' | 'var' | 'cag';

/** Okunan cümleler: sayısız. */
export const YAYA_UST_METIN = {
  ad: 'Yaya üst geçidi',
  red: {
    yol: 'Yaya üst geçidi bulvara ve otoyola konur. Bir bulvara ya da otoyola dokun',
    duz: 'Yaya üst geçidi düz yola konur. Kavşağın, dönemecin ve yan yana yolların uzağına dokun',
    kopru: 'Köprüye, tünele ve arabaların üst geçidine yaya üst geçidi konmaz. Yerdeki düz bir yola dokun',
    gecit: 'Burada yaya geçidi ya da gişe var. Biraz yanına dokun',
    durak: 'Burada otobüs durağı var. Biraz yanına dokun',
    ray: 'Raylı yola yaya üst geçidi konmaz. Raysız bir yola dokun',
    yan: 'Merdivenler yolun iki yanına iner. İki yanı da boş olan bir yere dokun',
    dik: 'Burası çok eğimli, merdiven yere değmez. Daha düz bir yere dokun',
    yakin: 'Hemen yanında bir yaya üst geçidi var. Biraz uzağa dokun',
    var: 'Bu yaya üst geçidinin asansörü zaten var',
    cag: 'Burada zaten bir yaya üst geçidi var',
  } as Record<YayaUstRed, string>,
  /** Kurulunca söylenen. */
  sonuc: {
    hazir: 'Yaya üst geçidi hazır! Yayalar yukarıdan geçer, arabalar hiç durmaz',
    patika: 'Yaya üst geçidi hazır! Şimdi merdivenlerin indiği yerden evlere ve dükkânlara patika çiz',
    asansor: 'Asansör hazır! Tekerlekli sandalye, bebek arabası ve yaşlılar da karşıya geçebilir',
  },
  /** Merdivenli geçit kurulunca, asansör eklenebiliyorsa. */
  asansorOner: 'Merdiven herkese uymaz. Asansör eklemek için geçide bir daha dokun',
  /** Yaya geçidinin yerine konunca, sonuçtan önce söylenen. */
  yerine: 'Yaya geçidinin yerine kondu',
  haberKalkti: 'Yol ya da patika değişti, buradaki yaya üst geçidi kalktı. Yeni bir yere koyabilirsin',
};
