import { CAGRILAR, MERKEZ, MERKEZ_KART as K, MERKEZ_METIN as M, YONET_KART as Y } from '../data/merkez';
import type { HizmetId } from '../data/hizmetler';
import { YATIRIM, YATIRIM_KART as YK, YATIRIM_METIN as YM } from '../data/yatirim';
import { EKIPLER, OLAYLAR } from '../data/olaylar';
import { sahneBolum } from '../sim/olayYeri';
import { yatirimKazanci } from '../sim/yatirim';
import { karneOzet, type Cagri, type GorevMerkezi } from '../sim/merkez';

/** Karnede yazan rekor ve Şehir Planlamacısı rozetinin katı. */
export interface Rekor { enIyi: number; yeni: boolean; rozet: number; rozetYeni: boolean }
type Neden = { istasyon?: boolean; kopru?: boolean; genis?: boolean };
/** Yolu ne kısalttı: yeni istasyon, köprü, geniş yol, birden çoğu ya da hazır bekleyen ekip. */
const neden = <T,>(s: Neden, cok: T, istasyon: T, kopru: T, genis: T, hazir: T): T => (+!!s.istasyon + +!!s.kopru + +!!s.genis > 1 ? cok : s.istasyon ? istasyon : s.kopru ? kopru : s.genis ? genis : hazir);
export const kazancSoz = (s: Neden): string => neden(s, YM.kopru.ikisi, YM.kazanc, YM.kopru.kazanc, YM.genis.kazanc, M.hazirIyi);
/** Yatırım kartı açılınca okunan cümle: hangi seçenekler varsa. */
export const sorSoz = (y: { kopruVar: boolean; genisVar: boolean }): string => (!(YATIRIM.kopru && y.kopruVar) ? YM.sor : YATIRIM.genis && y.genisVar ? YM.sorYol : YM.sorKopru);
export type MerkezIsaret = 'olay' | 'oteki' | 'oteki bekler' | 'merkez' | 'arac' | 'hazir' | 'yer' | 'yer secili';
export interface MerkezOlay {
  ekip: (h: HizmetId) => void; sayi: (n: number) => void; yol: (k: 0 | 1) => void;
  gonder: () => void; geri: () => void; bastan: () => void; destek: () => void; devam: () => void; hazir: (h: HizmetId) => void; hemen: () => void; yeni: () => void; yatirim: () => void; yatirimGenis: () => void; yatirimEkip: (h: HizmetId | null) => void; yatirimKopru: () => void; yatirimKur: () => void; yatirimKapat: () => void; bastanSor: () => void; bastanYok: () => void; bastanEvet: () => void; cagri: (no: number) => void; kamera: () => void; cik: () => void; dinle: () => void;
}

