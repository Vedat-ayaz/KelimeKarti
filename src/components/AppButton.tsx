import { Pressable, StyleSheet } from 'react-native';
import { Text } from './AppText';
import { useAppColors } from '../theme/colors';
import { DISABLED_OPACITY, PRESSED_OPACITY, RADIUS } from '../theme/layout';
import { display } from '../theme/type';

const PRESSED_SCALE = 0.98;

type Variant = 'primary' | 'success' | 'danger' | 'secondary';

export function AppButton({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
}: {
  title: string;
  onPress(): void;
  variant?: Variant;
  disabled?: boolean;
}) {
  const c = useAppColors();
  const look = {
    primary: { bg: c.primary, fg: c.onPrimary },
    success: { bg: c.success, fg: '#FFFFFF' },
    danger: { bg: c.paper, fg: c.danger },
    secondary: { bg: c.paper, fg: c.text },
  }[variant];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: look.bg,
          opacity: disabled ? DISABLED_OPACITY : pressed ? PRESSED_OPACITY : 1,
          transform: [{ scale: pressed ? PRESSED_SCALE : 1 }],
        },
      ]}
    >
      <Text style={[styles.text, { color: look.fg }]}>{title}</Text>
    </Pressable>
  );
}
const styles = StyleSheet.create({
  button: {
    minHeight: 58,
    borderRadius: RADIUS.control,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  text: { fontFamily: display.bold, fontSize: 17 },
});
