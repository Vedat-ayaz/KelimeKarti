import {
  Button,
  Capsule,
  Circle,
  HStack,
  Image,
  RoundedRectangle,
  Spacer,
  Text,
  VStack,
  ZStack,
} from '@expo/ui/swift-ui';
import {
  background,
  buttonStyle,
  containerBackground,
  contentShape,
  fixedSize,
  font,
  foregroundStyle,
  frame,
  invalidatableContent,
  lineLimit,
  minimumScaleFactor,
  monospacedDigit,
  multilineTextAlignment,
  offset,
  opacity,
  padding,
  rotationEffect,
  shapes,
  strokeBorder,
} from '@expo/ui/swift-ui/modifiers';
import { createWidget } from 'expo-widgets';

import type { WidgetLabels, WidgetWord } from './widgetState';

export type WordWidgetProps = {
  words: WidgetWord[];
  labels: WidgetLabels;
  index: number;
  revealed: boolean;
  // Dokunulan kart en az bu kadar ekranda kalır (yerel yama okur).
  holdMs?: number;
};

// 'widget' işlevi widget sürecinde ayrı bir JS bağlamında çalışır: dış kapsamdaki hiçbir
// değişkene erişemez, bu yüzden tüm yardımcılar işlevin içinde tanımlıdır.
const layout = (props: WordWidgetProps, env: { colorScheme?: string; widgetFamily?: string }) => {
  'widget';
  const family = env.widgetFamily || '';
  const labels = props.labels || { hint: '', emptyTitle: '', emptyBody: '' };
  const small = family === 'systemSmall';
  const fill = frame({ maxWidth: 10000, maxHeight: 10000, alignment: 'topLeading' });

  // Uygulamadaki çini paletiyle aynı: kobalt, turkuaz, mercan, safran.
  const cobalt = { bg: '#2352D9', fg: '#FFFFFF' };
  const saffron = { bg: '#F4B72E', fg: '#2A1D00' };
  const tiles = [
    cobalt,
    { bg: '#0E8F83', fg: '#FFFFFF' },
    { bg: '#E4492F', fg: '#FFFFFF' },
    saffron,
  ];

  const total = props.words ? props.words.length : 0;
  const position = total ? props.index % total : 0;
  const word = total ? props.words[position] : null;
  const tile = tiles[position % tiles.length] || cobalt;

  // Widget çalışma zamanı onPress'in döndürdüğü prop'ları kayda birleştirir (tip: () => void).
  const onTap = (() =>
    props.revealed
      ? { index: (position + 1) % total, revealed: false, holdMs: 60000 }
      : { revealed: true, holdMs: 60000 }) as () => void;

  const emptyView = () => (
    <VStack
      alignment="leading"
      spacing={6}
      modifiers={[padding({ all: 4 }), fill, containerBackground(saffron.bg, 'widget')]}
    >
      <Text
        modifiers={[
          font({ size: 22, weight: 'heavy', design: 'rounded' }),
          foregroundStyle(saffron.fg),
        ]}
      >
        {labels.emptyTitle}
      </Text>
      <Text modifiers={[font({ size: 14 }), foregroundStyle(saffron.fg), opacity(0.8)]}>
        {labels.emptyBody}
      </Text>
    </VStack>
  );

  // Kilit ekranı: iOS her şeyi tek renge boyar; beyaz dolgu parlak, siyah yazı oyulmuş görünür.
  // Kart destesi: ön yüz dolu kart, dokununca arka yüz çerçeveli kartta çeviri.
  const accessoryView = (current: WidgetWord) => {
    // Saat üstündeki tek satır dokunuşu desteklemez; çeviri baştan yazılır.
    if (family === 'accessoryInline') {
      return <Text modifiers={[lineLimit(1)]}>{current.term + ' = ' + current.translation}</Text>;
    }
    const ink = props.revealed ? '#FFFFFF' : '#000000';
    const whole = frame({ maxWidth: 10000, maxHeight: 10000 });
    const card = shapes.roundedRectangle({ cornerRadius: 14 });
    // Kartlar şekil görünümü değil zemin boyasıdır; böylece tamamı düğmenin etiketinde kalır.
    const face = props.revealed
      ? [
          whole,
          padding({ horizontal: 8 }),
          background('#FFFFFF2E', card),
          strokeBorder({
            shape: 'roundedRectangle' as const,
            cornerRadius: 14,
            style: { lineWidth: 2 },
          }),
        ]
      : [whole, padding({ horizontal: 8 }), background('#FFFFFF', card)];
    // Arkadaki iki kartın yalnızca üst kenarı görünür.
    const edge = (inset: number, strength: number) => (
      <Text
        modifiers={[
          font({ size: 1 }),
          frame({ maxWidth: 10000, minHeight: 4, maxHeight: 4 }),
          background('#FFFFFF', shapes.capsule()),
          padding({ horizontal: inset }),
          opacity(strength),
        ]}
      >
        {' '}
      </Text>
    );
    const note = (value: string, strength: number) => (
      <Text
        modifiers={[
          font({ size: 11, weight: 'semibold', design: 'rounded' }),
          foregroundStyle(ink),
          opacity(strength),
          lineLimit(1),
          minimumScaleFactor(0.7),
        ]}
      >
        {value}
      </Text>
    );
    return (
      <Button onPress={onTap} modifiers={[buttonStyle('plain')]}>
        <VStack spacing={2} modifiers={[whole, contentShape(shapes.rectangle())]}>
          {edge(24, 0.3)}
          {edge(12, 0.55)}
          <VStack spacing={-1} modifiers={face}>
            {props.revealed ? note(current.term, 0.75) : null}
            <Text
              modifiers={[
                font({ size: props.revealed ? 23 : 28, weight: 'heavy', design: 'rounded' }),
                foregroundStyle(ink),
                lineLimit(props.revealed ? 2 : 1),
                minimumScaleFactor(0.5),
                multilineTextAlignment('center'),
                invalidatableContent(),
              ]}
            >
              {props.revealed ? current.translation : current.term}
            </Text>
            {props.revealed ? null : note(labels.hint, 0.9)}
          </VStack>
        </VStack>
      </Button>
    );
  };

  const white = '#FFFFFF';
  const tint = (value: string) => foregroundStyle(value);

  const counter = () => (
    <ZStack modifiers={[fixedSize()]}>
      <Capsule modifiers={[tint(tile.fg), opacity(0.2)]} />
      <Text
        modifiers={[
          font({ size: 12, weight: 'bold', design: 'rounded' }),
          monospacedDigit(),
          tint(tile.fg),
          padding({ horizontal: 10, vertical: 4 }),
        ]}
      >
        {position + 1 + ' / ' + total}
      </Text>
    </ZStack>
  );

  const mosaic = (current: number) => {
    const slots = Math.min(total, 12);
    const filled = Math.ceil(((current + 1) / total) * slots);
    return (
      <HStack spacing={3}>
        {Array.from({ length: slots }, (_, i) => (
          <RoundedRectangle
            key={i}
            cornerRadius={2}
            modifiers={[
              frame({ width: 9, height: 9 }),
              tint(tile.fg),
              opacity(i < filled ? 0.95 : 0.25),
            ]}
          />
        ))}
      </HStack>
    );
  };

  const answerPanel = (current: WidgetWord) => (
    <ZStack modifiers={[fixedSize({ vertical: true })]}>
      <RoundedRectangle
        cornerRadius={16}
        modifiers={[tint(props.revealed ? white : tile.fg), opacity(props.revealed ? 0.96 : 0.18)]}
      />
      <HStack alignment="center" spacing={6} modifiers={[padding({ horizontal: 10, vertical: 9 })]}>
        {props.revealed || small ? null : (
          <Image systemName="hand.tap.fill" size={12} modifiers={[tint(tile.fg), opacity(0.9)]} />
        )}
        <Text
          modifiers={[
            props.revealed
              ? font({ size: small ? 20 : 24, weight: 'heavy', design: 'rounded' })
              : font({ size: 12, weight: 'semibold', design: 'rounded' }),
            tint(props.revealed ? tile.bg : tile.fg),
            lineLimit(1),
            minimumScaleFactor(0.5),
          ]}
        >
          {props.revealed ? current.translation : labels.hint}
        </Text>
        <Spacer />
        {props.revealed ? (
          <Image systemName="arrow.right.circle.fill" size={20} modifiers={[tint(tile.bg)]} />
        ) : null}
      </HStack>
    </ZStack>
  );

  const decor = (current: WidgetWord) => (
    <ZStack alignment="bottomTrailing" modifiers={[fill]}>
      <Circle
        modifiers={[
          frame({ width: 120, height: 120 }),
          tint(white),
          opacity(0.12),
          offset({ x: 34, y: -20 }),
        ]}
      />
      <RoundedRectangle
        cornerRadius={20}
        modifiers={[
          frame({ width: 64, height: 64 }),
          tint(tile.fg),
          opacity(0.1),
          rotationEffect(18),
          offset({ x: -10, y: -78 }),
        ]}
      />
      <Text
        modifiers={[
          font({ size: 96, weight: 'heavy', design: 'rounded' }),
          tint(tile.fg),
          opacity(0.1),
          offset({ x: 14, y: 22 }),
        ]}
      >
        {current.term.charAt(0).toUpperCase()}
      </Text>
    </ZStack>
  );

  const cardView = (current: WidgetWord) => (
    <Button onPress={onTap} modifiers={[buttonStyle('plain')]}>
      <ZStack
        alignment="topLeading"
        modifiers={[fill, contentShape(shapes.rectangle()), containerBackground(tile.bg, 'widget')]}
      >
        {decor(current)}
        <VStack alignment="leading" spacing={0} modifiers={[padding({ all: 4 }), fill]}>
          {counter()}
          <Spacer modifiers={[frame({ height: 6 })]} />
          <Text
            modifiers={[
              font({ size: small ? 30 : 38, weight: 'heavy', design: 'rounded' }),
              tint(tile.fg),
              lineLimit(2),
              minimumScaleFactor(0.5),
            ]}
          >
            {current.term}
          </Text>
          <Spacer />
          {answerPanel(current)}
          {small ? null : <Spacer modifiers={[frame({ height: 8 })]} />}
          {small ? null : mosaic(position)}
        </VStack>
      </ZStack>
    </Button>
  );

  if (family.indexOf('accessory') === 0) {
    return word ? (
      accessoryView(word)
    ) : (
      <Text modifiers={[font({ size: 13, weight: 'semibold' }), lineLimit(2)]}>
        {labels.emptyBody}
      </Text>
    );
  }
  return word ? cardView(word) : emptyView();
};

export const wordWidget = createWidget<WordWidgetProps>('WordWidget', layout);
