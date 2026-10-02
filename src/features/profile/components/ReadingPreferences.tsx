import { StyleSheet, Switch, View } from 'react-native';
import Slider from '@react-native-community/slider';
import { AppText, SegmentedControl } from '@/components/primitives';
import { setPreferences, useLibrary } from '@/services/localLibrary';
import { color, space } from '@/theme';

export function ReadingPreferences() {
  const { state } = useLibrary();
  const prefs = state.preferences;
  return (
    <View style={styles.root}>
      <View style={styles.section}>
        <AppText variant="eyebrow" tone="brand">
          Page flow
        </AppText>
        <AppText variant="h3">Reading direction</AppText>
        <AppText variant="bodySmall" tone="secondary">
          Choose how to move through image pages.
        </AppText>
        <SegmentedControl
          options={[
            { value: 'ltr', label: 'Left to right' },
            { value: 'rtl', label: 'Right to left' },
            { value: 'vertical', label: 'Vertical' },
          ]}
          value={prefs.direction}
          onChange={(direction) => void setPreferences({ direction })}
        />
      </View>
      <View style={styles.section}>
        <AppText variant="eyebrow" tone="brand">
          Text stories
        </AppText>
        <View style={styles.row}>
          <AppText variant="h3" style={styles.copy}>
            Text size
          </AppText>
          <AppText variant="label" tone="brand">
            {prefs.fontSize} pt
          </AppText>
        </View>
        <Slider
          minimumValue={14}
          maximumValue={30}
          step={1}
          value={prefs.fontSize}
          onSlidingComplete={(fontSize) => void setPreferences({ fontSize })}
          minimumTrackTintColor={color.accent.primary}
          thumbTintColor={color.accent.primary}
          accessibilityLabel="Text size"
        />
        <AppText variant="label">Page theme</AppText>
        <SegmentedControl
          options={[
            { value: 'paper', label: 'Warm paper' },
            { value: 'night', label: 'Night' },
          ]}
          value={prefs.theme}
          onChange={(theme) => void setPreferences({ theme })}
        />
      </View>
      <View style={styles.section}>
        <AppText variant="eyebrow" tone="brand">
          Feel
        </AppText>
        <View style={styles.row}>
          <View style={styles.copy}>
            <AppText variant="label">Gentle haptics</AppText>
            <AppText variant="bodySmall" tone="secondary">
              A subtle response to each action.
            </AppText>
          </View>
          <Switch
            accessibilityLabel="Gentle haptics"
            value={prefs.haptics}
            onValueChange={(haptics) => void setPreferences({ haptics })}
            trackColor={{
              true: color.accent.muted,
              false: color.border.subtle,
            }}
            thumbColor={color.accent.primary}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: space[8] },
  section: {
    gap: space[3],
    paddingBottom: space[6],
    borderBottomWidth: 1,
    borderBottomColor: color.border.subtle,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  copy: { flex: 1, gap: space[1] },
});
