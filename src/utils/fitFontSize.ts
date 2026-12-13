// adjustsFontSizeToFit iOS'ta güvenilir değil ve uzun kelimeyi ortadan bölüyor;
// boyut bu yüzden en uzun kelimenin tahmini genişliğinden hesaplanır.
const emWidth = (char: string): number => {
  if ("ijlıI.,:;!|'".includes(char)) return 0.3;
  if ('frt()- '.includes(char)) return 0.4;
  if ('mwMW@%'.includes(char)) return 0.9;
  return char !== char.toLowerCase() ? 0.72 : 0.6;
};

const wordWidth = (word: string): number => [...word].reduce((sum, c) => sum + emWidth(c), 0);

const SAFETY = 0.96;

export function fitFontSize(text: string, width: number, max: number, min: number): number {
  const longest = Math.max(0, ...text.split(/[\s/-]+/).map(wordWidth));
  if (!longest) return max;
  return Math.max(min, Math.min(max, Math.floor((width * SAFETY) / longest)));
}
