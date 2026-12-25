import { HAFTA_METIN as M, KONULAR } from '../data/hafta';
import type { HaftaOzet } from '../sim/hafta';

const tarih = (o: HaftaOzet): string => {
  const ay = (t: Date) => t.toLocaleDateString('tr-TR', { month: 'long' });
  return `${o.bas.getDate()}${ay(o.bas) === ay(o.son) ? '' : ` ${ay(o.bas)}`} – ${o.son.getDate()} ${ay(o.son)}`;
};

/** 👪 özet sayfası: süre çubukları ve denenenler. */
export function haftaHtml(o: HaftaOzet, geri: number, silSor: boolean, evet: string, vazgec: string): string {
  const enCok = Math.max(30, ...o.dakika); // az oynanan haftada küçük süre kocaman görünmesin
  const cubuk = o.dakika.map((d, n) => `<div><small>${d || ''}</small><i class="${d ? '' : 'bos'}" style="height:${d ? Math.max(5, Math.round((d / enCok) * 52)) : 3}px"></i><b>${M.gunler[n]}</b></div>`).join('');
  const konular = o.konular.map((k) => `<div class="hkonu"><span>${KONULAR[k.id].ikon}</span><p><b>${KONULAR[k.id].ad}</b>${k.satir}</p></div>`).join('');
  return `<div class="hafta"><div class="hgez"><button data-hafta-geri="${geri + 1}"${o.onceki ? '' : ' disabled'}>${M.onceki}</button><b>${tarih(o)}</b><button data-hafta-geri="${geri - 1}"${geri > 0 ? '' : ' disabled'}>${M.sonraki}</button></div>
    <p class="hozet">${o.gun ? M.ozet(o.gun, M.sure(o.toplamDk), geri === 0) : M.bos(geri === 0)}</p>
    ${o.gun ? `<div class="hcubuk">${cubuk}</div><small>${M.dakika}</small><h3>${M.denedi}</h3>${konular || `<p>${M.denemedi}</p>`}` : ''}
    <p class="hgizli">🔒 ${M.gizlilik}</p>
    ${silSor ? `<div class="confirm"><p>${M.silSor}</p><button data-hafta-sil-evet class="warn">${evet}</button><button data-hafta-sil-yok>${vazgec}</button></div>` : ''}
    <div class="modes"><button data-hafta-kapat>${M.geri}</button>${silSor ? '' : `<button data-hafta-sil>${M.sil}</button>`}</div></div>`;
}
