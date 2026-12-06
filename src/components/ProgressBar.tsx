import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { useAppColors } from '../theme/colors';

export function ProgressBar({
  ratio,
  color,
  height,
  label,
  style,
}: {
  ratio: number;
  color: string;
  height: number;
  label: string;
  style?: StyleProp<ViewStyle>;
}) {
  const c = useAppColors();
  const percent = Math.round(Math.min(Math.max(ratio, 0), 1) * 100);
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: percent }}
      style={[styles.track, { height, borderRadius: height / 2, backgroundColor: c.border }, style]}
    >
      <View
        style={[
          styles.fill,
          { backgroundColor: color, width: `${percent}%`, borderRadius: height / 2 },
        ]}
      />
    </View>
  );
}
const styles = StyleSheet.create({
  track: { overflow: 'hidden' },
  fill: { height: '100%' },
});
