/**
 * Ücret gişesi (Not 103, 3. parça): otoyolun düz karesine konur, geçen her araç ücret öder.
 * Ücret bütçe kartından seçilir. Sürücü ücreti rotasına "bekleme" gibi katar: pahalı gişe
 * aracı (varsa) bedava yola iter. Gelir de trafik de çocuğun seçimine bağlı.
 */
export const GISE = {
  /** Kademe başına araç başı ücret (para): Ucuz, Orta, Pahalı. */
  ucret: [2, 5, 12],
  /** Sürücünün gözünde ücretin süre karşılığı (saniye, rota maliyetine eklenir). */
  sure: [1.5, 5, 16],
  varsayilan: 1,
  /** Gişe karesinde araçlar yavaşlar (kuyruk olur). */
  yavas: 0.7,
};

export type GiseRed = 'otoyol' | 'yanYana' | 'duz' | 'ust' | 'var';

export const GISE_METIN = {
  ad: 'Gişe',
  butce: 'Gişe geliri',
  baslik: 'Gişe ücreti',
  kademe: ['Ucuz', 'Orta', 'Pahalı'],
  kademeIpucu: [
    'Herkes otoyolu kullanır, araç başına az para gelir.',
    'Dengeli: hem araç geçer hem para gelir.',
    'Araç başına çok para gelir, ama bazı sürücüler bedava yola kaçar.',
  ],
  /** SORULAR 202: gişe neden konamadı (okunur). */
  red: {
    otoyol: 'Gişe yalnızca otoyola konur. Yol aracından otoyol çiz, sonra otoyola dokun',
    yanYana: 'Burada iki otoyol yan yana. Gişe için otoyol tek sıra olmalı',
    duz: 'Gişe otoyolun düz yerine konur. Kavşağın ve dönemecin biraz uzağına dokun',
    ust: 'Gişe tünele, üst geçide ve yaya geçidine konmaz. Otoyolun düz bir yerine dokun',
    var: 'Burada zaten bir gişe var',
  } as Record<GiseRed, string>,
  haberIlk: 'İlk araç gişeden geçti! Otoyol artık şehre para kazandırıyor.',
};
