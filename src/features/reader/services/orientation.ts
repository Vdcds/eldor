import { Platform } from 'react-native';
import * as ScreenOrientation from 'expo-screen-orientation';

// Serialize changes so quickly entering/leaving artwork cannot leave the shell rotated.
let pending: Promise<void> = Promise.resolve();
export function setReaderOrientation(landscape: boolean) {
  if (Platform.OS === 'web') return Promise.resolve();
  pending = pending
    .catch(() => {})
    .then(() =>
      ScreenOrientation.lockAsync(
        landscape
          ? ScreenOrientation.OrientationLock.LANDSCAPE
          : ScreenOrientation.OrientationLock.PORTRAIT_UP,
      ),
    );
  return pending;
}
