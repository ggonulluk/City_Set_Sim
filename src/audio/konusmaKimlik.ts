/**
 * Kayıtlı konuşma dosyaları (seslendirme): her cümlenin kısa parmak izi.
 * Dosya adı `<yer>_<iz>.mp3` biçimindedir; oyun yalnızca izi okur. Metin değişince iz değişir,
 * eski kayıt kendiliğinden kullanılmaz (yanlış cümle okunmaz).
 */
export function konusmaIzi(temizMetin: string): string {
  // FNV-1a 32 bit, 36 tabanında 6 hane
  let h = 0x811c9dc5;
  const s = temizMetin.normalize('NFC');
  for (let k = 0; k < s.length; k++) {
    h ^= s.charCodeAt(k);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(36).padStart(6, '0').slice(-6);
}

/** Dosya adından iz: `gorev.yol_ab12cd.mp3` → `ab12cd`. */
export function dosyaIzi(dosya: string): string | null {
  const m = /_([0-9a-z]{6})\.(mp3|ogg|m4a|wav|webm)$/i.exec(dosya);
  return m ? m[1].toLowerCase() : null;
}

/** Metni cümlelere böl (bütün metnin kaydı yoksa parça parça denenir). İki nokta da böler: "Yeni görev: ...". */
export function cumleler(temizMetin: string): string[] {
  return temizMetin.split(/(?<=[.!?…:])\s+/).map((x) => x.trim()).filter((x) => /[\p{L}\d]/u.test(x));
}

/**
 * Metni kayıtlı parçalara ayır: art arda cümlelerden oluşan en az sayıda kayıt (ör. "Bank." + iki cümlelik ipucu).
 * Her cümle bir kayda düşmüyorsa null.
 */
export function kayitParcalari(temizMetin: string, var_: (iz: string) => boolean): string[] | null {
  const c = cumleler(temizMetin), n = c.length;
  if (!n) return null;
  /**
   * Parçanın kayıtlı izi. Birleşik cümlede ad sonuna nokta alır ("İlkokul." + ipucu), kayıt ise noktasız
   * ("İlkokul"): bulunmazsa sondaki nokta ya da iki nokta atılıp yeniden denenir.
   */
  const izOf = (b: number, e: number): string | null => {
    const t = c.slice(b, e).join(' ');
    const iz = konusmaIzi(t);
    if (var_(iz)) return iz;
    const kisa = t.replace(/[.:]$/, '');
    if (kisa !== t) { const iz2 = konusmaIzi(kisa); if (var_(iz2)) return iz2; }
    return null;
  };
  // best[k]: ilk k cümleyi kaplayan en az parça; from[k]: son parçanın başı; iz[k]: o parçanın izi
  const best = new Array<number>(n + 1).fill(Infinity), from = new Array<number>(n + 1).fill(-1), izler = new Array<string>(n + 1).fill('');
  best[0] = 0;
  for (let e = 1; e <= n; e++)
    for (let b = 0; b < e; b++) {
      if (best[b] + 1 >= best[e]) continue;
      const iz = izOf(b, e);
      if (!iz) continue;
      best[e] = best[b] + 1; from[e] = b; izler[e] = iz;
    }
  if (best[n] === Infinity) return null;
  const out: string[] = [];
  for (let e = n; e > 0; e = from[e]) out.unshift(izler[e]);
  return out;
}
