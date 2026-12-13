import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../components/AppText';
import { LANGUAGE_NAMES, PACK_LANGUAGES, PackLanguage } from '../i18n/languages';
import { PACK_AMOUNTS, useSettingsStore } from '../stores/useSettingsStore';
import { useAppColors } from '../theme/colors';
import { PRESSED_OPACITY, RADIUS, SCREEN_PADDING } from '../theme/layout';
import { display } from '../theme/type';
import { screenText } from './screenText';

const FLAGS: Record<PackLanguage, string> = {
  tr: '🇹🇷',
  pt: '🇧🇷',
  es: '🇪🇸',
  de: '🇩🇪',
  fr: '🇫🇷',
};

export function SettingsScreen() {
  const c = useAppColors();
  const nativeLanguage = useSettingsStore((s) => s.nativeLanguage);
  const setNativeLanguage = useSettingsStore((s) => s.setNativeLanguage);
  const packAmount = useSettingsStore((s) => s.packAmount);
  const setPackAmount = useSettingsStore((s) => s.setPackAmount);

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
              <Text allowFontScaling={false} style={styles.flag}>
                {FLAGS[value]}
              </Text>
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
        {PACK_AMOUNTS.map((value) => {
          const active = value === packAmount;
          const label = value === Infinity ? screenText.packAll : `${value}`;
          return (
            <Pressable
              key={label}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => {
                void setPackAmount(value);
              }}
              style={[styles.segmentItem, active && { backgroundColor: c.text }]}
            >
              <Text style={[styles.segmentText, { color: active ? c.background : c.text }]}>
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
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
  segment: { flexDirection: 'row', padding: 4, borderRadius: RADIUS.pill, borderWidth: 1 },
  segmentItem: {
    flex: 1,
    height: 40,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentText: { fontFamily: display.bold, fontSize: 16 },
});
