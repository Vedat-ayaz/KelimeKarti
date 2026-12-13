import { StyleSheet, Text as NativeText, TextProps } from 'react-native';

// Sistem yazısı çok büyütüldüğünde yerleşim bozulmasın diye büyüme sınırlıdır.
export const MAX_TEXT_SCALE = 1.35;
const MAX_HEADING_SCALE = 1.15;
const HEADING_SIZE = 20;

export function Text({ style, ...props }: TextProps) {
  const size = StyleSheet.flatten(style)?.fontSize ?? 0;
  return (
    <NativeText
      maxFontSizeMultiplier={size >= HEADING_SIZE ? MAX_HEADING_SCALE : MAX_TEXT_SCALE}
      {...props}
      style={style}
    />
  );
}
