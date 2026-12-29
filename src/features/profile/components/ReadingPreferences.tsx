import { StyleSheet, Switch, View } from 'react-native';
import Slider from '@react-native-community/slider';
import { AppText, SegmentedControl } from '@/components/primitives';
import { setPreferences, useLibrary } from '@/services/localLibrary';
import type {
  LineHeightPreset,
  MarginPreset,
  PageTurnAnimation,
  ProseFont,
  ReaderTheme,
} from '@/types/library';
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
          Choose how to move through image pages. Manga defaults to right to
          left.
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
        <AppText variant="label">Page turn animation</AppText>
        <SegmentedControl
          options={
            [
              { value: 'slide', label: 'Slide' },
              { value: 'curl', label: 'Page curl' },
              { value: 'none', label: 'Instant' },
            ] satisfies { value: PageTurnAnimation; label: string }[]
          }
          value={prefs.pageAnimation ?? 'slide'}
          onChange={(pageAnimation) => void setPreferences({ pageAnimation })}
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
          options={
            [
              { value: 'paper', label: 'Warm paper' },
              { value: 'sepia', label: 'Sepia' },
              { value: 'night', label: 'Night' },
              { value: 'oled', label: 'OLED black' },
            ] satisfies { value: ReaderTheme; label: string }[]
          }
          value={prefs.theme}
          onChange={(theme) => void setPreferences({ theme })}
        />
        <AppText variant="label">Typeface</AppText>
        <SegmentedControl
          options={
            [
              { value: 'serif', label: 'Serif' },
              { value: 'sans', label: 'Sans' },
              { value: 'mono', label: 'Mono' },
            ] satisfies { value: ProseFont; label: string }[]
          }
          value={prefs.proseFont ?? 'serif'}
          onChange={(proseFont) => void setPreferences({ proseFont })}
        />
        <AppText variant="label">Line spacing</AppText>
        <SegmentedControl
          options={
            [
              { value: 'compact', label: 'Compact' },
              { value: 'comfortable', label: 'Normal' },
              { value: 'relaxed', label: 'Relaxed' },
            ] satisfies { value: LineHeightPreset; label: string }[]
          }
          value={prefs.lineHeight ?? 'comfortable'}
          onChange={(lineHeight) => void setPreferences({ lineHeight })}
        />
        <AppText variant="label">Page margins</AppText>
        <SegmentedControl
          options={
            [
              { value: 'narrow', label: 'Narrow' },
              { value: 'balanced', label: 'Balanced' },
              { value: 'wide', label: 'Wide' },
            ] satisfies { value: MarginPreset; label: string }[]
          }
          value={prefs.margins ?? 'balanced'}
          onChange={(margins) => void setPreferences({ margins })}
        />
      </View>
      <View style={styles.section}>
        <AppText variant="eyebrow" tone="brand">
          Feel
        </AppText>
        <View style={styles.row}>
          <View style={styles.copy}>
            <AppText variant="label">Minimal reading footer</AppText>
            <AppText variant="bodySmall" tone="secondary">
              Show a quiet progress bar, page count, and clock while reading.
            </AppText>
          </View>
          <Switch
            accessibilityLabel="Minimal reading footer"
            value={prefs.showReadingFooter !== false}
            onValueChange={(showReadingFooter) =>
              void setPreferences({ showReadingFooter })
            }
            trackColor={{
              true: color.accent.muted,
              false: color.border.subtle,
            }}
            thumbColor={color.accent.primary}
          />
        </View>
        <View style={styles.row}>
          <View style={styles.copy}>
            <AppText variant="label">Keep screen awake</AppText>
            <AppText variant="bodySmall" tone="secondary">
              Prevent the display from sleeping while reading.
            </AppText>
          </View>
          <Switch
            accessibilityLabel="Keep screen awake"
            value={prefs.keepAwake !== false}
            onValueChange={(keepAwake) => void setPreferences({ keepAwake })}
            trackColor={{
              true: color.accent.muted,
              false: color.border.subtle,
            }}
            thumbColor={color.accent.primary}
          />
        </View>
        <View style={styles.row}>
          <View style={styles.copy}>
            <AppText variant="label">Volume keys turn pages</AppText>
            <AppText variant="bodySmall" tone="secondary">
              Use the phone volume buttons for next and previous page.
            </AppText>
          </View>
          <Switch
            accessibilityLabel="Volume keys turn pages"
            value={prefs.volumePaging !== false}
            onValueChange={(volumePaging) =>
              void setPreferences({ volumePaging })
            }
            trackColor={{
              true: color.accent.muted,
              false: color.border.subtle,
            }}
            thumbColor={color.accent.primary}
          />
        </View>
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
