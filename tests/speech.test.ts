import { describe, expect, it } from 'vitest';
import { Speech } from '../src/audio/speech';

describe('seslendirme metni', () => {
  it('emojileri atar, parayı ve yüzdeyi okunur yapar', () => {
    expect(Speech.clean('🎯 Görev tamam: 10 kare yol yap! Ödül 🪙 300')).toBe('Görev tamam: 10 kare yol yap! Ödül 300 altın');
    expect(Speech.clean('Yollar yapılır · 🪙10 / kare')).toBe('Yollar yapılır. kare başına 10 altın');
    expect(Speech.clean('🚶 Yürüyerek %13')).toBe('Yürüyerek yüzde 13');
    expect(Speech.clean('🔒 250 kişi olunca açılır. Şehrini büyüt!')).toBe('Kilitli. 250 kişi olunca açılır. Şehrini büyüt!');
  });

  it('birleşik emojiler ve değiştiriciler iz bırakmaz', () => {
    expect(Speech.clean('🏗️ Ortadaki binalar gizlendi')).toBe('Ortadaki binalar gizlendi');
    expect(Speech.clean('👩‍🚒 İtfaiye geldi 👍🏽')).toBe('İtfaiye geldi');
    expect(Speech.clean('🌳🌳')).toBe('');
  });
});
