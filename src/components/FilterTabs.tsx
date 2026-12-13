import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from './AppText';
import { strings } from '../constants/appStrings';
import { WordFilter } from '../stores/useWordsStore';
import { useAppColors } from '../theme/colors';
import { RADIUS } from '../theme/layout';
import { display } from '../theme/type';

const options: { value: WordFilter; label: string }[] = [
  { value: 'all', label: strings.all },
  { value: 'unlearned', label: strings.unlearnedPlural },
  { value: 'learned', label: strings.learnedPlural },
];

export function FilterTabs({
  value,
  onChange,
}: {
  value: WordFilter;
  onChange(value: WordFilter): void;
}) {
  const c = useAppColors();
  return (
    <View accessibilityRole="tablist" style={styles.row}>
      {options.map((item) => {
        const active = value === item.value;
        return (
          <Pressable
            key={item.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(item.value)}
            style={[styles.tab, { backgroundColor: active ? c.text : c.paper }]}
          >
            <Text style={[styles.label, { color: active ? c.background : c.muted }]}>
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingBottom: 14 },
  tab: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: RADIUS.pill },
  label: { fontFamily: display.bold, fontSize: 14 },
});
