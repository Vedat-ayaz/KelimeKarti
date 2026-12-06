import { Word } from '../domain/entities/Word';
import {
  ADVANCE_MS,
  createWidgetState,
  DEFAULT_WIDGET_LABELS,
  parseWidgetState,
  refreshWidgetState,
  tapWidgetState,
  WidgetState,
} from '../widget/widgetState';

const word = (n: number) => ({ id: `${n}`, term: `t${n}`, translation: `c${n}` }) as Word;
const base: WidgetState = {
  words: [
    { term: 'a', translation: 'A' },
    { term: 'b', translation: 'B' },
  ],
  labels: DEFAULT_WIDGET_LABELS,
  index: 0,
  revealed: false,
  changedAt: 0,
};

describe('widgetState', () => {
  it('kelimeleri 30 ile sınırlar', () => {
    const s = createWidgetState(
      Array.from({ length: 50 }, (_, i) => word(i)),
      5,
      DEFAULT_WIDGET_LABELS,
    );
    expect(s.words).toHaveLength(30);
    expect(s.changedAt).toBe(5);
  });

  it('dokununca önce Türkçesini açar, tekrar dokununca sıradakine geçer', () => {
    const open = tapWidgetState(base, 1);
    expect(open).toMatchObject({ index: 0, revealed: true });
    expect(tapWidgetState(open, 2)).toMatchObject({ index: 1, revealed: false });
    expect(tapWidgetState({ ...open, index: 1 }, 3)).toMatchObject({ index: 0, revealed: false });
  });

  it('boş listede dokunma durumu değiştirmez', () => {
    const empty = { ...base, words: [] };
    expect(tapWidgetState(empty, 1)).toBe(empty);
  });

  it('süre dolunca yenilemede sıradaki kelimeye geçer', () => {
    expect(refreshWidgetState({ ...base, revealed: true }, ADVANCE_MS - 1)).toMatchObject({
      index: 0,
      revealed: true,
    });
    expect(refreshWidgetState({ ...base, revealed: true }, ADVANCE_MS)).toMatchObject({
      index: 1,
      revealed: false,
      changedAt: ADVANCE_MS,
    });
  });

  it('geçersiz paylaşılan veriyi reddeder, bozuk alanları düzeltir', () => {
    expect(parseWidgetState(null)).toBeNull();
    expect(parseWidgetState({ words: 'x' })).toBeNull();
    const parsed = parseWidgetState({
      words: [
        { term: 'a', translation: 'A' },
        { term: 1 },
        null,
        { term: 'b'.repeat(500), translation: 'B' },
      ],
      index: 9,
      revealed: 'yes',
      changedAt: 'now',
    });
    expect(parsed?.words).toHaveLength(2);
    expect(parsed?.words[1]?.term).toHaveLength(200);
    expect(parsed).toMatchObject({ index: 0, revealed: false, changedAt: 0 });
  });
});
