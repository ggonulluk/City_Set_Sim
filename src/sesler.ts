/** Dinleme sayfası (sesler.html): sesleri tek tek çalar, beğenileni ayırır. Oyunun kendi ses motorunu kullanır. */
import { SoundEngine, type AnlikSes, type Efekt, type SurekliSes } from './audio/sound';
import { VARSAYILAN_SES } from './data/ses';
import { SES_GRUP, SES_SATIRLARI, sesOzet, type SesGrup, type SesOy, type SesSatir } from './data/sesListesi';

const YER = 'minik-sehir:ses-oy-2';
const oku = (): { oy: Record<string, SesOy>; not: string } => { try { const v = JSON.parse(localStorage.getItem(YER) ?? ''); return { oy: v.oy ?? {}, not: String(v.not ?? '') }; } catch { return { oy: {}, not: '' }; } };
const durum = oku();
const yaz = () => { try { localStorage.setItem(YER, JSON.stringify(durum)); } catch { /* gizli sekme */ } };
const motor = new SoundEngine(VARSAYILAN_SES);
const kok = document.getElementById('liste')!, cubuk = document.getElementById('duzey') as HTMLElement, ozet = document.getElementById('ozet') as HTMLTextAreaElement, not = document.getElementById('not') as HTMLTextAreaElement, bilgi = document.getElementById('bilgi')!;

let calan: SesSatir | null = null, bitis = 0, zamanlar: number[] = [];
function dur(): void {
  zamanlar.forEach(clearTimeout); zamanlar = [];
  motor.kes(); calan = null; ciz();
}
function cal(s: SesSatir): void {
  motor.unlock();
  dur();
  calan = s;
  const basla = () => {
    if (calan !== s) return;
    if (!motor.ready || !motor.kayitlarIndi) { zamanlar.push(window.setTimeout(basla, 60)); return; }
    const ad = s.id.replace(/^[ae]-/, '');
    if (s.tur === 'surekli') bitis = performance.now() + s.sn! * 1000;
    else if (s.tur === 'anlik') { for (let k = 0; k < s.kez!; k++) zamanlar.push(window.setTimeout(() => motor.anlik(ad as AnlikSes), k * s.ara! * 1000)); bitis = performance.now() + Math.max(4.5, s.kez! * s.ara!) * 1000; }
    else { motor.play(ad as Efekt); bitis = performance.now() + (ad === 'anma' || ad === 'roket' ? 10000 : 2600); }
  };
  bitis = Infinity;
  // Kayıtlı sesler (çocuk, zil, sevinç) ilk dokunuşta iner
  zamanlar.push(window.setTimeout(basla, motor.ready ? 30 : 900));
  ciz();
}
function ciz(): void {
  kok.innerHTML = (Object.keys(SES_GRUP) as SesGrup[]).map((g) => `<h2>${SES_GRUP[g]}</h2>` + SES_SATIRLARI.filter((s) => s.grup === g).map((s) => {
    const o = durum.oy[s.id] ?? {}, c = calan === s;
    return `<div class="s ${c ? 'calan' : ''}" data-id="${s.id}"><button class="cal" data-is="cal" aria-label="${s.ad}: ${c ? 'durdur' : 'dinle'}">${c ? '⏹' : '▶'}</button><div class="ad"><b>${s.ikon} ${s.ad}</b><small>${s.ne}</small></div>`
      + `<div class="oy"><button data-is="iyi" aria-pressed="${o.oy === 'iyi'}" aria-label="${s.ad} kalsın">👍</button><button data-is="kotu" aria-pressed="${o.oy === 'kotu'}" aria-label="${s.ad} değişsin">👎</button><button data-is="telefon" aria-pressed="${!!o.telefon}" aria-label="${s.ad} telefona benziyor">📱</button></div></div>`;
  }).join('')).join('');
  ozet.value = sesOzet(durum.oy, durum.not);
}
kok.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest('button'), id = b?.closest<HTMLElement>('.s')?.dataset.id, s = SES_SATIRLARI.find((x) => x.id === id);
  if (!b || !s) return;
  const is = b.dataset.is, o = (durum.oy[s.id] ??= {});
  if (is === 'cal') { if (calan === s) dur(); else cal(s); return; }
  if (is === 'telefon') o.telefon = !o.telefon; else o.oy = o.oy === is ? undefined : (is as 'iyi' | 'kotu');
  yaz(); ciz();
});
not.value = durum.not;
not.addEventListener('input', () => { durum.not = not.value; yaz(); ozet.value = sesOzet(durum.oy, durum.not); });
document.getElementById('kopyala')!.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(ozet.value); bilgi.textContent = 'Kopyalandı. Sohbete yapıştırabilirsin.'; }
  catch { ozet.focus(); ozet.select(); bilgi.textContent = 'Metin seçildi: kopyala ve sohbete yapıştır.'; }
});
document.addEventListener('visibilitychange', () => { if (document.hidden && calan) dur(); });
(function kare(): void {
  const s = calan as SesSatir | null;
  if (s) {
    if (s.tur === 'surekli' && bitis !== Infinity) motor.surekli(s.id as SurekliSes);
    if (performance.now() > bitis) dur();
  }
  cubuk.style.transform = `scaleX(${calan ? Math.min(1, Math.sqrt(motor.duzey()) * 1.4) : 0})`;
  requestAnimationFrame(kare);
})();
ciz();
