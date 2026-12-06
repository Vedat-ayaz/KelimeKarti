import { Ionicons } from '@expo/vector-icons';
import { useMemo, useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { strings } from '../../constants/appStrings';
import { LIMITS } from '../../constants/limits';
import { loadPack, PACKS, PackInfo, PackLevel } from '../../data/wordPacks';
import { WordDraft } from '../../domain/entities/Word';
import { messages } from '../../i18n';
import { LANGUAGE_NAMES, PACK_LANGUAGES, PackLanguage } from '../../i18n/languages';
import { useSettingsStore } from '../../stores/useSettingsStore';
import { useWordsStore } from '../../stores/useWordsStore';
import { useAppColors } from '../../theme/colors';
import { PRESSED_OPACITY, RADIUS, SCREEN_PADDING } from '../../theme/layout';
import { display } from '../../theme/type';
import { shuffle } from '../../utils/shuffle';
import { normalizeText } from '../../utils/validation';
import { screenText } from '../screenText';

const FLAGS: Record<PackLanguage, string> = {
  tr: '🇹🇷',
  pt: '🇧🇷',
  es: '🇪🇸',
  de: '🇩🇪',
  fr: '🇫🇷',
};

const AMOUNTS = [25, 50, 100, Infinity] as const;
type Amount = (typeof AMOUNTS)[number];

const amountLabel = (amount: Amount) => (amount === Infinity ? screenText.packAll : `${amount}`);

type Progress = { total: number; added: number; missing: WordDraft[] };

export function WordPacksScreen() {
  const c = useAppColors();
  const words = useWordsStore((s) => s.words);
  const addWords = useWordsStore((s) => s.addWords);
  const nativeLanguage = useSettingsStore((s) => s.nativeLanguage);
  const setNativeLanguage = useSettingsStore((s) => s.setNativeLanguage);
  // Dil seçilmeden de sayılar görünsün; ekleme ise dil seçilince açılır.
  const language = nativeLanguage ?? PACK_LANGUAGES[0];
  const [amount, setAmount] = useState<Amount>(25);
  const [busy, setBusy] = useState<PackLevel | null>(null);
  // State güncellemesi bir sonraki render'a kadar görünmez; çift dokunuşu ref ile engelle.
  const adding = useRef(false);
  const free = Math.max(0, LIMITS.maxWords - words.length);
  const [justAdded, setJustAdded] = useState<Partial<Record<PackLevel, number>>>({});

  const progress = useMemo(() => {
    const have = new Set(words.map((word) => normalizeText(word.term)));
    const result = {} as Record<PackLevel, Progress>;
    for (const { level } of PACKS) {
      const all = loadPack(level, language);
      const missing = all.filter((draft) => !have.has(normalizeText(draft.term)));
      result[level] = { total: all.length, added: all.length - missing.length, missing };
    }
    return result;
  }, [words, language]);

  const add = async (pack: PackInfo) => {
    if (adding.current || !nativeLanguage) return;
    const { missing } = progress[pack.level];
    const picked = (amount === Infinity ? missing : shuffle(missing).slice(0, amount)).slice(
      0,
      free,
    );
    if (!picked.length) return;
    adding.current = true;
    setBusy(pack.level);
    try {
      const count = await addWords(picked);
      setJustAdded((prev) => ({ ...prev, [pack.level]: count }));
    } catch {
      Alert.alert(strings.saveFailed, strings.tryAgain);
    } finally {
      adding.current = false;
      setBusy(null);
    }
  };

  return (
    <ScrollView
      style={{ backgroundColor: c.background }}
      contentContainerStyle={styles.content}
      contentInsetAdjustmentBehavior="automatic"
    >
      <Text style={[styles.lead, { color: c.text }]}>{screenText.packLanguageTitle}</Text>
      <View style={styles.langGrid}>
        {PACK_LANGUAGES.map((value) => {
          const active = value === nativeLanguage;
          return (
            <Pressable
              key={value}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => {
                void setNativeLanguage(value);
                setJustAdded({});
              }}
              style={({ pressed }) => [
                styles.lang,
                {
                  backgroundColor: c.paper,
                  borderColor: active ? c.text : c.border,
                  opacity: pressed ? PRESSED_OPACITY : 1,
                },
              ]}
            >
              <Text style={styles.flag}>{FLAGS[value]}</Text>
              <Text style={[styles.langName, { color: c.text }]} numberOfLines={1}>
                {LANGUAGE_NAMES[value]}
              </Text>
              {active ? (
                <View style={[styles.check, { backgroundColor: c.text }]}>
                  <Ionicons name="checkmark" size={13} color={c.background} />
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </View>

      <Text style={[styles.lead, { color: c.text }]}>{screenText.packAmountTitle}</Text>
      <View style={[styles.segment, { backgroundColor: c.paper, borderColor: c.border }]}>
        {AMOUNTS.map((value) => {
          const active = value === amount;
          return (
            <Pressable
              key={amountLabel(value)}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => setAmount(value)}
              style={[styles.segmentItem, active && { backgroundColor: c.text }]}
            >
              <Text style={[styles.segmentText, { color: active ? c.background : c.text }]}>
                {amountLabel(value)}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {PACKS.map((pack) => (
        <PackCard
          key={pack.level}
          pack={pack}
          progress={progress[pack.level]}
          amount={amount}
          busy={busy === pack.level}
          locked={busy !== null || free === 0 || !nativeLanguage}
          free={free}
          lastAdded={justAdded[pack.level]}
          onAdd={() => {
            void add(pack);
          }}
        />
      ))}

      <Text style={[styles.credit, { color: c.muted }]}>{screenText.packCredit}</Text>
    </ScrollView>
  );
}

function PackCard({
  pack,
  progress,
  amount,
  busy,
  locked,
  free,
  lastAdded,
  onAdd,
}: {
  pack: PackInfo;
  progress: Progress;
  amount: Amount;
  busy: boolean;
  locked: boolean;
  free: number;
  lastAdded?: number;
  onAdd(): void;
}) {
  const c = useAppColors();
  const tile = c.tiles[pack.tile];
  const done = progress.total > 0 && progress.missing.length === 0;
  const empty = progress.total === 0;
  const blocks = 16;
  const filled = progress.total ? Math.ceil((progress.added / progress.total) * blocks) : 0;
  const take = Math.min(amount, progress.missing.length, free);
  return (
    <View style={[styles.card, { backgroundColor: tile.bg }]}>
      <View style={[styles.disc, { backgroundColor: tile.fg }]} />
      <View style={styles.cardTop}>
        <Text style={[styles.code, { color: tile.fg }]}>{pack.code}</Text>
        <View style={styles.cardTitles}>
          <Text style={[styles.name, { color: tile.fg }]}>{messages.packs[pack.level].name}</Text>
          <Text style={[styles.hint, { color: tile.fg }]}>{messages.packs[pack.level].hint}</Text>
        </View>
      </View>
      <View style={styles.mosaic}>
        {Array.from({ length: blocks }, (_, i) => (
          <View
            key={i}
            style={[styles.block, { backgroundColor: tile.fg, opacity: i < filled ? 0.95 : 0.25 }]}
          />
        ))}
      </View>
      <View style={styles.cardBottom}>
        <Text style={[styles.count, { color: tile.fg }]}>
          {empty
            ? screenText.packSoon
            : lastAdded !== undefined && !busy
              ? screenText.packAdded(lastAdded)
              : screenText.packProgress(progress.added, progress.total)}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${pack.code} ${screenText.packAddLabel(take)}`}
          accessibilityState={{ disabled: done || empty || locked, busy }}
          disabled={done || empty || locked}
          onPress={onAdd}
          style={({ pressed }) => [
            styles.action,
            {
              backgroundColor: tile.fg,
              opacity: done || empty || locked ? 0.55 : pressed ? PRESSED_OPACITY : 1,
            },
          ]}
        >
          {done ? <Ionicons name="checkmark" size={18} color={tile.bg} /> : null}
          <Text style={[styles.actionText, { color: tile.bg }]}>
            {done ? screenText.packDone : busy ? '…' : screenText.packAddLabel(take)}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: SCREEN_PADDING, paddingBottom: 40, gap: 14 },
  lead: { fontFamily: display.bold, fontSize: 17, marginTop: 4 },
  langGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 6 },
  lang: {
    flexBasis: '30%',
    flexGrow: 1,
    height: 84,
    borderRadius: 18,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  flag: { fontSize: 28, lineHeight: 34 },
  langName: { fontFamily: display.bold, fontSize: 14 },
  check: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segment: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    marginBottom: 6,
  },
  segmentItem: {
    flex: 1,
    height: 40,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentText: { fontFamily: display.bold, fontSize: 16 },
  card: { borderRadius: RADIUS.card, padding: 20, gap: 16, overflow: 'hidden' },
  disc: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    right: -40,
    top: -50,
    opacity: 0.12,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  code: { width: 92, fontFamily: display.heavy, fontSize: 52, lineHeight: 56, letterSpacing: -2 },
  cardTitles: { flex: 1 },
  name: { fontFamily: display.bold, fontSize: 20 },
  hint: { fontSize: 14, opacity: 0.85, marginTop: 2 },
  mosaic: { flexDirection: 'row', gap: 4 },
  block: { width: 14, height: 14, borderRadius: 4 },
  cardBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  count: { fontFamily: display.bold, fontSize: 15, flexShrink: 1 },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 44,
    paddingHorizontal: 18,
    borderRadius: RADIUS.pill,
  },
  actionText: { fontFamily: display.bold, fontSize: 15 },
  credit: { fontSize: 12, marginTop: 6, lineHeight: 17 },
});
