"""Seslendirme listesini Excel'e çevirir: docs/seslendirme/konusmalar.xlsx
Önce `npm run konusma` (CSV'yi yeniler), sonra: python3 scripts/konusma-excel.py
Gerekli: pip install openpyxl
Yalnızca kaydı eksik olanlar: python3 scripts/konusma-excel.py --eksik → konusmalar-eksik.xlsx
Yalnızca yeni geliştirmenin eksikleri (daha önce verilmemiş): python3 scripts/konusma-excel.py --yeni not74
  → konusmalar-yeni-not74.xlsx; verilen satırlar verilen.txt'ye eklenir (bir sonraki --yeni onları atlar).
Toplu (Not 81): python3 scripts/konusma-excel.py --toplu <etiket> → konusmalar-toplu-<etiket>.xlsx:
  kaydı eksik olan her şey + yeniden.txt'de o etiketli yeniden okunacak kayıtlar (Neden sütunuyla).
Numaralı paket (Not 99): python3 scripts/konusma-excel.py --paket → konusmalar-paket-NN.xlsx
  NN docs/seslendirme/paket.txt'de. Açık paket, sesler entegre edilene kadar aynı numarayla yenilenir
  (kaydı eksikler + yeniden.txt'de 'paket' etiketliler). Sesler entegre edilince:
  python3 scripts/konusma-excel.py --paket-kapat → numara bir artar; sonraki metinler yeni pakete gider.
Paket kayda verildi, sesler daha gelmedi: python3 scripts/konusma-excel.py --paket-gonder → satırları gonderilen.txt'ye
  yazar ve numarayı artırır; giden cümleler yeni pakete girmez. Sesler entegre edilince --paket-geldi (gonderilen.txt boşalır).
"""
import csv
import re
import os
import sys
from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.worksheet.table import Table, TableStyleInfo

KOK = 'docs/seslendirme/'
TON = {
    'rehber': 'Rehber: sıcak, sakin, çocuğa anlatan ses',
    'haber': 'Haber spikeri: neşeli, canlı, kısa haber sesi',
}
# Yaşayan şehir: ses cinsiyeti (kadın/erkek karma). Varsayılan konuşmacıya göre; özel durumlar koddaki yere göre.
SES = {'rehber': 'Kadın', 'haber': 'Erkek'}
SES_OZEL = [
    (r'^takvim\.TAKVIM\.0\.anlar\.1', 'Kadın + erkek birlikte (coşkulu)'),
    (r'^takvim\.ARMAGAN', 'Kadın'),
    # İsimli komşular: her biri kendi sesiyle (rehber ve spikerden farklı bir ses seç, hep aynı kalsın)
    (r'^komsular\.KOMSULAR\.0\.', 'Erkek (Hasan Usta)'),
    (r'^komsular\.KOMSULAR\.1\.', 'Kadın (Elif Öğretmen)'),
    (r'^komsular\.KOMSULAR\.2\.', 'Erkek, yaşlı (Ali Amca)'),
    (r'^komsular\.KOMSULAR\.3\.', 'Kadın, genç (Zeynep)'),
    (r'^komsular\.KOMSULAR\.4\.', 'Kadın, yaşlı (Fatma Nine)'),
]
TON_OZEL = [
    (r'^takvim\.TAKVIM\.3\.', '10 Kasım: ağırbaşlı, sakin, sıcak; neşeli değil'),
    (r'^komsular\.KOMSULAR\.0\.', 'Fırıncı Hasan Usta: güler yüzlü, tok sesli usta'),
    (r'^komsular\.KOMSULAR\.1\.', 'Elif Öğretmen: tatlı, sabırlı öğretmen'),
    (r'^komsular\.KOMSULAR\.2\.', 'Çiftçi Ali Amca: yavaş, babacan köylü amca'),
    (r'^komsular\.KOMSULAR\.3\.', 'İtfaiyeci Zeynep: enerjik, güven veren'),
    (r'^komsular\.KOMSULAR\.4\.', 'Fatma Nine: şefkatli, ağır konuşan nine'),
]
def ton(r):
    for desen, deger in TON_OZEL:
        if re.match(desen, r['yer']): return deger
    return TON.get(r['konusmaci'], '')
def ses(r):
    for desen, deger in SES_OZEL:
        if re.match(desen, r['yer']): return deger
    return SES.get(r['konusmaci'], '')

PAKET_DOSYA = KOK + 'paket.txt'
def paket_no():
    for l in open(PAKET_DOSYA, encoding='utf-8'):
        l = l.strip()
        if l and not l.startswith('#'):
            return int(l)
    return 1
