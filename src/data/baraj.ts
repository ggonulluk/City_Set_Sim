/**
 * Baraj gölü (SORULAR 269, docs/plan-baraj.md): duvar suya bakar, arkasındaki araziye göl yatağı açılır.
 * `acik: false` yapınca yeni barajlar eskisi gibi (kendi küçük su kutusuyla) kurulur; var olan göller kalır.
 */
export const GOL = {
  acik: true,
  /** Göl büyüklüğü (kare): önce büyüğü, sığmazsa küçüğü denenir. */
  boylar: [24, 18, 12],
  /** Alçak kıyıya en çok bu kadar toprak set çekilir; göl yüzü kıyının en alçak yerine göre bulunur. */
  set: 0.25,
  /** Yatak en çok bu kadar kazılır (dik yamaca göl açılmaz). */
  oyuk: 1.2,
  /** Göl yüzü, önündeki suyun en az bu kadar üstünde. */
  fark: 0.42,
  /** Yatağın derinliği; kıyı köşeleri yüzeyin bu kadar üstünde kalır. */
  derin: 0.6, kiyi: 0.1,
  /** Duvarın önündeki düzlük gölden en az bu kadar aşağıda. */
  onAlcak: 0.32,
  /** Duvarın önünde su en çok kaç kare ötede (arası küçük dere olur). */
  dere: 3,
  /** Yer aranırken parmağın çevresinde kaç kareye bakılır. */
  ara: 2,
  /** Dolu gölün yüzü: kıyının altında kalan pay. */
  yuzPay: 0.06,
};
