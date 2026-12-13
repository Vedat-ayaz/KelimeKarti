import { fitFontSize } from '../utils/fitFontSize';

describe('fitFontSize', () => {
  it('kısa kelimeyi en büyük boyutta gösterir', () => {
    expect(fitFontSize('ice', 300, 80, 24)).toBe(80);
  });

  it('uzun kelimeyi bölünmeyecek kadar küçültür', () => {
    const size = fitFontSize('responsibility', 306, 80, 24);
    expect(size).toBeLessThan(52);
    expect(size).toBeGreaterThan(36);
  });

  it('cümlede yalnızca en uzun kelimeye bakar', () => {
    expect(fitFontSize('look forward to it', 306, 52, 24)).toBe(52);
  });

  it('alt sınırın altına inmez', () => {
    expect(fitFontSize('a'.repeat(100), 306, 80, 24)).toBe(24);
  });
});