GONDERILEN = KOK + 'gonderilen.txt'
gonderilen = {l.strip() for l in open(GONDERILEN, encoding='utf-8') if l.strip() and not l.startswith('#')} if os.path.exists(GONDERILEN) else set()
def gonderilen_yaz(adlar):
    with open(GONDERILEN, 'w', encoding='utf-8') as f:
        f.write('# Kayda verilmiş, sesi beklenen satırların dosya adları (--paket-gonder yazar, --paket-geldi boşaltır).\n')
        f.writelines(a + '\n' for a in sorted(adlar))
if '--paket-geldi' in sys.argv:
    gonderilen_yaz(set())
    print(f'{len(gonderilen)} satır düştü.')
    sys.exit(0)
if '--paket-gonder' in sys.argv:
    from openpyxl import load_workbook
    ws = load_workbook(f'{KOK}konusmalar-paket-{paket_no():02d}.xlsx')['Seslendirme']
    gonderilen_yaz(gonderilen | {r[1] for r in ws.iter_rows(min_row=2, values_only=True) if r[1]})
if '--paket-kapat' in sys.argv or '--paket-gonder' in sys.argv:
    n = paket_no()
    with open(PAKET_DOSYA, 'w', encoding='utf-8') as f:
        f.write('# Açık seslendirme paketinin numarası (Not 99). Sesler entegre edilince --paket-kapat artırır.\n')
        f.write(f'{n + 1}\n')
    print(f'Paket {n:02d} kapandı; açık paket artık {n + 1:02d}.')
    sys.exit(0)
PAKET = f'paket-{paket_no():02d}' if '--paket' in sys.argv else None

with open(KOK + 'konusmalar.csv', encoding='utf-8-sig') as f:
    satirlar = list(csv.DictReader(f))
EKSIK = '--eksik' in sys.argv
TOPLU = PAKET or (sys.argv[sys.argv.index('--toplu') + 1] if '--toplu' in sys.argv else None)
YENI = sys.argv[sys.argv.index('--yeni') + 1] if '--yeni' in sys.argv else None
VERILEN = KOK + 'verilen.txt'
verilen = {l.strip() for l in open(VERILEN, encoding='utf-8')} if YENI and os.path.exists(VERILEN) else set()
NEDEN = {}
if TOPLU:
    yeniden = {}
    for l in open(KOK + 'yeniden.txt', encoding='utf-8'):
        l = l.strip()
        if l and not l.startswith('#'):
            parca = [x.strip() for x in l.split('|')]
            etiket = parca[2] if len(parca) > 2 and parca[2] else 'not81'
            if etiket == TOPLU or (PAKET and etiket == 'paket'):
                yeniden[parca[0]] = (parca[1] if len(parca) > 1 else '') or 'Yeniden oku'
    bulunan = set()
    secili = []
    for r in satirlar:
        yerler = set(r['yer'].split())
        hit = yerler & set(yeniden)
        if hit:
            bulunan |= hit
            NEDEN[r['dosya']] = 'Yeniden: ' + yeniden[sorted(hit)[0]]
            secili.append(r)
        elif r['durum'] != 'kayitli':
            NEDEN[r['dosya']] = 'Kaydı yok'
            secili.append(r)
    for y in sorted(set(yeniden) - bulunan):
        print('UYARI: yeniden.txt satırı bulunamadı:', y)
    if PAKET:
        secili = [r for r in secili if r['dosya'] not in gonderilen]
    # Önce yeniden okunacaklar, sonra eksikler
    satirlar = sorted(secili, key=lambda r: not NEDEN[r['dosya']].startswith('Yeniden'))
elif EKSIK or YENI:
    satirlar = [r for r in satirlar if r['durum'] != 'kayitli']
if YENI:
    # Dosya adının sonundaki iz (_abc123.mp3) metinle değişir: metni değişen satır yeniden verilir
    satirlar = [r for r in satirlar if r['dosya'] not in verilen]
CIKTI = f'konusmalar-{PAKET}.xlsx' if PAKET else f'konusmalar-toplu-{TOPLU}.xlsx' if TOPLU else f'konusmalar-yeni-{YENI}.xlsx' if YENI else 'konusmalar-eksik.xlsx' if EKSIK else 'konusmalar.xlsx'
degisken = [l.strip() for l in open(KOK + 'degisken.txt', encoding='utf-8') if l.strip() and not l.startswith('#')]

wb = Workbook()
bas = Font(bold=True, color='FFFFFF')
dolgu = PatternFill('solid', fgColor='24506A')
sar = Alignment(wrap_text=True, vertical='top')

