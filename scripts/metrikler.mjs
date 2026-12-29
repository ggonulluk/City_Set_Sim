// Bina metrikleri: hangi bina ne sağlıyor, neyi etkiliyor. Oyunun kendi verisinden docs/METRIKLER-BINALAR.md dosyasını yazar.
// Denge sayıları değişince çalıştır: npm run metrikler
import { createServer } from 'vite';
import { writeFileSync } from 'node:fs';

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
try {
  const al = (m) => server.ssrLoadModule(`/src/data/${m}.ts`);
  const H = await al('hizmetler'), E = await al('ekonomi'), B = await al('binalar'), U = await al('ekonomiUsta'), D = await al('refah');
  const { HIZMETLER, HIZMET_SIRASI, IHTIYACLAR, IHTIYAC_BILGI, KAPSAM_BILGI, TUKETIM, YETERLI } = H, { HIZMET_FIYAT, TURIZM, EKONOMI, kilitNufus } = E;
  const s = (n) => (Math.round(n * 10) / 10).toLocaleString('tr-TR'), im = (n) => (n > 0 ? '+' : n < 0 ? '−' : '') + s(Math.abs(n));
  const yap = { 1: 'Ev', 2: 'Dükkân', 3: 'Fabrika' };
  // Bir ihtiyacı hangi yapı hangi seviye için ister (IHTIYACLAR'dan)
  const isteyen = (n) => [1, 2, 3].map((z) => { const l = [2, 3].filter((x) => IHTIYACLAR[z][x].includes(n)); return l.length ? `${yap[z]} ${l.join(' ve ')}` : ''; }).filter(Boolean).join(', ');
  const URUN = { su: 'su', elektrik: 'elektrik', bugday: 'buğday', ekmek: 'ekmek', hammadde: 'ham madde', sut: 'süt', meyve: 'meyve', balik: 'balık' };
  // Koddaki özel etkiler (veri dosyalarındaki alanlardan okunamayanlar)
  const OZEL = {
    belediye: 'Kredi almak ve otobüs hattı kurmak için gerekir; belediye otobüslerinin bir kısmı bedava olur',
    kargo: '14 kare çevreye paket dağıtır (Dükkân 3 paket ister); paket başına 2 🪙 gelir, kamyonet başına 40 🪙 bakım',
    otogar: 'Şehir dışına yol varsa ev isteği +0,05, dükkân isteği +0,08',
    liman: 'Uğrayan gemi başına 160 🪙, dükkânlara mal; dışarı satışta en ucuz taşıma',
    trenGari: 'Dışarı bağlı hatta turist getirir; dışarı satışta ucuz taşıma',
    haydarpasa: 'Önüne ray gelirse trenler durur',
    havalimani: 'Ayda 4 uçuş × 70 🪙; turizm geliri ×1,3; yakın evlerin mutluluğu azalır',
    otel: 'Dolu otel turizmi en çok %25 artırır (oda sınırı 75 turist); en çok 3 otel dolar, her biri ayrı bir gezilecek yer ister',
    pazar: 'Ayda 45 🪙 + şehirde üretilen her taze ürün için 20 🪙; yakında 60 kişi oturuyorsa tam',
    geridonusum: 'Doğa puanının beşte biri: 14 kare içindeki evlerin atığını toplar',
    ambar: 'Yazın artan buğdayı kışa saklar',
    baraj: 'Usta Başkan’da kışın dolar, yazın verir; kurak yılda azalır',
    yagmurdeposu: 'Usta Başkan’da çevredeki çatılar kadar toplar; su baskınını azaltır',
    sukulesi: 'Usta Başkan’da yer altı suyu yalnızca 3 kuleye yeter',
    aritma: 'Usta Başkan’da yazın dere azalınca yarıya iner',
    stadyum: 'Maç akşamı trafik; takımın sahası',
    teknoloji: 'Uydu projesi (3 aşama, her biri 2.000 🪙)',
    firlatma: 'Uyduyu fırlatır',
    santral: 'Kirli elektrik: doğa puanını düşürür',
    tarla: 'Köy dışında yarım ürün; çölde yarım ürün; kışın az',
    ciftlik: 'Köy dışında yarım ürün', bahce: 'Köy dışında yarım ürün',
    tasocagi: 'Yakınında kayalık yoksa yarım ürün', maden: 'Dağdaki kayalığa kurulur',
  };
  const tam = 1 + U.EKONOMI_USTA.yenileme.oran;
  const refah = (id, h, f) => [
    h.kapsam.mutluluk ? 'Mutluluk' : '', h.eglence || h.turistik ? 'Eğlence çeşidi' : '', f.turizm ? 'Turizm' : '', h.uretim ? 'Su ve elektrik' : '',
    h.zincir && ['sut', 'meyve', 'balik'].some((k) => h.zincir[k]) ? 'Sofra' : '',
    ['park', 'geridonusum', 'ruzgar', 'gunes'].includes(id) ? 'Doğa' : '', h.gurultu ? '**−Gürültü**' : '',
  ].filter(Boolean).join(', ');
  const satir = (id) => {
    const h = HIZMETLER[id], f = HIZMET_FIYAT[id], t = (f.turizm ?? 0) * TURIZM.gelirCarpan;
    const kapsam = Object.entries(h.kapsam).map(([k, [r, g]]) => `${KAPSAM_BILGI[k].ad} (${r} kare, ${s(g)})`), uret = Object.entries({ ...h.uretim, ...h.zincir }).map(([k, n]) => `${s(n)} ${URUN[k] ?? k}`);
    const buyutur = [...new Set([...Object.keys(h.kapsam), ...Object.keys(h.uretim ?? {}), ...(h.zincir?.hammadde ? ['hammadde', 'mal'] : []), ...(id === 'firin' || id === 'tarla' ? ['gida'] : []), ...(id === 'kargo' ? ['paket'] : [])])]
      .map((k) => [k, isteyen(k)]).filter(([, x]) => x).map(([k, x]) => `${IHTIYAC_BILGI[k].ad} → ${x}`);
    return `| ${h.ikon} ${h.ad} | ${s(f.fiyat)} | ${s(f.bakim)} | ${t ? s(t) : ''} | ${im(t - f.bakim)} / ${im(t - f.bakim * tam)} | ${h.calisan} | ${kilitNufus('hizmet', id) || ''} | ${[...kapsam, ...uret].join('; ')} | ${buyutur.join('; ')} | ${refah(id, h, f)} | ${OZEL[id] ?? ''} |`;
  };
  const GRUP = [
    ['Eğitim, sağlık, güvenlik', ['okul', 'lise', 'universite', 'kutuphane', 'saglikOcagi', 'hastane', 'polis', 'itfaiye']],
    ['Su ve elektrik', ['sukulesi', 'aritma', 'baraj', 'yagmurdeposu', 'ruzgar', 'gunes', 'santral', 'geridonusum']],
    ['Üretim ve ekmek', ['tarla', 'ambar', 'firin', 'market', 'ciftlik', 'bahce', 'balikci', 'tasocagi', 'maden']],
    ['Yönetim, ekonomi, ulaşım', ['belediye', 'banka', 'postane', 'kargo', 'pazar', 'otel', 'benzinci', 'tamirci', 'otogar', 'liman', 'trenGari', 'havalimani', 'teknoloji', 'firlatma']],
    ['Mahalle ve eğlence', ['park', 'cami', 'kilise', 'barinak', 'dondurma', 'lokanta', 'sinema', 'basketbol', 'tenis', 'havuz', 'avm', 'konser', 'lunapark', 'stadyum', 'kayak', 'restoran']],
  ];
  const konan = new Set(GRUP.flatMap(([, l]) => l)), turistik = Object.keys(HIZMETLER).filter((id) => !konan.has(id) && !HIZMETLER[id].harita && HIZMETLER[id].turistik), harita = Object.keys(HIZMETLER).filter((id) => HIZMETLER[id].harita);
  GRUP.push(['Turistik yapılar', turistik], ['Yalnızca bir şehir haritasında', harita.filter((id) => !konan.has(id))]);
  const eksik = Object.keys(HIZMETLER).filter((id) => !GRUP.some(([, l]) => l.includes(id)));
  if (eksik.length) throw new Error(`Gruba girmeyen yapı: ${eksik.join(', ')}`);

  const V = EKONOMI.vergi, kendi = 1 - U.EKONOMI_USTA.devlet.pay;
  const bolge = [1, 2, 3].flatMap((z) => B.BINALAR[z].map((b, l) => {
    const n = b.kapasite, T = TUKETIM[z];
    const gel = z === 1 ? n * V.calisan : n * (z === 2 ? V.ticaret : V.sanayi) + (z === 2 ? n * V.musteri * V.alisveris : 0);
    return `| ${yap[z]} ${l + 1} | ${n} ${z === 1 ? 'kişi' : 'iş'} | ${s(gel)} | ${s(gel * kendi)} | ${s(n * T.su)} / ${s(n * T.elektrik)} | ${l ? IHTIYACLAR[z][l + 1].map((x) => IHTIYAC_BILGI[x].ad).join(', ') : 'yol (en çok 3 kare)'} |`;
  }));

  const out = `# Bina metrikleri: hangi bina ne sağlıyor?

**Bu dosya elle yazılmaz.** Oyunun kendi verisinden çıkar; denge sayıları değişince \`npm run metrikler\` yeniler. Neyin neyi etkilediği: [METRIKLER.md](METRIKLER.md).

## Evler, dükkânlar, fabrikalar
Vergi, normal vergi kademesinde ve bir aydadır. Evde herkesin işi olduğu, iş yerinde bütün işlerin dolduğu, dükkânda yeterli müşteri bulunduğu varsayılır. Gerçek ekonomide şehrin kendi vergisinin %${s(U.EKONOMI_USTA.devlet.pay * 100)}’i devlet payıyla yer değiştirir; o sütun olağan dönem içindir ve fabrikada dışarı satış farkını içermez.

| Yapı ve seviye | Kaç | Aylık vergi (basit) | Aylık vergi (gerçek) | Su / elektrik | Bu seviye için gereken |
|---|---|---|---|---|---|
${bolge.join('\n')}

İhtiyacın “yeterli” sayılması için kapsam gücü en az ${YETERLI.toLocaleString('tr-TR')} olmalı. Hizmet bekleyen her ev, refahın “Hizmetler” parçasını düşürür.

## Hizmet yapıları
- **Kapsam (kare, güç):** en uzak etki ve yapının yanındaki güç.
- **Turizm:** aynı türden ilk yapının aylık geliri. İkincisi yarısını, üçüncüsü üçte birini getirir; her farklı tür toplamı %${s(TURIZM.cesitBonus * 100)} artırır (en çok %${s(TURIZM.enCokBonus * 100)}). Şehir dışına bağlantı yoksa sıfırdır.
- **Ayda net (küçük / büyük):** turizm − bakım. Büyük şehirde (${s(U.EKONOMI_USTA.yenileme.son)} kişi ve üstü, gerçek ekonomi) bakıma %${s(U.EKONOMI_USTA.yenileme.oran * 100)} yenileme payı eklenir. Özel gelirler (pazar, liman, uçuş, paket), çeşit artışı ve çalışan vergisi bu sayıda yoktur.
- **Büyütür:** bu ihtiyacı isteyen yapı ve ulaşacağı seviye.
- **Refah:** etkilediği refah parçaları.
${GRUP.map(([ad, l]) => `
### ${ad}
| Yapı | Fiyat | Bakım | Turizm | Ayda net (küçük / büyük) | Çalışan | Açılır (kişi) | Sağladığı | Büyütür | Refah | Özel etki |
|---|---|---|---|---|---|---|---|---|---|---|
${l.sort((a, b) => HIZMET_SIRASI.indexOf(a) - HIZMET_SIRASI.indexOf(b)).map(satir).join('\n')}`).join('\n')}

## Refah parçaları
| Parça | En çok | Nasıl artar |
|---|---|---|
${D.REFAH_SIRASI.map((id) => `| ${D.REFAH_PARCA[id].ikon} ${D.REFAH_PARCA[id].ad} | ${D.REFAH_PARCA[id].enCok} | ${D.REFAH_PARCA[id].ogut} |`).join('\n')}
`;
  writeFileSync('docs/METRIKLER-BINALAR.md', out);
  console.log(`Bina: ${Object.keys(HIZMETLER).length} hizmet yazıldı → docs/METRIKLER-BINALAR.md`);
} finally { await server.close(); }
