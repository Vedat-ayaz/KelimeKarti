import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Switch, TextInput, View } from 'react-native';
import { MAX_TEXT_SCALE, Text } from '../../components/AppText';
import { FilterTabs } from '../../components/FilterTabs';
import { strings } from '../../constants/appStrings';
import { WordFilter } from '../../stores/useWordsStore';
import { useAppColors } from '../../theme/colors';
import { HIT_SLOP, PRESSED_OPACITY, RADIUS } from '../../theme/layout';
import { display } from '../../theme/type';
import { screenText } from '../screenText';

const SEARCH_ICON_SIZE = 17;
const SEARCH_MAX_LENGTH = 100;
const ADD_ICON_SIZE = 26;
const SETTINGS_ICON_SIZE = 23;
const GO_ICON_SIZE = 24;
const DECK_HEIGHT = 190;
const MOSAIC_BLOCKS = 24;

type Props = {
  learned: number;
  total: number;
  poolSize: number;
  includeLearned: boolean;
  searchQuery: string;
  filter: WordFilter;
  onAdd(): void;
  onStart(): void;
  onOpenPacks(): void;
  onOpenSettings(): void;
  onIncludeLearnedChange(value: boolean): void;
  onSearchChange(value: string): void;
  onFilterChange(value: WordFilter): void;
};

export function HomeListHeader(props: Props) {
  return (
    <>
      <TitleRow onAdd={props.onAdd} onOpenSettings={props.onOpenSettings} />
      <DeckCard poolSize={props.poolSize} onPress={props.onStart} />
      <PacksEntry onPress={props.onOpenPacks} />
      <ProgressSummary learned={props.learned} total={props.total} />
      <IncludeLearnedRow value={props.includeLearned} onChange={props.onIncludeLearnedChange} />
      <SearchField value={props.searchQuery} onChange={props.onSearchChange} />
      <FilterTabs value={props.filter} onChange={props.onFilterChange} />
    </>
  );
}

