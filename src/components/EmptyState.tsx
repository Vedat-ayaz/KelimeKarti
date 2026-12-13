import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import { Text } from './AppText';
import { strings } from '../constants/appStrings';
import { useAppColors } from '../theme/colors';
import { display } from '../theme/type';

export function EmptyState({
  title = strings.emptyTitle,
  body = strings.emptyBody,
}: {
  title?: string;
  body?: string;
}) {
  const c = useAppColors();
  const tile = c.tiles[3];
  return (
    <View style={styles.wrap}>
      <View style={[styles.glyph, { backgroundColor: tile.bg }]}>
        <Ionicons name="albums" size={30} color={tile.fg} />
      </View>
      <Text style={[styles.title, { color: c.text }]}>{title}</Text>
      <Text style={[styles.body, { color: c.muted }]}>{body}</Text>
    </View>
  );
}
const styles = StyleSheet.create({
  wrap: { paddingVertical: 40, alignItems: 'center' },
  glyph: {
    width: 72,
    height: 72,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
    transform: [{ rotate: '-6deg' }],
  },
  title: { fontFamily: display.bold, fontSize: 22, textAlign: 'center' },
  body: { marginTop: 6, fontSize: 15, lineHeight: 22, maxWidth: 280, textAlign: 'center' },
});
