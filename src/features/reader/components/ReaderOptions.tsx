import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Slider from '@react-native-community/slider';
import * as Brightness from 'expo-brightness';
import { AppText } from '@/components/primitives';
import { ReadingPreferences } from '@/features/profile/components/ReadingPreferences';
import { color, space } from '@/theme';
export function ReaderOptions() {
  const [brightness, setBrightness] = useState(0.6);
  const [error, setError] = useState('');
  useEffect(() => {
    void Brightness.getBrightnessAsync()
      .then(setBrightness)
      .catch(() => {});
  }, []);
  return (
    <View style={styles.root}>
      <AppText variant="h3">Screen brightness</AppText>
      <Slider
        minimumValue={0.05}
        maximumValue={1}
        value={brightness}
        onSlidingComplete={(value) => {
          setBrightness(value);
          void Brightness.setBrightnessAsync(value).catch(() =>
            setError(
              'Brightness could not be changed. Use your phone’s brightness control.',
            ),
          );
        }}
        minimumTrackTintColor={color.accent.primary}
        thumbTintColor={color.accent.primary}
        accessibilityLabel="Screen brightness"
      />
      {error && <AppText tone="secondary">{error}</AppText>}
      <ReadingPreferences />
    </View>
  );
}
const styles = StyleSheet.create({ root: { gap: space[4] } });
