import type { HizmetId } from './hizmetler';

/** Yer altı boru görünümü (SORULAR 94, `docs/plan-boru.md`). Yalnızca gösterir: su kuralı `world.supply`da kalır. */
export const BORU = {
  /** Bina en çok bu kadar kare uzaktaki yoldan boru alır; daha uzağa kesik çizgili hat çizilir. */
  uzak: 3,
  /** Damlanın hızı (kare/saniye) ve yolculuğun en kısa, en uzun süresi (saniye). */
  hiz: 4, enAz: 2.5, enCok: 8,
  /** Vardıktan sonra kart kaç saniye kalır. */
  kal: 6,
  /** Boru yarı genişliği (kare): eve giden ince boru, en ince ana boru, bina başına ek (karekökle) ve üst sınır. */
  ev: 0.04, ince: 0.06, ek: 0.012, kalin: 0.19,
  /** Şehrin üstüne inen karartma (0-1): doğrudan çizimde ve son işlemde (renkler doğrusal karışır, daha çok ister). */
  karart: 0.6, karartSon: 0.77,
  /** Kaçak, şikâyet eden binanın borusunda en çok bu kadar kare geride olur. */
  kacakUzak: 6,
};

export type SuYapisi = 'sukulesi' | 'aritma' | 'baraj' | 'yagmurdeposu';
export const SU_YAPISI: Record<SuYapisi, true> = { sukulesi: true, aritma: true, baraj: true, yagmurdeposu: true };
export const suYapisiMi = (id: HizmetId | undefined): id is SuYapisi => !!id && id in SU_YAPISI;

/** Okunan cümleler (sayısız, adsız). */
export const BORU_METIN = {
  acilis: 'Su, yolların altındaki borularla evlere gider. Bir eve dokun, damlayı izle!',
  cikti: {
    sukulesi: 'Damla su kulesinden çıktı, yolun altındaki borudan geçiyor.',
    aritma: 'Damla arıtmada temizlendi, yolun altındaki borudan geçiyor.',
    baraj: 'Damla barajdan çıktı, yolun altındaki borudan geçiyor.',
    yagmurdeposu: 'Damla biriken yağmur suyundan geldi, yolun altındaki borudan geçiyor.',
  } satisfies Record<SuYapisi, string>,
  vardi: 'Damla geldi! Musluğu açınca su akar. Kullanılan su borularla arıtmaya döner.',
  yetmiyor: 'Boru buraya geliyor ama şehrin suyu yetmiyor. Bir su kulesi daha kur.',
  kacak: 'Bir boru sızdırıyor! Kırmızı yanan yeri bul, ona dokun.',
  kaynak: 'Su buradan çıkar, borularla bütün şehre dağılır.',
};

/** Yalnızca ekranda. */
export const BORU_KART = {
  dugme: '🔍 Boruları göster',
  kacakDugme: '🔍 Kaçağı bul',
  kacakBaslik: 'Kaçağı bul',
  baslik: 'Yerin altındaki borular',
  damla: 'Bir damlanın yolculuğu',
  kapat: 'Boru görünümünü kapat',
};
