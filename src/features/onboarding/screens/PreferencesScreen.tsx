import { useState } from 'react';
import { useRouter } from 'expo-router';
import { setPreferences } from '@/services/localLibrary';
import { ScrollView, StyleSheet, View } from 'react-native';
import { ArrowLeft } from 'lucide-react-native';
import {
  AppButton,
  AppText,
  IconButton,
  Screen,
  SegmentedControl,
  Surface,
} from '@/components/primitives';
import { color, space } from '@/theme';

const directions = [
  { value: 'ltr', label: 'Left to Right' },
  { value: 'rtl', label: 'Right to Left' },
  { value: 'vertical', label: 'Vertical' },
] as const;

export function PreferencesScreen() {
  const router = useRouter();
  const [direction, setDirection] =
    useState<(typeof directions)[number]['value']>('ltr');

  async function continueFlow() {
    await setPreferences({ direction });
    router.push('/import');
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <IconButton
          icon={ArrowLeft}
          label="Back"
          onPress={() => router.back()}
        />
        <View style={styles.heading}>
          <AppText variant="eyebrow" tone="brand">
            01 / Make it yours
          </AppText>
          <AppText variant="display">How do you read?</AppText>
          <AppText tone="secondary">
            Set your reading direction. You can change it anytime.
          </AppText>
        </View>
        <View style={styles.section}>
          <AppText variant="h2">Reading direction</AppText>
          <SegmentedControl
            options={directions}
            value={direction}
            onChange={setDirection}
          />
          <AppText variant="bodySmall" tone="secondary">
            Choose the direction that feels natural for your stories.
          </AppText>
        </View>
        <Surface style={styles.offline}>
          <View style={styles.offlineCopy}>
            <AppText variant="label">Yours, even offline</AppText>
            <AppText variant="bodySmall" tone="secondary">
              Imported stories stay on this device. Eldor leaves your original
              files untouched.
            </AppText>
          </View>
        </Surface>
      </ScrollView>
      <View style={styles.footer}>
        <AppButton label="Continue" onPress={() => void continueFlow()} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: space[10], paddingTop: space[5], paddingBottom: space[8] },
  heading: { gap: space[2] },
  section: { gap: space[3] },
  offline: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: space[5],
    gap: space[3],
  },
  offlineCopy: { flex: 1, gap: space[1] },
  footer: {
    paddingVertical: space[3],
    backgroundColor: color.background.primary,
  },
});
