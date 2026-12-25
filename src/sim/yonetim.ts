import { CAGRILAR, YONET, type Siddet } from '../data/merkez';
import { OLAYLAR, type OlayTuru } from '../data/olaylar';
import { olayUygun, type Olay } from './events';
import { GorevMerkezi, type Cagri } from './merkez';
import { olayYeri } from './olayYeri';
import { sahneYeri } from './sehirSahne';
import type { Building, World } from './world';

/**
 * Kendi şehrinde “Ekipleri ben yöneteyim” (Görev Merkezi 4. adım): şehrin olağan olaylarından bazıları
 * çocuğun yöneteceği çağrı olur. Aynı anda tek çağrı; ötekiler eskisi gibi kendiliğinden çözülür.
 * Kart kendiliğinden açılmaz. Çocuk bakmazsa ekip kendisi gider, ceza yoktur. Kayda yazılmaz.
 */
export class SehirYonetim extends GorevMerkezi {
  /** Kart açık mı (arayüz yazar). Kapalıyken karar süresi işlemez. */
  acik = false;
  /** Çocuk başka bir işte (öğretici, ders, sürüş): yeni çağrı gelmez. */
  mesgul = false;
  /** Sıradaki çağrıya en az kalan süre ve bakılmayan çağrının beklediği (gerçek sn: ⏩ kısaltmaz). */
  kalan: number;
  private bekledi = 0;
  private yolSurum = -1;
  private sonra: OlayTuru | null = null;

  /** ilk: seçenek az önce açıldı, ilk çağrı olağan olayı beklemeden gelir. */
  constructor(w: World, seed: number, private ilk = false) {
    super(w, seed, true);
    this.kalan = ilk ? YONET.ilk : this.rng.int(YONET.acilis[0], YONET.acilis[1]);
  }

  protected override get yolSinir(): [number, number] { return YONET.yolSn; }

  private get hazirMi(): boolean { return !this.cagri && !this.mesgul && this.kalan <= 0; }

  /**
   * Şehirde olağan bir ekip olayı çıkıyor: vakti geldiyse yerine çağrı gelir (true). Olay sayısı artmaz.
   * Olay yönetilebilen türdense kendi binasında denenir; değilse sıradaki yönetilebilir tür gelir (25 türden yalnızca 4'ü uygun, yoksa çağrı çok seyrek kalırdı).
   */
  al(tur: OlayTuru, b: Building): boolean {
    if (!this.hazirMi || OLAYLAR[tur].komsu || tur === 'kedi') return false;
    return YONET.turler.includes(tur) && tur !== this.sonra ? this.dene(tur, b) : this.sirala();
  }

  /** Karışık sırayla ilk uyan tür; son gelen tür en sona kalır. */
  private sirala(): boolean {
    const t = [...YONET.turler].filter((x) => x !== this.sonra), k = this.rng.int(0, t.length - 1);
    return [...t.slice(k), ...t.slice(0, k), ...(this.sonra ? [this.sonra] : [])].some((x) => this.dene(x));
  }

  private dene(tur: OlayTuru, once?: Building): boolean {
    const w = this.w, ev = w.events, def = OLAYLAR[tur], no = CAGRILAR.findIndex((c) => c.tur === tur), mer = this.merkezler(def.hizmet);
    if (!mer.length || !olayUygun(tur, ev.yas) || def.cagYok?.includes(w.cag)) return false;
    const dolu = new Set(ev.list.map((e) => e.key));
    const evler = [...w.buildings.values()].filter((x) => x.zone && x !== once && !dolu.has(w.idx(x.i, x.j)) && w.roadAccess(x) >= 0 && (!def.bolgeler || def.bolgeler.includes(x.zone as 1 | 2 | 3)));
    for (let n = 0; n < YONET.deneme && (once || evler.length); n++) {
      const b = once ?? evler.splice(this.rng.int(0, evler.length - 1), 1)[0], y = this.yollar(b, mer, tur);
      once = undefined;
      if (!y) continue;
      // Ekipler evin önüne sığsın; köprü, hemzemin geçit, kavşak olmasın
      const son = w.roadAccess(b), o = olayYeri(w, b, son);
      if (!o.bitisik || !sahneYeri(w, { key: w.idx(b.i, b.j), tur } as Olay, (k) => ev.sahneOlur(k), y.enHizli)) continue;
      const c = this.cagriYap(b, no, Math.min(o.dur.length, this.siddetSec()) as Siddet, y, 0);
      c.olay.yonet = true;
      this.ilk = false; this.bekledi = 0; this.sonra = tur; this.yolSurum = w.version.roads;
      ev.cagriHaber(c.olay, b);
      return true;
    }
    return false;
  }

  /** Kart açılıyor. Beklerken yol değiştiyse yollar yeniden bulunur; bulunamazsa ekip kendisi gider (false). */
  ac(): boolean {
    const c = this.cagri, w = this.w;
    if (!c) return false;
    if ((c.evre === 'ekip' || c.evre === 'yol') && this.yolSurum !== w.version.roads) {
      const b = w.buildings.get(c.olay.key), y = b && this.yollar(b, this.merkezler(c.hizmet), c.olay.tur);
      if (!y) { this.devret(); return false; }
      this.yolYaz(c, y);
      this.yolSurum = w.version.roads;
    }
    this.acik = true; this.bekledi = 0; this.version++;
    return true;
  }

  /** Çocuk ilgilenmedi: olağan olaya döner, ekip hemen kendisi çıkar. */
  private devret(): void {
    const c = this.cagri!;
    this.birak();
    this.w.events.devral(c.olay);
  }

  private birak(): void {
    this.cagrilar.length = 0;
    this.cagri = null;
    this.sonuclar.length = 0;
    this.acik = false;
    this.kalan = this.rng.int(YONET.ara[0], YONET.ara[1]);
    this.version++;
  }

  override devam(): void { if (this.cagri?.evre === 'bitti') this.birak(); }

  /** Seçenek kapandı ya da çağrının yeri yıkıldı. */
  kapat(): void {
    const c = this.cagri;
    if (!c) return;
    if (c.evre === 'ekip' || c.evre === 'yol') { this.devret(); return; }
    this.w.events.cikar(c.olay);
    this.sahneler = this.sahneler.filter((x) => x !== c);
    this.birak();
  }

  protected override bittiOnce(c: Cagri): void {
    const w = this.w;
    if (c.sonuc!.yildiz === 3) w.sevincEkle(c.olay.i, c.olay.j);
    w.events.cozuldu(c.olay, !this.acik);
  }

  override step(dt: number, varanlar: number[]): void {
    const w = this.w, sn = dt / Math.max(1, w.hiz);
    if (this.kalan > 0) this.kalan -= sn;
    let c = this.cagri;
    if (c && (!w.buildings.has(c.olay.key) || (c.evre !== 'bitti' && !w.roads[c.son]))) { this.kapat(); c = this.cagri; }
    if (c && !this.acik) {
      if (c.evre === 'bitti') this.devam();
      else if ((c.evre === 'ekip' || c.evre === 'yol') && (this.bekledi += sn) >= YONET.sabir) this.devret();
    }
    if (this.ilk && this.hazirMi && w.events.sakin <= 0) {
      if (!this.sirala()) this.kalan = YONET.tekrar;
    }
    super.step(dt, varanlar);
  }

  /** Kart kapalıyken karar bekleyen çağrının süresi durur. */
  protected override sureIsler(c: Cagri): boolean { return this.acik || (c.evre !== 'ekip' && c.evre !== 'yol'); }
}
