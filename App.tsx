import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import {
  BricolageGrotesque_500Medium,
  BricolageGrotesque_700Bold,
  BricolageGrotesque_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/bricolage-grotesque';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootNavigator } from './src/navigation/RootNavigator';
import { useSettingsStore } from './src/stores/useSettingsStore';
import { useWordsStore } from './src/stores/useWordsStore';
import { useUpdatePrompt } from './src/update/useUpdatePrompt';
import './src/widget/registerAndroidWidget';
import { syncWidget } from './src/widget/syncWidget';

export default function App() {
  const dark = useColorScheme() === 'dark';
  const [fontsReady, fontError] = useFonts({
    BricolageGrotesque_500Medium,
    BricolageGrotesque_700Bold,
    BricolageGrotesque_800ExtraBold,
  });
  const words = useWordsStore((s) => s.words);
  const hasLoaded = useWordsStore((s) => s.hasLoaded);
  // Widget yalnızca gösterdiği metinler değişince yenilenir; her cevapta değil.
  const widgetKey = useMemo(
    () => JSON.stringify(words.map((word) => [word.term, word.translation])),
    [words],
  );
  const loadSettings = useSettingsStore((s) => s.loadSettings);
  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);
  // Kayıtlar okunmadan eşitlemek widget'a boş liste yazardı.
  useEffect(() => {
    if (hasLoaded) syncWidget(useWordsStore.getState().words);
  }, [hasLoaded, widgetKey]);
  useUpdatePrompt();
  if (!fontsReady && !fontError) return null;
  return (
    <SafeAreaProvider>
      <NavigationContainer theme={dark ? DarkTheme : DefaultTheme}>
        <StatusBar style={dark ? 'light' : 'dark'} />
        <RootNavigator />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
