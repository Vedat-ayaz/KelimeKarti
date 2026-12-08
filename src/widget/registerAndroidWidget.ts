import { isRunningInExpoGo } from 'expo';
import { Platform } from 'react-native';

// Widget görevleri uygulama arayüzü açılmadan başlayabilir; işleyici paket yüklenirken eşzamanlı kaydedilmeli.
if (Platform.OS === 'android' && !isRunningInExpoGo()) {
  /* eslint-disable @typescript-eslint/no-require-imports */
  const { registerWidgetTaskHandler } =
    require('react-native-android-widget') as typeof import('react-native-android-widget');
  const { widgetTaskHandler } = require('./androidWidget') as typeof import('./androidWidget');
  /* eslint-enable @typescript-eslint/no-require-imports */
  registerWidgetTaskHandler(widgetTaskHandler);
}