function TitleRow({ onAdd, onOpenSettings }: { onAdd(): void; onOpenSettings(): void }) {
  const c = useAppColors();
  return (
    <View style={styles.header}>
      <Text accessibilityRole="header" style={[styles.title, { color: c.text }]}>
        {strings.appName}
      </Text>
      <View style={styles.headerActions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={screenText.settingsTitle}
          onPress={onOpenSettings}
          hitSlop={HIT_SLOP / 2}
          style={({ pressed }) => [
            styles.round,
            { backgroundColor: c.paper, opacity: pressed ? PRESSED_OPACITY : 1 },
          ]}
        >
          <Ionicons name="settings-outline" size={SETTINGS_ICON_SIZE} color={c.text} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={strings.addWord}
          onPress={onAdd}
          hitSlop={HIT_SLOP / 2}
          style={({ pressed }) => [
            styles.round,
            { backgroundColor: c.text, opacity: pressed ? PRESSED_OPACITY : 1 },
          ]}
        >
          <Ionicons name="add" size={ADD_ICON_SIZE} color={c.background} />
        </Pressable>
      </View>
    </View>
  );
}

// Üst üste dizilmiş kartlar: öndeki kart çalışmayı başlatır.
function DeckCard({ poolSize, onPress }: { poolSize: number; onPress(): void }) {
  const c = useAppColors();
  const front = c.tiles[0];
  return (
    <View style={styles.deck}>
      <View
        style={[styles.back, { backgroundColor: c.tiles[3].bg, transform: [{ rotate: '4deg' }] }]}
      />
      <View
        style={[styles.back, { backgroundColor: c.tiles[2].bg, transform: [{ rotate: '-3deg' }] }]}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${strings.startPractice}, ${screenText.cardCount(poolSize)}`}
        onPress={onPress}
        style={({ pressed }) => [
          styles.front,
          { backgroundColor: front.bg, transform: [{ scale: pressed ? 0.985 : 1 }] },
        ]}
      >
        <Text allowFontScaling={false} style={[styles.deckCount, { color: front.fg }]}>
          {poolSize}
        </Text>
        <View style={styles.deckFoot}>
          <View>
            <Text style={[styles.deckTitle, { color: front.fg }]}>{strings.startPractice}</Text>
            <Text style={[styles.deckSub, { color: front.fg }]}>
              {screenText.cardCount(poolSize)}
            </Text>
          </View>
          <View style={[styles.go, { backgroundColor: front.fg }]}>
            <Ionicons name="arrow-forward" size={GO_ICON_SIZE} color={front.bg} />
          </View>
        </View>
      </Pressable>
    </View>
  );
}

// Seviye paketlerine giriş: dört çini karo A1'den B2'ye.
function PacksEntry({ onPress }: { onPress(): void }) {
  const c = useAppColors();
  const labels = ['A1', 'A2', 'B1', 'B2'] as const;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${screenText.packsTitle}, ${screenText.packsSub}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.packs,
        { backgroundColor: c.paper, opacity: pressed ? PRESSED_OPACITY : 1 },
      ]}
    >
      <View style={styles.packTiles}>
        {labels.map((label, i) => {
          const tile = c.tiles[i] ?? c.tiles[0];
          return (
            <View
              key={label}
              style={[
                styles.packTile,
                { backgroundColor: tile.bg, transform: [{ rotate: `${(i - 1.5) * 4}deg` }] },
              ]}
            >
              <Text style={[styles.packTileText, { color: tile.fg }]}>{label}</Text>
            </View>
          );
        })}
      </View>
      <View style={styles.packTexts}>
        <Text style={[styles.packTitle, { color: c.text }]}>{screenText.packsTitle}</Text>
        <Text style={[styles.packSub, { color: c.muted }]}>{screenText.packsSub}</Text>
      </View>
      <Ionicons name="chevron-forward" size={22} color={c.muted} />
    </Pressable>
  );
}

// Her kelime bir kare: öğrenilenler dolar.
function ProgressSummary({ learned, total }: { learned: number; total: number }) {
  const c = useAppColors();
  const blocks = Math.min(total, MOSAIC_BLOCKS);
  const filled = total ? Math.round((learned / total) * blocks) : 0;
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={screenText.learnedProgress(learned, total)}
      style={styles.progress}
    >
      <View style={styles.progressHead}>
        <Text style={[styles.progressNumber, { color: c.text }]}>
          {learned}
          <Text style={{ color: c.muted }}> / {total}</Text>
        </Text>
        <Text style={[styles.progressLabel, { color: c.muted }]}>
          {strings.learned.toLowerCase()}
        </Text>
      </View>
      <View style={styles.mosaic}>
        {Array.from({ length: blocks }, (_, i) => (
          <View
            key={i}
            style={[styles.block, { backgroundColor: i < filled ? c.success : c.border }]}
          />
        ))}
      </View>
    </View>
  );
}

function IncludeLearnedRow({
  value,
  onChange,
}: {
  value: boolean;
  onChange(value: boolean): void;
}) {
  const c = useAppColors();
  return (
    <View style={styles.includeRow}>
      <Text style={[styles.includeLabel, { color: c.text }]}>{strings.includeLearned}</Text>
      <Switch
        accessibilityLabel={strings.includeLearned}
        value={value}
        onValueChange={onChange}
        trackColor={{ false: c.border, true: c.success }}
        thumbColor="#FFFFFF"
      />
    </View>
  );
}

function SearchField({ value, onChange }: { value: string; onChange(value: string): void }) {
  const c = useAppColors();
  return (
    <View style={[styles.searchBox, { backgroundColor: c.paper }]}>
      <Ionicons name="search" size={SEARCH_ICON_SIZE} color={c.muted} />
      <TextInput
        maxFontSizeMultiplier={MAX_TEXT_SCALE}
        accessibilityLabel={strings.search}
        value={value}
        onChangeText={onChange}
        placeholder={strings.search}
        placeholderTextColor={c.muted}
        selectionColor={c.primary}
        clearButtonMode="while-editing"
        maxLength={SEARCH_MAX_LENGTH}
        autoCorrect={false}
        style={[styles.search, { color: c.text }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    paddingBottom: 22,
  },
  title: { fontFamily: display.heavy, fontSize: 34, letterSpacing: -1 },
  headerActions: { flexDirection: 'row', gap: 10 },
  round: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deck: { height: DECK_HEIGHT, marginBottom: 28 },
  back: { ...StyleSheet.absoluteFill, borderRadius: RADIUS.card },
  front: {
    ...StyleSheet.absoluteFill,
    borderRadius: RADIUS.card,
    padding: 22,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  deckCount: { fontFamily: display.heavy, fontSize: 76, lineHeight: 80, letterSpacing: -3 },
  deckFoot: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  deckTitle: { fontFamily: display.bold, fontSize: 22 },
  deckSub: { fontSize: 15, opacity: 0.8, marginTop: 2 },
  go: { width: 50, height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center' },
  packs: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 14,
    borderRadius: RADIUS.card,
    marginBottom: 22,
  },
  packTiles: { flexDirection: 'row', width: 136, paddingLeft: 4 },
  packTile: {
    width: 38,
    height: 46,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -10,
  },
  packTileText: { fontFamily: display.heavy, fontSize: 15 },
  packTexts: { flex: 1 },
  packTitle: { fontFamily: display.bold, fontSize: 18 },
  packSub: { fontSize: 14, marginTop: 2 },
  progress: { marginBottom: 18, gap: 12 },
  progressHead: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  progressNumber: { fontFamily: display.heavy, fontSize: 28 },
  progressLabel: { fontSize: 15 },
  mosaic: { flexDirection: 'row', flexWrap: 'wrap', gap: 5 },
  block: { width: 12, height: 12, borderRadius: 4 },
  includeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
    marginBottom: 14,
  },
  includeLabel: { fontSize: 15 },
  searchBox: {
    height: 52,
    borderRadius: RADIUS.control,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 14,
  },
  search: { flex: 1, height: '100%', fontSize: 16 },
});
