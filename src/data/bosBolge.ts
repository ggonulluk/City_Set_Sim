/**
 * Boş kalan bölgeye geri bildirim (Not 59): boyanan karede neden bina çıkmıyor?
 * Arcade'de boyarken bir cümle söylenir ve ilgili talep çubuğu yanıp söner; Sim'de yalnızca
 * sürüklerken kırmızı kareler ve uzun süre boş kalan karelerin üstünde soluk simge.
 */
export type BosNeden = 'yolda' | 'yolUzak' | 'isYok' | 'trafik' | 'vergiYuksek' | 'dukkanBol' | 'fabrikaBol' | 'durgun' | 'refahDusuk' | 'kaynakAz' | 'hizmetUzak';

export const BOS_BOLGE = {
  /** Aynı neden en erken bu kadar saniyede bir söylenir. */
  susSn: 90,
  /** Kare bu kadar oyun saatidir boş ve nedenliyse simge çıkar. */
  simgeSaat: 6,
  /** Simgeler bu kadar karelik hücrelerde birer tane (kalabalık olmasın). */
  hucre: 4,
  /** Sorun görevi: ev talebi bu kadar oyun saati üst üste eksiyse. */
  gorevSaat: 3,
  /** Sorun görevi: bu kadar boş ev karesi varsa ve ev talebi iş yüzünden eksiyse. */
  gorevEnAz: 6,
  /** Ev talebi bu süre (sn) artıda kalırsa görev biter. */
  gorevTut: 10,
  gorevOdul: 400,
};

export const BOS_IKON: Record<BosNeden, string> = {
  yolda: '🚚', yolUzak: '🛣️', isYok: '💼', trafik: '🚗', vergiYuksek: '🪙', dukkanBol: '🏠', fabrikaBol: '🏠', durgun: '🌧️', refahDusuk: '😕', kaynakAz: '💧', hizmetUzak: '🏫',
};

export const BOS_METIN = {
  /** Boyarken söylenen cümle. */
  neden: {
    yolda: '🚚 Aileler sırayla taşınıyor. Bu arsalar onlara yetiyor, biraz bekle',
    yolUzak: '🛣️ Bazı kareler yola uzak. Yol en fazla 3 kare ötede olmalı, yoksa bina çıkmaz',
    isYok: '💼 Yeni evler için iş yok. Biraz dükkân ya da fabrika boya, iş olsun',
    trafik: '🚗 Trafik çok sıkışık, kimse taşınmak istemiyor. Yolları genişlet',
    vergiYuksek: '🪙 Vergi yüksek, insanlar taşınmak istemiyor. Vergiyi biraz azalt',
    dukkanBol: '🏠 Dükkân yeterince var. Önce ev boya, alışverişe gelen olsun',
    fabrikaBol: '🏠 Fabrika yeterince var. Önce ev boya, çalışacak kişi gelsin',
    durgun: '🌧️ Durgun dönemdeyiz, yeni iş yeri açılmıyor. Bu geçici, biraz bekle',
    refahDusuk: '😕 Refah düşük, insanlar taşınmak istemiyor. Refah kartına bak, en düşük parçayı düzelt',
    hizmetUzak: '🏫 Okul ya da sağlık yapısı birçok eve uzak, aileler taşınmak istemiyor. Evlerin yakınına kur',
    kaynakAz: '💧 Su ya da elektrik yetmiyor, insanlar taşınmak istemiyor. Yeni bir kaynak kur',
  } as Record<BosNeden, string>,
  /** Sürüklerken. */
  etiketUzak: '🛣️ Kırmızı kareler yola uzak: orada bina çıkmaz',
  /** Sorun görevi. */
  gorev: 'Evler boş kaldı, çünkü iş yok! Dükkân boya, iş olsun',
};
