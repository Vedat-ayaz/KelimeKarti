import { NavigationAction, usePreventRemove } from '@react-navigation/native';
import { useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';
import { strings } from '../../constants/appStrings';

type Navigation = { dispatch(action: NavigationAction): void };

// Çıkış izni state'te tutulur: usePreventRemove native geri tuşunu da bilsin.
export function usePracticeExit(navigation: Navigation): (action: NavigationAction) => void {
  const [canLeave, setCanLeave] = useState(false);
  const pendingAction = useRef<NavigationAction | null>(null);

  const leave = (action: NavigationAction) => {
    pendingAction.current = action;
    setCanLeave(true);
  };

  useEffect(() => {
    if (canLeave && pendingAction.current) {
      const action = pendingAction.current;
      pendingAction.current = null;
      navigation.dispatch(action);
    }
  }, [canLeave, navigation]);

  usePreventRemove(!canLeave, ({ data }) => {
    Alert.alert(strings.exitTitle, strings.exitBody, [
      { text: strings.cancel, style: 'cancel' },
      { text: strings.exit, style: 'destructive', onPress: () => leave(data.action) },
    ]);
  });

  return leave;
}
