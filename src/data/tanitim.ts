/**
 * Not 127: seçim kartı olmayan öğelere dokununca kısa tanıtım (istasyonlar, iskele, raylar, lamba, gişe).
 * Cümleler sabit ve sayısız: seslendirme kaydına uygun.
 */
export type TanitimId = 'trenDurak' | 'tramvayDurak' | 'metroDurak' | 'teleferik' | 'iskele' | 'trenYolu' | 'tramvayYolu' | 'metroYolu' | 'yolLambasi' | 'otobusDurak' | 'gise' | 'yayaUst' | 'yayaUstAsansor' | 'gecit' | 'bisiklet' | 'kiyiSeti';

export const TANITIM: Record<TanitimId, { ikon: string; ad: string; metin: string }> = {
  trenDurak: { ikon: '🚉', ad: 'Tren istasyonu', metin: 'Tren burada durur. Yolcular iner, biner ve uzak mahallelere hızlıca gider. Yakındaki evler arabayı daha az kullanır.' },
  tramvayDurak: { ikon: '🚋', ad: 'Tramvay durağı', metin: 'Tramvay yolun ortasından gelir, burada durur. Yakındaki evlerden insanlar yürüyüp biner.' },
  metroDurak: { ikon: '🚇', ad: 'Metro istasyonu', metin: 'Metro yerin altından gider, trafiğe hiç takılmaz. İnsanlar merdivenden iner, buradan biner.' },
  teleferik: { ikon: '🚡', ad: 'Teleferik istasyonu', metin: 'Kabinler halata asılı gider. Dağa, tepeye ya da karşıya yol yapmadan ulaşırsın.' },
  iskele: { ikon: '⛴️', ad: 'Vapur iskelesi', metin: 'Vapur bu iskeleye yanaşır. Yolcular karşı kıyıya denizden gider, köprüdeki trafiğe takılmaz.' },
  trenYolu: { ikon: '🛤️', ad: 'Tren yolu', metin: 'Trenler bu raylarda gider. Yolla kesiştiği yerde bariyer iner, arabalar bekler.' },
  tramvayYolu: { ikon: '🛤️', ad: 'Tramvay yolu', metin: 'Tramvay rayları yolun ortasındadır. Arabalarla aynı yolu paylaşır.' },
  metroYolu: { ikon: '🚇', ad: 'Metro hattı', metin: 'Bu hat yerin altından geçer. Yukarıda yürüyenler onu görmez ama metro altta çalışır.' },
  yolLambasi: { ikon: '💡', ad: 'Yol lambası', metin: 'Akşam olunca yanar. Yollar aydınlık olunca herkes kendini güvende hisseder.' },
  otobusDurak: { ikon: '🚏', ad: 'Otobüs durağı', metin: 'Belediye otobüsü burada durur. Yakındaki evlerden insanlar yürüyüp biner, arabasını evde bırakır.' },
  gise: { ikon: '🎫', ad: 'Ücret gişesi', metin: 'Otoyoldan geçen arabalar burada ücret öder. Bu para şehrin kumbarasına girer.' },
  yayaUst: { ikon: '🚶', ad: 'Yaya üst geçidi', metin: 'Yayalar merdivenden çıkar, yolun üstünden geçer. Arabalar hiç durmaz.' },
  yayaUstAsansor: { ikon: '♿', ad: 'Asansörlü yaya üst geçidi', metin: 'Asansörü var, herkes karşıya geçebilir. Arabalar hiç durmaz.' },
  gecit: { ikon: '🚸', ad: 'Yaya geçidi', metin: 'Yayalar karşıya buradan güvenle geçer. Arabalar durur, yol verir.' },
  kiyiSeti: { ikon: '🧱', ad: 'Kıyı seti', metin: 'Fırtınada kabaran suyu tutar. Arkasındaki yolu su basma tehlikesi azalır.' },
  bisiklet: { ikon: '🚲', ad: 'Bisiklet yolu', metin: 'Bisikletliler burada güvenle gider. Bisiklete binen çok olursa yollar rahatlar, hava temiz kalır.' },
};
