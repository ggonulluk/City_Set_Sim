import { FOTO, FOTO_KART as K, FOTO_METIN as M } from '../data/foto';
import { T } from '../data/metinler';
import { dosyaIndir, fotoDosyaAdi, veriBlob } from './dosya';
import { ciftYerlesim, type Foto, type FotoAlbum, type YeniFoto } from './foto';

const esc = (t: string) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const alt = (f: YeniFoto) => `${f.uydu ? '🛰️ ' : ''}${esc(f.ad)} · ${esc(f.ay)} ${Number(f.yil)}`;
const resim = (f: YeniFoto) => `<img src="${esc(f.veri)}" alt="${alt(f)}">`;

export interface FotoKartDurum { acik: number | null; sor: boolean; bekleyen: YeniFoto | null;
  /** Yan yana: seciyor = ikinci fotoğraf seçiliyor; yan = seçilen. */
  seciyor?: boolean; yan?: number | null;
  /** Az önce cihaza indirildi: altta cümle durur. */
  indi?: boolean }

/** Saf: kartın içi (test edilir). */
export function fotoHtml(l: readonly Foto[], d: FotoKartDurum): string {
  const bas = `<button class="x" aria-label="${T.secim.kapat}">✖</button><h4>${K.baslik} <small>${K.sayi(l.length)}</small></h4>`;
  const izgara = `<div class="fizgara">${l.map((f) => `<button data-foto="${f.id}">${resim(f)}<small>${esc(f.ay)} ${Number(f.yil)}</small></button>`).join('')}</div>`;
  if (d.bekleyen) return `${bas}<div class="fyeni">${resim(d.bekleyen)}<b>${K.yeni}</b></div><p>${M.dolu}</p>${izgara}<div class="falt"><button data-fyeniyok>${K.yeniVazgec}</button></div>`;
  const f = l.find((x) => x.id === d.acik);
  if (!f) return `${bas}<button class="fcek" data-fcek>📷 ${K.cek}</button>${l.length ? izgara : `<p>${M.bos}</p>`}`;
  const indir = `<button data-findir>⬇️ ${K.indir}</button>`, indi = d.indi ? `<p>${M.iniyor}</p>` : '';
  const yan = l.find((x) => x.id === d.yan);
  if (yan) {
    const s = f.id < yan.id ? [f, yan] : [yan, f], cift = !!f.cift && f.cift === yan.cift; // eski çekilen solda
    return `${bas}<div class="fyan">${s.map((x, n) => `<button data-foto="${x.id}">${resim(x)}${cift ? `<i>${n ? K.sonra : K.once}</i>` : ''}<small>${alt(x)}</small></button>`).join('')}</div>${indi}<div class="falt"><button data-fgeri>▦ ${K.geri}</button>${indir}</div>`;
  }
  if (d.seciyor) return `${bas}<div class="fyeni">${resim(f)}</div><p>${M.sec}</p><div class="fizgara">${l.filter((x) => x.id !== f.id).map((x) => `<button data-fyan="${x.id}">${resim(x)}<small>${esc(x.ay)} ${Number(x.yil)}</small></button>`).join('')}</div><div class="falt"><button data-fvazgec>${K.vazgec}</button></div>`;
  const es = f.cift ? l.find((x) => x.cift === f.cift && x.id !== f.id) : undefined;
  const ok = l.length > 1;
  return `${bas}<div class="fbuyuk">${resim(f)}${ok ? `<button class="fo" data-fgez="-1" aria-label="${K.onceki}">◀</button><button class="fs" data-fgez="1" aria-label="${K.sonraki}">▶</button>` : ''}</div><p>${d.indi ? M.iniyor : `<b>${alt(f)}</b>`}</p>`
    + (d.sor ? `<p>${M.sor}</p><div class="falt"><button data-fvazgec>${K.vazgec}</button><button class="fsil" data-fevet>🗑️ ${K.evet}</button></div>`
      : `<div class="falt dort"><button data-fgeri>▦ ${K.geri}</button>${es ? `<button data-fyan="${es.id}">◧ ${K.cift}</button>` : ok ? `<button data-fsec>◧ ${K.yan}</button>` : ''}${indir}<button data-fsor>🗑️ ${K.sil}</button></div>`);
}

export interface FotoActions { cek(): void; oku(t: string): void; ses(s: 'tik' | 'yik' | 'olmaz' | 'sevinc'): void }

