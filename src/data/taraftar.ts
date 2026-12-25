/** Taraftarlar (SORULAR 210): maç günü takımın renkleriyle tesise yürürler. Bilet geliri maçın kendisinden; burası yalnızca hayat katar. */
export const TARAFTAR = {
  /** Maçın bitişinden kaç saat önce yola çıkarlar ve son çıkış (yürüyüş birkaç oyun saati sürer). */
  bas: 5, son: 1,
  /** Bitişten en az bu kadar saat önce varamayacak evden kimse çıkmaz. */
  izle: 0.75,
  /** Yeni yayaların taraftar olma payı; şehir takımı destekliyorsa daha çok. */
  pay: 0.35, destekPay: 0.7,
  /** Bir maça en çok kaç taraftar: küçük sahanın kenarında, stadyumun içinde; destek bu kadar ekler. */
  saha: 12, stadyum: 36, destekEk: 4,
  /** Evin tesise uzaklığı (kare). */
  uzak: { saha: 10, stadyum: 16 },
  /** Sahanın kenarında iki kişi arası ve kenara uzaklık. */
  ara: 0.14, kenar: 0.03,
  /** Maç bitince dağılma (oyun saati) ve stadyumdan saniyede çıkan. */
  dagil: 0.6, cikis: 3,
};
/** Takım renkleri: TAKIM_ADLARI sırasıyla. */
export const TAKIM_RENK = ['#f7c12e', '#e8412c', '#35a04f', '#8a5be0', '#2f80ed', '#45c4ec', '#e57a26', '#169a94'];
