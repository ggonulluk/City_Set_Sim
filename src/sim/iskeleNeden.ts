import { ISKELE_NEDEN } from '../data/topluTasima';
import { VAPUR } from '../data/raylar';
import type { World } from './world';
import { durakAnahtar, ISKELE } from './yolcu';

export type IskeleNeden = 'yol' | 'ev' | 'karsi';

/**
 * Vapur hattına neden yolcu gelmez (SORULAR 247): iskelelerden birine yol yok, iki yakada da ev yok ya da evlerin
 * karşısında gidilecek yer yok. `k` sorunun gösterileceği iskele. Yolcu gelebiliyorsa ya da kare iskele değilse null.
 */
export function iskeleNeden(w: World, k: number): { ne: IskeleNeden; k: number } | null {
  if (!ISKELE_NEDEN.acik || !VAPUR.yolcu.acik || !w.isIskele(k)) return null;
  const y = w.traffic.yolcular;
  y.yenile(); // oyun duraklatılmışken kurulan bina da sayılsın
  const karsi = w.vapurSefer.karsi(k), uc = [k, ...karsi], yolsuz = uc.find((x) => y.yolsuz(x));
  if (yolsuz !== undefined) return { ne: 'yol', k: yolsuz };
  /** Bu iskelenin yakınında ya da aktarmayla ulaşılan bir durağın yanında ev / iş yeri var mı. */
  const var_ = (x: number, tur: 'ev' | 'is') => { const d = durakAnahtar(x, ISKELE); return y.yakin(d)[tur].length > 0 || y.aktarmalar(d, tur).length > 0; };
  const evli = uc.filter((x) => var_(x, 'ev'));
  if (!evli.length) return { ne: 'ev', k };
  if (evli.some((x) => w.vapurSefer.karsi(x).some((o) => var_(o, 'is')))) return null;
  return { ne: 'karsi', k: w.vapurSefer.karsi(evli[0])[0] };
}