/** Fotoğraflarım kartı, Gez düğmesinin yanındaki seçenekler ve köşede beliren yeni fotoğraf. */
export class FotoKart {
  readonly el = document.createElement('div');
  /** Gez seçenekleri: 📷 ve albüm. */
  readonly secenek = document.createElement('div');
  private kucuk = document.createElement('button');
  private flas = document.createElement('div');
  private d: FotoKartDurum = { acik: null, sor: false, bekleyen: null };
  private kucukCift = false;
  private secenekSaat = 0; private kucukSaat = 0;

  constructor(private root: HTMLElement, private album: FotoAlbum, private a: FotoActions) {
    this.el.className = 'dcard fcard';
    this.secenek.className = 'gezsec';
    this.secenek.innerHTML = `<button data-fcek><span>📷</span><small>${K.cek}</small></button><button data-falbum><span>🖼️</span><small>${K.album}</small></button>`;
    this.kucuk.className = 'fkucuk'; this.kucuk.setAttribute('aria-label', K.album);
    this.flas.className = 'fflas';
    for (const x of [this.el, this.secenek, this.kucuk, this.flas]) { x.hidden = true; root.append(x); }
    this.el.addEventListener('click', (e) => this.tikla(e));
    this.secenek.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest('button');
      if (!b) return;
      this.secenekKapat();
      if ('surus' in b.dataset) return; // bisiklet (SORULAR 222) kendi dinleyicisinde
      if ('fcek' in b.dataset) a.cek(); else this.ac();
    });
    addEventListener('pointerdown', (e) => { if (!this.secenek.hidden && !(e.target as HTMLElement).closest?.('.gezsec, [data-grup="gez"]')) this.secenekKapat(); }, true);
    this.kucuk.addEventListener('click', () => { this.kucuk.hidden = true; const f = this.album.liste[0]; this.ac(f?.id); const es = f && this.kucukCift ? this.album.esi(f) : undefined; if (es) { this.d.yan = es.id; this.ciz(); } });
    // Kart dışarıdan da kapanabilir (Esc, başka kart): bekleyen fotoğraf sonraki açılışta sorulmasın
    new MutationObserver(() => { if (this.el.hidden) { this.d = { acik: null, sor: false, bekleyen: null }; this.el.innerHTML = ''; } }).observe(this.el, { attributes: true, attributeFilter: ['hidden'] });
  }

  ac(id: number | null = null): void {
    this.d = { acik: id, sor: false, bekleyen: null };
    this.goster();
    if (!this.album.liste.length) this.a.oku(M.bos);
  }

  /** Çekilen fotoğrafı albüme koy; doluysa hangisinin gideceğini sor. */
  geldi(f: YeniFoto, soz = M.cekildi): void {
    this.flas.hidden = true; void this.flas.offsetWidth; this.flas.hidden = false;
    window.setTimeout(() => { this.flas.hidden = true; }, 400);
    const s = this.album.ekle(f);
    if (s === 'dolu') { this.d = { acik: null, sor: false, bekleyen: f }; this.goster(); this.a.ses('tik'); this.a.oku(M.dolu); return; }
    if (s === 'yerYok') { this.a.ses('olmaz'); this.a.oku(M.yerYok); this.not(M.yerYok); return; }
    this.a.ses('tik'); this.a.oku(soz);
    this.not('', f);
  }

  /** Çağ geçişi bitti: çift köşede belirir, dokununca yan yana açılır. */
  ciftGeldi(f: Foto): void { this.not('', f, true); }

  /** Gez düğmesine dokununca: seçenekler düğmenin yanında (altta çubuk varsa üstünde) açılır ya da kapanır. */
  secenekAc(dugme: HTMLElement): void {
    if (!this.secenek.hidden) { this.secenekKapat(); return; }
    const r = dugme.getBoundingClientRect(), s = this.secenek.style;
    this.secenek.hidden = false;
    const ustte = this.root.classList.contains('alt-cubuk');
    s.left = ustte ? `${Math.max(8, r.left)}px` : `${r.right + 14}px`;
    s.top = ustte ? 'auto' : `${r.top}px`;
    s.bottom = ustte ? `${innerHeight - r.top + 12}px` : 'auto';
    clearTimeout(this.secenekSaat);
    this.secenekSaat = window.setTimeout(() => this.secenekKapat(), FOTO.secenekSure);
  }
  secenekKapat(): void { clearTimeout(this.secenekSaat); this.secenek.hidden = true; }

  private not(yazi: string, f?: YeniFoto, cift = false): void {
    this.kucukCift = cift;
    this.kucuk.innerHTML = f && cift ? `${resim(f)}<small>${K.cift}</small>` : f ? `${resim(f)}<small>${esc(f.ay)} ${Number(f.yil)}</small>` : `<small>${yazi}</small>`;
    this.kucuk.hidden = true; void this.kucuk.offsetWidth; this.kucuk.hidden = false;
    clearTimeout(this.kucukSaat);
    this.kucukSaat = window.setTimeout(() => { this.kucuk.hidden = true; }, cift ? FOTO.ciftSure : FOTO.kucukSure);
  }
  /** Yalnızca çocuğun cihazına: açık fotoğraf ya da yan yana duran ikili tek resim olarak. */
  private indir(): void {
    const l = this.album.liste, f = l.find((x) => x.id === this.d.acik), yan = l.find((x) => x.id === this.d.yan);
    if (!f) return;
    try {
      if (!yan) dosyaIndir(veriBlob(f.veri), fotoDosyaAdi(f.ad, f.ay, f.yil));
      else {
        const s = f.id < yan.id ? [f, yan] : [yan, f], r = [...this.el.querySelectorAll<HTMLImageElement>('.fyan img')];
        const boy = (i: HTMLImageElement) => ({ w: i.naturalWidth, h: i.naturalHeight }), y = ciftYerlesim(boy(r[0]), boy(r[1]));
        const c = document.createElement('canvas'), x = c.getContext('2d')!;
        c.width = y.en; c.height = y.boy;
        x.fillStyle = '#fffdf4'; x.fillRect(0, 0, y.en, y.boy);
        x.fillStyle = '#24506a'; x.font = `700 17px ${getComputedStyle(this.el).fontFamily}`; x.textAlign = 'center'; x.textBaseline = 'middle';
        y.yer.forEach((k, n) => { x.drawImage(r[n], k.x, 12, k.w, y.h); x.fillText(`${s[n].ad} · ${s[n].ay} ${s[n].yil}`, k.x + k.w / 2, y.boy - 16, k.w); });
        dosyaIndir(veriBlob(c.toDataURL('image/jpeg', 0.85)), fotoDosyaAdi(s[0].ad, s[0].yil, s[1].yil));
      }
      this.a.ses('tik'); this.a.oku(M.iniyor);
    } catch { this.d.indi = false; this.a.ses('olmaz'); }
  }
  private goster(): void { this.ciz(); this.el.hidden = false; this.el.scrollTop = 0; }
  private ciz(): void { this.el.innerHTML = fotoHtml(this.album.liste, this.d); }

  private tikla(e: Event): void {
    const b = (e.target as HTMLElement).closest('button'), v = b?.dataset, d = this.d, l = this.album.liste;
    if (!b || !v) return;
    d.indi = 'findir' in v;
    if (b.classList.contains('x') || 'fyeniyok' in v) { this.el.hidden = true; return; }
    if ('fcek' in v) { this.el.hidden = true; this.a.cek(); return; }
    if (v.foto && d.bekleyen) {
      const s = this.album.ekle(d.bekleyen, Number(v.foto));
      d.bekleyen = null;
      this.a.ses(s === 'tamam' ? 'sevinc' : 'olmaz'); this.a.oku(s === 'tamam' ? M.degisti : M.yerYok);
    } else if (v.foto) { d.acik = Number(v.foto); d.sor = false; d.yan = null; }
    else if ('findir' in v) this.indir();
    else if ('fsec' in v) { d.seciyor = true; this.a.oku(M.sec); }
    else if (v.fyan) { d.yan = Number(v.fyan); d.seciyor = false; }
    else if (v.fgez) { const i = l.findIndex((x) => x.id === d.acik); d.acik = l[(i + Number(v.fgez) + l.length) % l.length].id; d.sor = false; }
    else if ('fsor' in v) { d.sor = true; this.a.oku(M.sor); }
    else if ('fvazgec' in v) d.sor = d.seciyor = false;
    else if ('fevet' in v) { if (this.album.sil(d.acik!)) { this.a.ses('yik'); this.a.oku(M.silindi); } d.acik = null; d.sor = false; }
    else if ('fgeri' in v) d.acik = d.yan = null;
    this.ciz();
  }
}
