import { StyleSheet, TextInput, TextInputProps, View } from 'react-native';
import { MAX_TEXT_SCALE, Text } from './AppText';
import { useAppColors } from '../theme/colors';
import { RADIUS } from '../theme/layout';
import { display } from '../theme/type';

export function AppTextInput({
  label,
  error,
  ...props
}: TextInputProps & { label: string; error?: string }) {
  const c = useAppColors();
  return (
    <View style={styles.group}>
      <Text style={[styles.label, { color: c.text }]}>{label}</Text>
      <TextInput
        maxFontSizeMultiplier={MAX_TEXT_SCALE}
        accessibilityLabel={label}
        placeholderTextColor={c.muted}
        selectionColor={c.primary}
        {...props}
        style={[
          styles.input,
          { color: c.text, backgroundColor: c.paper, borderColor: error ? c.danger : c.paper },
          props.multiline && styles.multiline,
        ]}
      />
      {error ? (
        <Text accessibilityRole="alert" style={[styles.error, { color: c.danger }]}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}
const styles = StyleSheet.create({
  group: { gap: 8 },
  label: { fontFamily: display.bold, fontSize: 15, marginLeft: 4 },
  input: {
    minHeight: 56,
    borderWidth: 2,
    borderRadius: RADIUS.control,
    paddingHorizontal: 16,
    fontSize: 17,
  },
  multiline: { minHeight: 104, paddingTop: 16, textAlignVertical: 'top' },
  error: { fontSize: 13, fontWeight: '600', marginLeft: 4 },
});
