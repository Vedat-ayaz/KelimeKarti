import { Word } from '../domain/entities/Word';
import { buildEntries } from '../widget/syncWidget';
import { DEFAULT_WIDGET_LABELS } from '../widget/widgetState';

const word = (n: number) => ({ id: `${n}`, term: `t${n}`, translation: `c${n}` }) as Word;

describe('buildEntries', () => {
  it('kelime yoksa tek boş kayıt üretir', () => {
    const entries = buildEntries([], 1000, DEFAULT_WIDGET_LABELS);
    expect(entries).toHaveLength(1);
    expect(entries[0]?.props.words).toEqual([]);
  });

  it('her 30 dakikada sıradaki kelimeyi gösterir ve listeyi 30 ile sınırlar', () => {
    const entries = buildEntries(
      Array.from({ length: 50 }, (_, i) => word(i)),
      0,
      DEFAULT_WIDGET_LABELS,
      () => 0.5,
    );
    expect(entries).toHaveLength(24);
    expect(entries[0]?.props.words).toHaveLength(30);
    expect(entries[1]?.date.getTime()).toBe(30 * 60 * 1000);
    expect(entries[1]?.props.index).toBe(1);
    expect(entries.every((e) => !e.props.revealed)).toBe(true);
  });

  it('az kelimede indeks başa sarar', () => {
    const entries = buildEntries([word(1), word(2)], 0, DEFAULT_WIDGET_LABELS);
    expect(entries[2]?.props.index).toBe(0);
  });
});
