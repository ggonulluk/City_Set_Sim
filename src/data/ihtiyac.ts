import type { Ihtiyac } from './hizmetler';

/**
 * Not 71: ihtiyaç simgesi olan binaya Gez'de dokununca ne istediği ve ne yapılacağı.
 * Sabit cümleler (sayı yok): seslendirmede kayda uygun.
 */
export const IHTIYAC_ACIKLAMA: Record<Exclude<Ihtiyac, 'paket'> | 'paketUzak' | 'paketAz' | 'paketDolu' | 'yol' | 'patika' | 'ucak', string> = {
  egitim: '🏫 Bu bina okul istiyor. Hizmetler bölümünden yakına bir okul kur',
  saglik: '🩺 Bu bina sağlık ocağı istiyor. Hizmetler bölümünden yakına bir sağlık ocağı kur',
  hastane: '🏥 Bu bina hastane istiyor. Hizmetler bölümünden yakına bir hastane kur',
  guvenlik: '👮 Bu bina karakol istiyor. Hizmetler bölümünden yakına bir karakol kur',
  yangin: '🚒 Bu bina itfaiye istiyor. Hizmetler bölümünden yakına bir itfaiye kur',
  mutluluk: '🌳 Burada oturanlar park istiyor. Yakına bir park kur',
  ekonomi: '🏦 Bu dükkân büyümek için banka istiyor. Yakına banka, postane ya da kargo deposu kur',
  gida: '🍞 Bu ev ekmek istiyor. Yakına market kur. Marketin rafını fırın, fırını da tarla doldurur',
  yakit: '⛽ Bu fabrika yakıt istiyor. Yakına bir benzinci kur',
  tamir: '🔧 Bu dükkân tamirci istiyor. Yakına bir tamirci kur',
  su: '💧 Şehirde su yetmiyor. Bir su kulesi daha kur',
  elektrik: '⚡ Şehirde elektrik yetmiyor. Rüzgâr gülü ya da güneş paneli kur',
  hammadde: '🪨 Fabrikalar ham madde bekliyor. Taş ocağı ya da maden kur',
  mal: '📦 Dükkânlar mal bekliyor. Fabrikalar ham maddeden mal yapar: fabrika ve taş ocağı kur',
  // SORULAR 189: nedeni neyse yalnızca onu çözen iş söylenir (uzak binaya kamyonet eklemek yetmez)
  paketUzak: '🚚 Bu bina paket bekliyor. Kargo kamyonetleri buraya kadar gelemiyor. Yakına bir kargo deposu kur',
  paketAz: '🚚 Bu bina paket bekliyor. Kargo deposunun kamyonetleri yetmiyor. Depoya dokun, kamyonet ekle',
  paketDolu: '🚚 Bu bina paket bekliyor. Kargo deposu dolu, kamyonetleri yetişemiyor. Yakına bir depo daha kur',
  yol: '🛣️ Bu yapı yola bağlı değil, o yüzden çalışmıyor. Araçları var: önüne yol yap, ana yola bağlansın. Adadaysan yolu iskeleye götür, vapur karşıya bağlar',
  ucak: '✈️ Uçak sesi buradakileri biraz rahatsız ediyor. Yakına park koy ya da evleri havalimanından uzağa kur',
  patika: '🛣️ Bu yapı yola bağlı değil, o yüzden çalışmıyor. Önüne yol ya da patika yap. Patika sonunda ana yola çıkmalı. Adadaysan yolu iskeleye götür',
};
