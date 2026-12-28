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
  /**
   * Canlı su (2. adım): göl `world.baraj` doluluğuna göre alçalır; savak ve dere de incelir. Yalnızca görüntü ve haber.
   * `acik: false` yapınca göl hep dolu görünür, haber eskisi gibi kalır.
   */
  canli: {
    acik: true,
    /** Boş baraj gölü ne kadar alçalır (yatak 0,54 derin: hep biraz su kalır). */
    cekil: 0.44,
    /** Su yeni düzeyine yaklaşık bu kadar saniyede oturur. */
    sure: 1.5,
    /** Bu dolulukta savak tam akar; altında incelir, en az `enAz` kalır. `basamak`: kaç kalınlık var. */
    tamAkis: 0.7, enAz: 0.2, basamak: 5,
    /** Göl bu doluluğa çıkınca haber; yeniden söylemek için önce `kur` altına inmesi gerekir. */
    dolu: 0.95, kur: 0.6,
  },
};

/** Gölün yüzü ne kadar alçalmış (0 = dolu). */
export function golCekilme(doluluk: number): number {
  return GOL.canli.acik ? (1 - Math.min(1, Math.max(0, doluluk))) * GOL.canli.cekil : 0;
}

/** Savak ve derenin su kalınlığı (enAz..1), basamaklı: geometri seyrek yeniden kurulsun. */
export function golAkis(doluluk: number): number {
  const C = GOL.canli;
  if (!C.acik) return 1;
  const q = Math.round(Math.min(1, Math.max(0, doluluk / C.tamAkis)) * (C.basamak - 1)) / (C.basamak - 1);
  return C.enAz + (1 - C.enAz) * q;
}