/** Görev Merkezi'nin tek kartı (SORULAR 160): çağrı → ekip → sayı ve yol → takip → yıldızlar. */
export class MerkezKart {
  readonly el = document.createElement('div');
  private surum = -1;
  /** Başka şehrin ya da yeniden açılan kartın içeriği yazılsın. */
  tazele(): void { this.surum = -1; }
  kapat(): void { this.el.hidden = true; this.isaretle([]); }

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
      if (d.hazir) on.hazir(d.hazir as HizmetId);
      else if (d.yatirim !== undefined) on.yatirimEkip((d.yatirim || null) as HizmetId | null);
      else if (d.ekip) on.ekip(d.ekip as HizmetId);
      else if (d.cagri) on.cagri(Number(d.cagri));
      else if (d.sayi) on.sayi(Number(d.sayi));
      else if (d.yol) on.yol(Number(d.yol) as 0 | 1);
      else if (d.m) (on[d.m as 'gonder'])();
    });
  }

  private isaretler: HTMLElement[] = [];
  /** Harita üstündeki büyük simgeler: olay yeri, merkez, yoldaki ekipler (telefonda da seçilsin). Konum piksel. */
  isaretle(list: { ikon: string; x: number; y: number; tur: MerkezIsaret }[]): void {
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

  /** Canlı kamera açık mı (main yazar; değişince kart yenilenir). */
  kamera = false;
  private kameraYazili = false;

  /** Gönderilemedi: eksik olan yer parlar ve nedeni kartta yazar (kart yenilenince kalkar). */
  uyar(yer: 'sayi' | 'yol', metin: string): void {
    this.el.querySelector('.muyari')?.remove();
    this.el.querySelectorAll('.parla').forEach((x) => x.classList.remove('parla'));
    const u = document.createElement('small');
    u.className = 'muyari'; u.setAttribute('role', 'alert'); u.textContent = `👆 ${metin}`;
    this.el.querySelector('.malt')?.before(u);
    const h = this.el.querySelector<HTMLElement>(yer === 'sayi' ? '.msay' : '.myol, .mciz');
    if (h) { void h.offsetWidth; h.classList.add('parla'); h.scrollIntoView({ block: 'nearest' }); }
  }

  /** Her karede; içerik yalnızca bir şey değişince yazılır. */
  guncelle(g: GorevMerkezi, kucuk: boolean, rekor: Rekor): void {
    const c = g.cagri;
    this.el.hidden = !c && !g.ara && !g.karne;
    if (this.el.hidden) return;
    if (this.surum !== g.version || this.kameraYazili !== this.kamera) { this.surum = g.version; this.kameraYazili = this.kamera; if (c) this.yaz(g, c, kucuk); else if (g.bastanSor) this.bastanYaz(); else if (g.yatirim) this.yatirimYaz(g, kucuk); else if (g.karne) this.karneYaz(g, rekor); else this.araYaz(g); }
    if (!c) return;
    const bar = this.el.querySelector<HTMLElement>('.mbar i');
    if (bar) {
      const kalan = Math.max(0, 1 - (c.gecen - c.mazeret) / c.hedef);
      bar.style.width = `${kalan * 100}%`;
      bar.className = kalan <= 0 ? 'gec' : kalan < 0.3 ? 'az' : '';
    }
    const bol = this.el.querySelector<HTMLElement>('.mbol'), suren = bol && c.isler.find((x) => x.ekip >= 0 && x.t < MERKEZ.isBirim);
    if (bol) {
      const tur = c.olay.tur, metin = K.bolum[tur === 'kedi' && suren && suren !== c.isler[c.siddet - 1] ? 'kediYok' : tur];
      const s = metin[c.isler.length ? (suren ? sahneBolum(tur, suren.t) : 4) : sahneBolum(tur, c.gecen - c.geldi[0], c.is / Math.max(1, Math.min(c.varan, c.siddet)), 1 - c.is / c.isTop)];
      if (bol.textContent !== s) bol.textContent = s;
    }
    const is = this.el.querySelector<HTMLElement>('.mis i');
    if (is) is.style.width = `${(1 - c.is / c.isTop) * 100}%`;
  }

  /** Sakin ara: şehir haberi, isteyen bir ekibi yolda bekletir. */
  private araYaz(g: GorevMerkezi): void {
    const a = g.ara!, h = g.hazir, ekip = h && EKIPLER.find((e) => e.hizmet === h.hizmet)!, y = g.sonuclar.map((s) => s.yildiz);
    this.el.innerHTML = `<div class="mu"><span>🚨</span><b>${K.sayac(y.length + 1, g.toplam, g.siradakiDalga)}</b><button data-m="cik">${K.cik}</button></div>`
      + (y.length ? `<div class="mozet">${y.map((n) => `<span>${'⭐'.repeat(n)}</span>`).join('')}</div>` : '')
      + `<p>${CAGRILAR[a.no].haber}</p>${g.siradakiDalga > 1 ? `<small>🔔 ${M.coklu}</small>` : ''}<strong>${a.secili ? `👆 ${M.hazirYer}` : ekip ? `${ekip.ikon} ${ekip.ad} ${h.kalan > 0 ? K.gidiyor : K.bekliyor}` : M.hazirla}</strong>`
      + `<div class="mek">${EKIPLER.map((e) => `<button data-hazir="${e.hizmet}" class="${a.secili === e.hizmet ? 'on' : ''}" aria-pressed="${a.secili === e.hizmet}"><span>${e.ikon}</span><small>${e.ad}</small></button>`).join('')}</div>`
      + (g.bastanOlur ? `<div class="mduran"><small>${YK.yatirimlarin} ${g.yatirimlar.map((x) => (x.yol ? YK.kopru : x.genis ? YK.genis : EKIPLER.find((e) => e.hizmet === x.hizmet)!.ikon).split(' ')[0]).join(' ')}</small><button data-m="bastanSor">${YK.bastan}</button></div>` : '')
      + `<div class="malt"><button data-m="hemen" ${h && h.kalan > 0 ? 'disabled' : ''}>${K.hemen}</button></div>`;
  }

  /** Yatırım (SORULAR 229): önce ekip, sonra yer; önce ve sonra yan yana. */
  private yatirimYaz(g: GorevMerkezi, kucuk: boolean): void {
    const y = g.yatirim!, ekip = EKIPLER.find((e) => e.hizmet === y.hizmet), ust = (ikon: string, ad: string) => `<div class="mu"><span>${ikon}</span><b>${ad}</b></div>`;
    if (y.kopruler) { this.kopruYaz(y, ust); return; }
    if (!ekip) {
      const yollar = [YATIRIM.kopru && y.kopruVar && ['yatirimKopru', YK.kopru], YATIRIM.genis && y.genisVar && ['yatirimGenis', YK.genis]].filter((x) => !!x) as string[][];
      const uzun = [...g.sonuclar].sort((a, b) => b.enHizliSn - a.enHizliSn)[0], u = EKIPLER.find((e) => e.hizmet === uzun?.hizmet);
      this.el.innerHTML = ust('🏗️', YK.baslik) + (u ? `<p>${YK.enUzun(u.ikon, u.ad, uzun.enHizliSn)}</p>` : '') + `<strong>${sorSoz(y)}</strong><div class="mek">${EKIPLER.map((e) => {
        const v = g.yatirimlar.some((x) => x.hizmet === e.hizmet);
        return `<button data-yatirim="${e.hizmet}" ${v ? 'disabled' : ''}><span>${e.ikon}</span><small>${v ? YK.var : e.ad}</small></button>`;
      }).join('')}</div>${yollar.length ? `<div class="malt">${yollar.map(([m, ad]) => `<button data-m="${m}" class="yan">${ad}</button>`).join('')}</div>` : ''}<small>${YK.kalan(YATIRIM.enCok - g.yatirimlar.length)}</small><div class="malt"><button data-m="yatirimKapat">${YK.karne}</button></div>`;
      return;
    }
    const s = y.sonra, satir = (ad: string, a: string, b: string) => `<span>${ad}</span><b>${a}</b><b class="son">${b}</b>`;
    this.el.innerHTML = ust(ekip.ikon, YK.yer(ekip.ad)) + `<p>${s ? YM.sonuc[y.sonuc] : kucuk ? YM.yerKucuk : YM.yer}</p>`
      + `<div class="myat"><i></i><i>${YK.once}</i><i>${YK.sonra}</i>${satir(YK.hizli(YATIRIM.hizli), `${y.once.hizli}`, s ? `${s.hizli}` : '–')}${satir(YK.ortalama, K.sn(y.once.ortalama), s ? K.sn(s.ortalama) : '–')}</div>`
      + `<small class="mnok"><i></i>${YK.cabuk(YATIRIM.hizli)} <i class="gec"></i>${YK.gec}</small>`
      + `<div class="malt"><button data-yatirim="">${YK.baska}</button><button data-m="yatirimKur" class="go" ${s ? '' : 'disabled'}>${YK.kur}</button></div>`;
  }

  /** Köprü yeri ya da genişleyecek sokak: hangi ekip kaç binaya daha çabuk varır. */
  private kopruYaz(y: NonNullable<GorevMerkezi['yatirim']>, ust: (ikon: string, ad: string) => string): void {
    const p = y.kopru, enCok = p && p.ekipler.reduce((a, b) => (b.enCok > a.enCok ? b : a)), ek = enCok && EKIPLER.find((e) => e.hizmet === enCok.hizmet)!, ad = (y.genis ? YK.genis : YK.kopru).split(' '), soz = y.genis ? YM.genis : YM.kopru;
    this.el.innerHTML = ust(ad[0], ad.slice(1).join(' ')) + `<p>${p ? soz[y.sonuc] : soz.yer}${p?.devam ? ` ${YM.genis.kopru}` : ''}</p>`
      + `<b class="mkop">${YK.kopruBina}</b><div class="mkopru">${EKIPLER.map((e) => { const n = p?.ekipler.find((x) => x.hizmet === e.hizmet)!.evler.length; return `<span role="img" aria-label="${e.ad}">${e.ikon}</span><b class="${n ? 'son' : ''}">${n ?? '–'}</b>`; }).join('')}</div>`
      + (p ? `<small class="mnok"><i></i>${YK.kopruNokta}</small>${enCok!.enCok >= YATIRIM.fark ? `<small>${YK.enCok(ek!.ikon, ek!.ad, enCok!.enCok)}</small>` : ''}` : '')
      + `<div class="malt"><button data-yatirim="">${YK.baskaYatirim}</button><button data-m="yatirimKur" class="go" ${p ? '' : 'disabled'}>${YK.kopruYap}</button></div>`;
  }

  private bastanYaz(): void {
    this.el.innerHTML = `<div class="mu"><span>🔄</span><b>${YK.bastanBaslik}</b></div><p>${YM.kalici.sor}</p><div class="malt"><button data-m="bastanEvet">${YK.bastan}</button><button data-m="bastanYok" class="go">${YK.vazgec}</button></div>`;
  }

  private karneYaz(g: GorevMerkezi, rekor: Rekor): void {
    const o = karneOzet(g.sonuclar), n = g.sonuclar.length, ist = yatirimKazanci(g.sonuclar), kat = rekor.rozet, bastan = g.bastanOlur ? `<button data-m="bastanSor">${YK.bastan}</button>` : '', hedef = YATIRIM.rozet[kat], yalnizIst = g.yatirimlar.every((x) => !x.yol && !x.genis);
    this.el.innerHTML = `<div class="mu"><span>📋</span><b>${K.karne}</b></div><strong class="mkb">${M.karne[o.baslik]}</strong><div class="mtop">⭐ ${o.toplam}<small> / ${o.enCok}</small></div>`
      + `<div class="mkarne">${(['yol', 'ekip', 'sure'] as const).map((k) => `<b>${K.satir[k]}</b><span role="img" aria-label="${o.say[k]} / ${n}">${'⭐'.repeat(o.say[k])}<i>${'⭐'.repeat(n - o.say[k])}</i></span>`).join('')}</div>`
      + `<p>${o.oneri ? `${o.guclu ? `${M.guclu[o.guclu]} ` : ''}${M.oneri[o.oneri]}` : M.hepsi}</p><small>${rekor.yeni ? `🏆 ${K.rekor}` : K.enIyi(rekor.enIyi)}${g.yatirimlar.length ? ` (${YK.enIyi})` : ''}</small>${g.yatirimlar.length ? `<small>${yalnizIst ? (ist ? YK.vardiya(ist) : YK.vardiyaYok) : ist ? YK.hepsi(ist) : YK.hepsiYok}</small>` : ''}`
      + (YATIRIM.kalici && g.yatirimlar.length ? rekor.rozetYeni ? `<strong class="mroz">${YK.rozet(kat, true)}</strong>` : `<small>${[kat && YK.rozet(kat, false), hedef && YK.rozetHedef(hedef, kat)].filter(Boolean).join(' · ')}</small>` : '')
      + (g.yatirimOlur || bastan ? `<div class="malt">${bastan}${g.yatirimOlur ? `<button data-m="yatirim" class="go">${YK.dugme}</button>` : ''}</div>` : '')
      + `<div class="malt"><button data-m="cik">${K.cik}</button><button data-m="yeni" class="${g.yatirimOlur ? 'yan' : 'go'}">${K.yeni}</button></div>`;
  }

  private yaz(g: GorevMerkezi, c: Cagri, kucuk: boolean): void {
    const d = OLAYLAR[c.olay.tur], ekip = EKIPLER.find((e) => e.hizmet === c.hizmet)!;
    const ust = `<div class="mu"><span>${d.ikon}</span><b>${g.kendi ? '' : `${K.cagri(c.no)}: `}${d.ad}</b><button data-m="dinle" aria-label="${K.dinle}">🔈</button>${g.kendi ? c.evre === 'bitti' ? '' : `<button data-m="cik">✖ ${Y.kapat}</button>` : `<button data-m="cik">${K.cik}</button>`}</div>`;
    const cok = g.cagrilar.length > 1 ? `<div class="mcag">${g.cagrilar.map((x) => {
      const o = OLAYLAR[x.olay.tur], bekler = x !== c && (x.evre === 'ekip' || x.evre === 'yol');
      return `<button data-cagri="${x.no}" class="${x === c ? 'on' : ''}${bekler ? ' bekler' : ''}" aria-pressed="${x === c}" aria-label="${K.cagri(x.no)}: ${o.ad}, ${K.hal[x.evre]}"><span>${o.ikon}</span><small>${x.sonuc ? '⭐'.repeat(x.sonuc.yildiz) : K.hal[x.evre]}</small></button>`;
    }).join('')}</div>` : '';
    const sure = `<div class="mbar" role="img" aria-label="${K.hedef}" title="${K.hedef}"><span>⏱️</span><div><i></i></div></div>`;
    let ic = '';
    if (c.evre === 'ekip') ic = `<p>${c.ihbar}</p><strong>${M.ekipSor}</strong><div class="mek">${EKIPLER.map((e) => `<button data-ekip="${e.hizmet}"><span>${e.ikon}</span><small>${e.ad}</small></button>`).join('')}</div>`;
    else if (c.evre === 'yol') {
      ic = `<p>${c.ihbar}</p><strong>${M.kacEkip}</strong><div class="msay">${Array.from({ length: MERKEZ.enCokEkip }, (_, n) => `<button data-sayi="${n + 1}" class="${c.ekipSayisi === n + 1 ? 'on' : ''}" aria-pressed="${c.ekipSayisi === n + 1}" aria-label="${n + 1} ${ekip.ad}"><b>${n + 1}</b><span>${ekip.ikon.repeat(n + 1)}</span></button>`).join('')}</div>`
        + (kucuk ? `<strong>${M.yolSec}</strong><div class="myol">${([0, 1] as const).map((k) => `<button data-yol="${k}" class="y${k} ${c.rota === c.yollar[k] ? 'on' : ''}" aria-pressed="${c.rota === c.yollar[k]}"><i></i>${K.yol(k + 1)}</button>`).join('')}</div>` : `<small class="mciz">👆 ${g.yolTamam ? M.yolHazir : c.rota!.length > 1 ? M.yolBirak : M.yolCiz}</small>`)
        + `<div class="malt">${kucuk ? '' : `<button data-m="geri" ${c.gecmis.length ? '' : 'disabled'}>${K.geri}</button><button data-m="bastan" ${c.gecmis.length ? '' : 'disabled'}>${K.bastan}</button>`}<button data-m="gonder" class="go${g.eksik ? ' eksik' : ''}">${ekip.ikon} ${K.gonder}</button></div>`;
    } else if (c.evre === 'yolda') ic = `<strong>${ekip.ikon} ${K.yolda(c.giden)}</strong>`;
    else if (c.evre === 'is') ic = `<strong>${ekip.ikon} ${K.is(c.varan)}</strong><span class="mbol"></span><div class="mis"><i></i></div>` + (g.destekOlur() ? `<small>${M.bekler[c.olay.tur] ?? M.azEkip}</small>` : '')
      + `<div class="malt"><button data-m="kamera">${this.kamera ? K.sehir : K.kamera}</button>${g.destekOlur() ? `<button data-m="destek">${K.destek}</button>` : ''}</div>`;
    else if (c.sonuc) {
      const s = c.sonuc, satir = (ok: boolean, ad: string, soz: string, ek: string) => `<li class="${ok ? 'ok' : ''}"><i>${ok ? '⭐' : '☆'}</i><div><b>${ad}</b> <em>${ek}</em><br>${soz}</div></li>`;
      ic = `<div class="myildiz" role="img" aria-label="${K.yildiz(s.yildiz)}">${'⭐'.repeat(s.yildiz)}<span>${'⭐'.repeat(3 - s.yildiz)}</span></div><ul>`
        + satir(s.yol, K.satir.yol, s.yol ? M.yolIyi : M.yolUzun, `${K.sn(s.yolSn)}${s.yol ? '' : ` · 🟦 ${K.sn(s.enHizliSn)}`}`)
        + satir(s.ekip, K.satir.ekip, s.ekip ? M.ekipIyi : s.gonderilen < s.gereken ? M.ekipAz : M.ekipCok, `${s.gonderilen}${s.ekip ? '' : ` → ${s.gereken}`}`)
        + satir(s.sure, K.satir.sure, s.sure ? M.sureIyi : M.sureGec, K.sn(s.sureSn))
        + (s.kazanc >= 1 ? satir(true, neden(s, YK.ikisi, YK.satir, YK.kopru, YK.genis, K.satir.hazir), kazancSoz(s), K.kazanc(s.kazanc)) : '')
        + `</ul>${g.kendi && s.yildiz === 3 ? `<strong>${Y.odul}</strong>` : ''}<div class="malt"><button data-m="devam" class="go">${g.kendi ? Y.tamam : K.devam}</button></div>`;
    }
    this.el.innerHTML = ust + cok + (c.evre === 'bitti' ? '' : sure) + ic;
  }
}
