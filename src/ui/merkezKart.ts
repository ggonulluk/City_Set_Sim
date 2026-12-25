import { MERKEZ, MERKEZ_KART as K, MERKEZ_METIN as M } from '../data/merkez';
import type { HizmetId } from '../data/hizmetler';
import { EKIPLER, OLAYLAR } from '../data/olaylar';
import type { Cagri, GorevMerkezi } from '../sim/merkez';

export interface MerkezOlay {
  ekip: (h: HizmetId) => void; sayi: (n: number) => void; yol: (k: 0 | 1) => void;
  gonder: () => void; geri: () => void; bastan: () => void; destek: () => void; siradaki: () => void; cik: () => void; dinle: () => void;
}

/** Görev Merkezi'nin tek kartı (SORULAR 160): çağrı → ekip → sayı ve yol → takip → yıldızlar. */
export class MerkezKart {
  readonly el = document.createElement('div');
  private surum = -1;

  constructor(kok: HTMLElement, on: MerkezOlay) {
    this.el.className = 'mkart';
    this.el.hidden = true;
    this.el.setAttribute('role', 'dialog');
    this.el.setAttribute('aria-label', K.baslik);
    kok.append(this.el);
    this.el.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
      if (!b || b.disabled) return;
      const d = b.dataset;
      if (d.ekip) on.ekip(d.ekip as HizmetId);
      else if (d.sayi) on.sayi(Number(d.sayi));
      else if (d.yol) on.yol(Number(d.yol) as 0 | 1);
      else if (d.m) (on[d.m as 'gonder'])();
    });
  }

  private isaretler: HTMLElement[] = [];
  /** Harita üstündeki büyük simgeler: olay yeri, merkez, yoldaki ekipler (telefonda da seçilsin). Konum piksel. */
  isaretle(list: { ikon: string; x: number; y: number; tur: 'olay' | 'merkez' | 'arac' }[]): void {
    while (this.isaretler.length < list.length) { const e = document.createElement('div'); this.el.before(e); this.isaretler.push(e); }
    this.isaretler.forEach((e, k) => {
      const m = list[k];
      e.hidden = !m;
      if (!m) return;
      if (e.textContent !== m.ikon) e.textContent = m.ikon;
      const s = `misaret ${m.tur}`; if (e.className !== s) e.className = s;
      e.style.transform = `translate(${m.x.toFixed(1)}px, ${m.y.toFixed(1)}px)`;
    });
  }

  /** Her karede; içerik yalnızca bir şey değişince yazılır. */
  guncelle(g: GorevMerkezi, kucuk: boolean): void {
    const c = g.cagri;
    this.el.hidden = !c;
    if (!c) return;
    if (this.surum !== g.version) { this.surum = g.version; this.yaz(g, c, kucuk); }
    const bar = this.el.querySelector<HTMLElement>('.mbar i');
    if (bar) {
      const kalan = Math.max(0, 1 - (c.gecen - c.mazeret) / c.hedef);
      bar.style.width = `${kalan * 100}%`;
      bar.className = kalan <= 0 ? 'gec' : kalan < 0.3 ? 'az' : '';
    }
    const is = this.el.querySelector<HTMLElement>('.mis i');
    if (is) is.style.width = `${(1 - c.is / c.isTop) * 100}%`;
  }

  private yaz(g: GorevMerkezi, c: Cagri, kucuk: boolean): void {
    const d = OLAYLAR[c.olay.tur], ekip = EKIPLER.find((e) => e.hizmet === c.hizmet)!;
    const ust = `<div class="mu"><span>${d.ikon}</span><b>${K.cagri(c.no)}: ${d.ad}</b><button data-m="dinle" aria-label="${K.dinle}">🔈</button><button data-m="cik">${K.cik}</button></div>`;
    const sure = `<div class="mbar" role="img" aria-label="${K.hedef}" title="${K.hedef}"><span>⏱️</span><div><i></i></div></div>`;
    let ic = '';
    if (c.evre === 'ekip') ic = `<p>${c.ihbar}</p><strong>${M.ekipSor}</strong><div class="mek">${EKIPLER.map((e) => `<button data-ekip="${e.hizmet}"><span>${e.ikon}</span><small>${e.ad}</small></button>`).join('')}</div>`;
    else if (c.evre === 'yol') {
      ic = `<p>${c.ihbar}</p><strong>${M.kacEkip}</strong><div class="msay">${Array.from({ length: MERKEZ.enCokEkip }, (_, n) => `<button data-sayi="${n + 1}" class="${c.ekipSayisi === n + 1 ? 'on' : ''}" aria-pressed="${c.ekipSayisi === n + 1}" aria-label="${n + 1} ${ekip.ad}"><b>${n + 1}</b><span>${ekip.ikon.repeat(n + 1)}</span></button>`).join('')}</div>`
        + (kucuk ? `<strong>${M.yolSec}</strong><div class="myol">${([0, 1] as const).map((k) => `<button data-yol="${k}" class="y${k} ${c.rota === c.yollar[k] ? 'on' : ''}" aria-pressed="${c.rota === c.yollar[k]}"><i></i>${K.yol(k + 1)}</button>`).join('')}</div>` : `<small class="mciz">👆 ${M.yolCiz}</small>`)
        + `<div class="malt">${kucuk ? '' : `<button data-m="geri" ${c.gecmis.length ? '' : 'disabled'}>${K.geri}</button><button data-m="bastan" ${c.gecmis.length ? '' : 'disabled'}>${K.bastan}</button>`}<button data-m="gonder" class="go" ${g.yolTamam && c.ekipSayisi ? '' : 'disabled'}>${ekip.ikon} ${K.gonder}</button></div>`;
    } else if (c.evre === 'yolda') ic = `<strong>${ekip.ikon} ${K.yolda(c.giden)}</strong>`;
    else if (c.evre === 'is') ic = `<strong>${ekip.ikon} ${K.is(c.varan)}</strong><div class="mis"><i></i></div>` + (g.destekOlur() ? `<small>${M.azEkip}</small><div class="malt"><button data-m="destek">${K.destek}</button></div>` : '');
    else if (c.sonuc) {
      const s = c.sonuc, satir = (ok: boolean, ad: string, soz: string, ek: string) => `<li class="${ok ? 'ok' : ''}"><i>${ok ? '⭐' : '☆'}</i><div><b>${ad}</b> <em>${ek}</em><br>${soz}</div></li>`;
      ic = `<div class="myildiz" role="img" aria-label="${K.yildiz(s.yildiz)}">${'⭐'.repeat(s.yildiz)}<span>${'⭐'.repeat(3 - s.yildiz)}</span></div><ul>`
        + satir(s.yol, K.satir.yol, s.yol ? M.yolIyi : M.yolUzun, `${K.sn(s.yolSn)}${s.yol ? '' : ` · 🟦 ${K.sn(s.enHizliSn)}`}`)
        + satir(s.ekip, K.satir.ekip, s.ekip ? M.ekipIyi : s.gonderilen < s.gereken ? M.ekipAz : M.ekipCok, `${s.gonderilen}${s.ekip ? '' : ` → ${s.gereken}`}`)
        + satir(s.sure, K.satir.sure, s.sure ? M.sureIyi : M.sureGec, K.sn(s.sureSn))
        + `</ul><div class="malt"><button data-m="siradaki" class="go">${K.siradaki}</button></div>`;
    }
    this.el.innerHTML = ust + (c.evre === 'bitti' ? '' : sure) + ic;
  }
}
