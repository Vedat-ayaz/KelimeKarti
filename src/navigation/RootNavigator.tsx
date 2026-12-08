import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { strings } from '../constants/appStrings';
import { AddEditWordScreen } from '../screens/AddEditWordScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { WordPacksScreen } from '../screens/packs/WordPacksScreen';
import { screenText } from '../screens/screenText';
import { SettingsScreen } from '../screens/SettingsScreen';
import { PracticeScreen } from '../screens/PracticeScreen';
import { PracticeSummaryScreen } from '../screens/PracticeSummaryScreen';
import { RootStackParamList } from './types';
import { useAppColors } from '../theme/colors';
import { display } from '../theme/type';

const Stack = createNativeStackNavigator<RootStackParamList>();
export function RootNavigator() {
  const colors = useAppColors();
  return (
    <Stack.Navigator
      screenOptions={{
        headerShadowVisible: false,
        headerBackButtonDisplayMode: 'minimal',
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        headerTitleStyle: { fontFamily: display.bold, fontSize: 18 },
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
      <Stack.Screen
        name="AddEditWord"
        component={AddEditWordScreen}
        options={{ title: strings.addWord }}
      />
      <Stack.Screen
        name="WordPacks"
        component={WordPacksScreen}
        options={{ title: screenText.packsTitle }}
      />
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ title: screenText.settingsTitle }}
      />
      <Stack.Screen
        name="Practice"
        component={PracticeScreen}
        options={{
          title: strings.startPractice,
          gestureEnabled: false,
          headerBackButtonMenuEnabled: false,
        }}
      />
      <Stack.Screen
        name="PracticeSummary"
        component={PracticeSummaryScreen}
        options={{ title: strings.summary, headerBackVisible: false, gestureEnabled: false }}
      />
    </Stack.Navigator>
  );
}
