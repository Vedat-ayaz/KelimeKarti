import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  FlexWidget,
  TextWidget,
  requestWidgetUpdate,
  type WidgetTaskHandlerProps,
} from 'react-native-android-widget';
import {
  DEFAULT_WIDGET_LABELS,
  parseWidgetState,
  refreshWidgetState,
  tapWidgetState,
  WidgetState,
} from './widgetState';

const WIDGET_NAME = 'WordWidget';
const STATE_KEY = '@cardmemo/androidWidget';
const TAP_ACTION = 'TOGGLE_WORD';

// Uygulamadaki çini paletiyle aynı.
type Tile = { bg: `#${string}`; fg: `#${string}` };
const COBALT: Tile = { bg: '#2352D9', fg: '#FFFFFF' };
const SAFFRON: Tile = { bg: '#F4B72E', fg: '#2A1D00' };
const TILES: Tile[] = [
  COBALT,
  { bg: '#0E8F83', fg: '#FFFFFF' },
  { bg: '#E4492F', fg: '#FFFFFF' },
  SAFFRON,
];

const MOSAIC_SLOTS = 12;
const EMPTY: WidgetState = {
  words: [],
  labels: DEFAULT_WIDGET_LABELS,
  index: 0,
  revealed: false,
  changedAt: 0,
};

const loadWidgetState = async (): Promise<WidgetState> => {
  try {
    const raw = await AsyncStorage.getItem(STATE_KEY);
    return (raw && parseWidgetState(JSON.parse(raw))) || EMPTY;
  } catch {
    return EMPTY;
  }
};

const saveWidgetState = (state: WidgetState) =>
  AsyncStorage.setItem(STATE_KEY, JSON.stringify(state));

const WordWidgetView = ({ state }: { state: WidgetState }) => {
  const word = state.words[state.index];
  const tile = TILES[state.index % TILES.length] ?? COBALT;
  const base = {
    height: 'match_parent',
    width: 'match_parent',
    backgroundColor: tile.bg,
    borderRadius: 28,
    padding: 16,
  } as const;
  if (!word) {
    return (
      <FlexWidget clickAction="OPEN_APP" style={{ ...base, backgroundColor: SAFFRON.bg }}>
        <TextWidget
          text={state.labels.emptyTitle}
          style={{ fontSize: 24, fontWeight: '800', color: SAFFRON.fg }}
        />
        <TextWidget
          text={state.labels.emptyBody}
          style={{ fontSize: 14, color: SAFFRON.fg, marginTop: 6 }}
        />
      </FlexWidget>
    );
  }
  const total = state.words.length;
  const slots = Math.min(total, MOSAIC_SLOTS);
  const filled = Math.ceil(((state.index + 1) / total) * slots);
  const revealed = state.revealed;
  return (
    <FlexWidget clickAction={TAP_ACTION} style={{ ...base, justifyContent: 'space-between' }}>
      <FlexWidget style={{ width: 'match_parent' }}>
        <FlexWidget
          style={{
            backgroundColor: '#FFFFFF33',
            borderRadius: 12,
            paddingHorizontal: 10,
            paddingVertical: 3,
          }}
        >
          <TextWidget
            text={`${state.index + 1} / ${total}`}
            style={{ fontSize: 12, fontWeight: '700', color: tile.fg }}
          />
        </FlexWidget>
        <TextWidget
          text={word.term}
          maxLines={2}
          style={{ fontSize: 32, fontWeight: '800', color: tile.fg, marginTop: 8 }}
        />
      </FlexWidget>
      <FlexWidget style={{ width: 'match_parent' }}>
        <FlexWidget
          style={{
            width: 'match_parent',
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            backgroundColor: revealed ? '#FFFFFF' : '#FFFFFF2E',
            borderRadius: 16,
            paddingHorizontal: 12,
            paddingVertical: 10,
          }}
        >
          <TextWidget
            text={revealed ? word.translation : state.labels.hint}
            maxLines={1}
            style={{
              fontSize: revealed ? 22 : 13,
              fontWeight: revealed ? '800' : '600',
              color: revealed ? tile.bg : tile.fg,
            }}
          />
          {revealed ? (
            <TextWidget text="→" style={{ fontSize: 22, fontWeight: '800', color: tile.bg }} />
          ) : null}
        </FlexWidget>
        <FlexWidget style={{ flexDirection: 'row', marginTop: 8 }}>
          {Array.from({ length: slots }, (_, i) => (
            <FlexWidget
              key={i}
              style={{
                width: 9,
                height: 9,
                marginRight: 3,
                borderRadius: 2,
                backgroundColor: i < filled ? tile.fg : `${tile.fg}40`,
              }}
            />
          ))}
        </FlexWidget>
      </FlexWidget>
    </FlexWidget>
  );
};

export const widgetTaskHandler = async ({
  widgetInfo,
  widgetAction,
  clickAction,
  renderWidget,
}: WidgetTaskHandlerProps) => {
  if (widgetInfo.widgetName !== WIDGET_NAME) return;
  if (widgetAction === 'WIDGET_DELETED') return;

  const now = Date.now();
  let state = await loadWidgetState();
  if (widgetAction === 'WIDGET_CLICK' && clickAction === TAP_ACTION) {
    state = tapWidgetState(state, now);
  } else {
    state = refreshWidgetState(state, now);
  }
  await saveWidgetState(state);
  renderWidget(<WordWidgetView state={state} />);
};

export const pushWidgetState = async (state: WidgetState) => {
  await saveWidgetState(state);
  await requestWidgetUpdate({
    widgetName: WIDGET_NAME,
    renderWidget: () => <WordWidgetView state={state} />,
  });
};