ws = wb.active
ws.title = 'Seslendirme'
basliklar = ['Sıra', 'Dosya adı (aynen)', 'Okunacak metin', 'Konuşmacı', 'Ses', 'Ton', 'Durum', 'Kelime', 'Koddaki yeri']
if TOPLU:
    basliklar.append('Neden')
ws.append(basliklar)
for n, r in enumerate(satirlar, 1):
    ws.append([n, r['dosya'], r['metin'], r['konusmaci'], ses(r), ton(r), r['durum'], len(r['metin'].split()), r['yer']] + ([NEDEN[r['dosya']]] if TOPLU else []))
SON = 'J' if TOPLU else 'I'
for col, w in zip('ABCDEFGHIJ', [6, 52, 70, 11, 16, 34, 9, 8, 50, 42]):
    ws.column_dimensions[col].width = w
for row in ws.iter_rows(min_row=2):
    for c in row:
        c.alignment = sar
ws.freeze_panes = 'C2'
t = Table(displayName='Seslendirme', ref=f'A1:{SON}{len(satirlar) + 1}')
t.tableStyleInfo = TableStyleInfo(name='TableStyleMedium2', showRowStripes=True)
ws.add_table(t)

nas = wb.create_sheet('Nasıl')
yonerge = [
    ['Seslendirme yönergesi'],
    [''],
    ['1', 'Her satırdaki "Okunacak metin" bir ses dosyasıdır. Dosyayı "Dosya adı" sütunundaki adla, harfi harfine aynı kaydet.'],
    ['2', 'Adın sonundaki 6 harf (ör. _fx3rfe) cümlenin parmak izidir: değiştirme. Oyun dosyayı bununla bulur.'],
    ['3', 'Biçim: mp3 (ogg, m4a, wav da olur; uzantı değişebilir, ad aynı kalmalı). Mono, 44.1 ya da 48 kHz, 96-128 kbps.'],
    ['4', 'Başta ve sonda en çok 0,2 saniye sessizlik bırak. Metni olduğu gibi oku; kelime ekleme ya da çıkarma.'],
    ['5', 'İki ses var: "rehber" (oyunun anlatıcısı) ve "haber" (haber spikeri). Her biri hep aynı ses olsun. "Ses" sütunu hangi sesle okunacağını söyler (Kadın, Erkek ya da ikisi birlikte). Komşuların (Hasan Usta, Elif Öğretmen, Ali Amca, Zeynep, Fatma Nine) her biri için rehberden ve spikerden farklı bir ses seç; o komşunun bütün satırlarında aynı sesi kullan. "Ton" sütunu karakteri anlatır.'],
    ['6', 'Hepsini birden yapmak gerekmez: kaydı olmayan cümleyi oyun tarayıcı sesiyle okur.'],
    ['7', 'Dosyaları bir klasörde topla (ya da zip yap) ve ver; oyuna ben koyarım.'],
    ['8', 'Kullandığın ses servisinin, üretilen sesin yayımlanan bir oyunda kullanılmasına izin verdiğini kontrol et.'],
    ['9', '"Kayda uygun değil" sayfasındaki metinler sayı ya da ad içerir; kayıt yapılmaz.'],
]
if TOPLU:
    yonerge += [
        ['10', '"Neden" sütunu "Yeniden" olan satırların sesi oyunda var ama kötü çıkmış. Aynı dosya adıyla yeniden kaydet; yenisi eskinin üstüne yazılır.'],
        ['11', 'Tek kelimelik adlarda (İtfaiye, Lise, Park...) ses servisine "Türkçe, Türkiye Türkçesi telaffuzuyla oku" yönergesi ver. Gerekirse bir cümle içinde okutup ("Bu bir lise.") yalnızca adı kesip kaydet.'],
    ]
for r in yonerge:
    nas.append(r)
nas['A1'].font = Font(bold=True, size=14)
nas.column_dimensions['A'].width = 4
nas.column_dimensions['B'].width = 110
for row in nas.iter_rows(min_row=3):
    for c in row:
        c.alignment = sar

dg = wb.create_sheet('Kayda uygun değil')
dg.append(['Koddaki yeri (sayı ya da ad içeren metin)'])
for y in degisken:
    dg.append([y])
dg.column_dimensions['A'].width = 60

for s in (ws, dg):
    for c in s[1]:
        c.font, c.fill = bas, dolgu

wb.move_sheet('Nasıl', offset=-1)
wb.active = 0
wb.save(KOK + CIKTI)
print(f'{len(satirlar)} satır → {KOK}{CIKTI}')
if YENI and satirlar:
    with open(VERILEN, 'a', encoding='utf-8') as f:
        for r in satirlar:
            f.write(r['dosya'] + '\n')
