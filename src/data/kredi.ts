/**
 * Belediye kredisi (SORULAR 150, docs/plan-kredi.md): iki sabit kredi, aynı anda tek kredi, yalnızca bütçeli oyunda.
 * Fazla ödenen kısmın adı "teşekkür payı". Ödenemeyen taksit bir ay ertelenir, borç büyümez.
 */
export type KrediId = 'kucuk' | 'buyuk';
/** Kredi neden verilmez: süren kredi, belediye yok, nüfus az, bütçe eksi, taksit ağır. */
export type KrediRed = 'var' | 'belediye' | 'nufus' | 'eksi' | 'agir';

export const KREDI = {
  tur: {
    kucuk: { ikon: '🌱', ad: 'Küçük kredi', tutar: 3000, taksit: 330, ay: 10, nufus: 0 },
    buyuk: { ikon: '🏗️', ad: 'Büyük kredi', tutar: 10000, taksit: 900, ay: 12, nufus: 500 },
  } as Record<KrediId, { ikon: string; ad: string; tutar: number; taksit: number; ay: number; nufus: number }>,
  /** Taksit aylık kazancın bu payını geçemez. */
  enCokPay: 0.5,
};

export const KREDI_METIN = {
  dugme: '🏦 Belediye kredisi',
  alinan: 'Şimdi alırsın',
  aylik: (ay: number) => `Her ay ödersin (${ay} ay)`,
  toplam: 'Toplam ödersin',
  pay: 'Teşekkür payı',
  al: 'Krediyi al',
  ode: 'Kalanı şimdi öde',
  taksitSatir: 'Kredi taksiti',
  kaldi: (biten: number, kalan: number) => `${biten} taksit bitti, ${kalan} kaldı`,
  nufusKilit: (n: number) => `🔒 ${n.toLocaleString('tr-TR')} nüfus olunca`,
  aciklama: 'Kredi hediye değildir. Her ay taksit ödersin, sonunda biraz da teşekkür payı verirsin.',
  surerken: 'Kredin sürüyor. Her ay bir taksit ödüyorsun.',
  red: {
    var: 'Önce bu krediyi bitir, sonra yenisini alabilirsin.',
    belediye: 'Kredi için önce bir belediye binası kur.',
    nufus: 'Büyük kredi için şehrin biraz daha büyüsün.',
    eksi: 'Şehir her ay para kaybediyor. Kredi bunu düzeltmez, önce nedenini çözelim.',
    agir: 'Bu taksit sana ağır gelir. Önce aylık kazancını büyüt.',
  } as Record<KrediRed, string>,
  yetmez: 'Kalanın hepsini ödemeye paran yetmiyor. Taksitlerle devam edelim.',
  haberAldi: '🏦 Kredi geldi! Bu parayla şehrine kazanç getirecek bir şey kur. Taksitler her ay ödenecek.',
  haberErteledi: '🏦 Bu ay paran yetmedi. Taksit gelecek aya kaldı, borcun büyümedi.',
  haberBitti: '🏦 Kredinin son taksiti ödendi. Sözünü tuttun 👏',
  haberErken: '🏦 Kredini erken bitirdin. Kalan teşekkür payını ödemene gerek kalmadı 👏',
};
