import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { MAX_TEXT_SCALE, Text } from './AppText';
import { Word } from '../domain/entities/Word';
import { messages } from '../i18n';
import { tileFor, useAppColors } from '../theme/colors';
import { HIT_SLOP, RADIUS } from '../theme/layout';
import { display } from '../theme/type';
import { fitFontSize } from '../utils/fitFontSize';

const CHECK_ICON_SIZE = 16;
const DELETE_ICON_SIZE = 20;
const LEARNED_OPACITY = 0.45;
const TERM_SIZE = 19;
const TERM_MIN_SIZE = 13;
// Satırda kelimenin dışında kalan her şey: boşluklar, karo, onay ve sil düğmeleri.
const TERM_SIDE_SPACE = 206;

type Props = {
  word: Word;
  onEdit(id: string): void;
  onDelete(id: string): void;
  onToggle(id: string): void;
};

function WordListItemBase({ word, onEdit, onDelete, onToggle }: Props) {
  const c = useAppColors();
  const { id, term, translation, isLearned } = word;
  const tile = tileFor(c, id);
  const { width, fontScale } = useWindowDimensions();
  const termSize = fitFontSize(
    term,
    (width - TERM_SIDE_SPACE) / Math.min(fontScale, MAX_TEXT_SCALE),
    TERM_SIZE,
    TERM_MIN_SIZE,
  );
  return (
    <View style={[styles.row, { backgroundColor: c.paper }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={messages.screen.editLabel(term)}
        onPress={() => onEdit(id)}
        style={styles.main}
      >
        <View
          style={[
            styles.tile,
            { backgroundColor: tile.bg, opacity: isLearned ? LEARNED_OPACITY : 1 },
          ]}
        >
          <Text style={[styles.initial, { color: tile.fg }]}>
            {term.trim().charAt(0).toUpperCase()}
          </Text>
        </View>
        <View style={styles.content}>
          <Text
            numberOfLines={2}
            style={[styles.term, { color: isLearned ? c.muted : c.text, fontSize: termSize }]}
          >
            {term}
          </Text>
          <Text numberOfLines={2} style={[styles.translation, { color: c.muted }]}>
            {translation}
          </Text>
        </View>
      </Pressable>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityLabel={messages.screen.learnedLabel(term, isLearned)}
        accessibilityState={{ checked: isLearned }}
        onPress={() => onToggle(id)}
        hitSlop={HIT_SLOP}
        style={[
          styles.check,
          {
            borderColor: isLearned ? c.success : c.border,
            backgroundColor: isLearned ? c.success : 'transparent',
          },
        ]}
      >
        {isLearned ? <Ionicons name="checkmark" size={CHECK_ICON_SIZE} color="#FFFFFF" /> : null}
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={messages.screen.deleteLabel(term)}
        onPress={() => onDelete(id)}
        hitSlop={HIT_SLOP}
        style={styles.delete}
      >
        <Ionicons name="trash-outline" size={DELETE_ICON_SIZE} color={c.muted} />
      </Pressable>
    </View>
  );
}

export const WordListItem = memo(WordListItemBase);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    marginBottom: 10,
    borderRadius: RADIUS.control + 4,
  },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 14 },
  tile: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  initial: { fontFamily: display.heavy, fontSize: 24 },
  content: { flex: 1, gap: 1 },
  term: { fontFamily: display.bold },
  translation: { fontSize: 15, lineHeight: 20 },
  check: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  delete: { padding: 4 },
});
