import { OYUN_TURLERI, TUR_METIN as M, type OyunTuru } from '../data/oyunTuru';

/** Üç oyun türü kartı (SORULAR 200): ilk açılışta ve Yeni şehir'de aynı kartlar. */
export function turKartlari(secili: OyunTuru | null, onerilen: OyunTuru | null): string {
  return `<div class="turler">${OYUN_TURLERI.map((t) => `<button data-tur="${t}" class="${secili === t ? 'active' : ''}" aria-pressed="${secili === t}"><i>${M.ikon[t]}</i><div><b>${M.ad[t]}${onerilen === t ? ` <em>${M.onerilen}</em>` : ''}</b><small>${M.aciklama[t]}</small></div></button>`).join('')}</div>`;
}
