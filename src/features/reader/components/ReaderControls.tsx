import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  RectangleHorizontal,
  ScanSearch,
  List,
  Settings2,
  StickyNote,
} from 'lucide-react-native';
import Slider from '@react-native-community/slider';
import { AppText } from '@/components/primitives';
import { Tactile } from '@/components/primitives/Tactile';
import type { LucideIcon } from 'lucide-react-native';
import { color, radii, space } from '@/theme';

export function ReaderAction({
  icon: Icon,
  label,
  onPress,
  selected = false,
  disabled = false,
  light = false,
}: {
  icon: LucideIcon;
  label: string;
  onPress: () => void;
  selected?: boolean;
  disabled?: boolean;
  light?: boolean;
}) {
  return (
    <Tactile
      accessibilityLabel={label}
      accessibilityHint={
        label === 'Artwork'
          ? 'Open landscape view. Tap the page to show controls.'
          : undefined
      }
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.action,
        selected &&
          (light ? styles.actionSelectedLight : styles.actionSelected),
        disabled && styles.disabled,
      ]}
    >
      <Icon
        size={21}
        color={
          selected
            ? light
              ? color.text.paperSecondary
              : color.accent.primary
            : light
              ? color.text.paper
              : color.text.reader
        }
        strokeWidth={selected ? 2.2 : 1.8}
      />
      <AppText
        variant="metadata"
        tone={light ? 'paper' : 'reader'}
        style={styles.actionLabel}
      >
        {label}
      </AppText>
    </Tactile>
  );
}

export function ReaderControls({
  title,
  index,
  count,
  back,
  go,
  chapters,
  settings,
  note,
  bookmark,
  bookmarked,
  onArtwork,
  onFocus,
  sectionLabel,
  supportsArtwork,
  light = false,
}: {
  title: string;
  index: number;
  count: number;
  back: () => void;
  go: (index: number) => void;
  chapters: () => void;
  settings: () => void;
  note: () => void;
  bookmark: () => void;
  bookmarked: boolean;
  onArtwork: () => void;
  onFocus: () => void;
  sectionLabel: string;
  supportsArtwork: boolean;
  light?: boolean;
}) {
  const insets = useSafeAreaInsets();
  return (
    <>
      <View
        style={[
          styles.top,
          light && styles.topLight,
          { paddingTop: Math.max(insets.top, space[3]) },
        ]}
      >
        <ReaderAction
          icon={ArrowLeft}
          label="Back"
          onPress={back}
          light={light}
        />
        <View style={styles.title}>
          <AppText
            variant="label"
            tone={light ? 'paper' : 'reader'}
            numberOfLines={1}
          >
            {title}
          </AppText>
          <AppText
            variant="metadata"
            tone={light ? 'paperSecondary' : 'reader'}
          >
            {sectionLabel} {index + 1} of {count}
          </AppText>
        </View>
        <ReaderAction
          icon={Bookmark}
          label="Bookmark"
          selected={bookmarked}
          onPress={bookmark}
          light={light}
        />
      </View>
      <View
        style={[
          styles.bottom,
          light && styles.bottomLight,
          { bottom: Math.max(insets.bottom, space[3]) },
        ]}
      >
        <View style={styles.paging}>
          <ReaderAction
            icon={ChevronLeft}
            label="Previous"
            disabled={index === 0}
            onPress={() => go(index - 1)}
            light={light}
          />
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={Math.max(1, count - 1)}
            step={1}
            value={index}
            onSlidingComplete={go}
            disabled={count <= 1}
            minimumTrackTintColor={
              light ? color.text.paperSecondary : color.accent.primary
            }
            maximumTrackTintColor={
              light ? color.border.subtle : color.text.secondary
            }
            thumbTintColor={
              light ? color.text.paperSecondary : color.accent.primary
            }
            accessibilityLabel="Reading position"
          />
          <ReaderAction
            icon={ChevronRight}
            label="Next"
            disabled={index === count - 1}
            onPress={() => go(index + 1)}
            light={light}
          />
        </View>
        <View style={[styles.divider, light && styles.dividerLight]} />
        <View style={styles.tools}>
          <ReaderAction
            icon={List}
            label={`${sectionLabel}s`}
            onPress={chapters}
            light={light}
          />
          {supportsArtwork && (
            <ReaderAction
              icon={RectangleHorizontal}
              label="Artwork"
              onPress={onArtwork}
              light={light}
            />
          )}
          {supportsArtwork && (
            <ReaderAction icon={ScanSearch} label="Focus" onPress={onFocus} />
          )}
          <ReaderAction
            icon={StickyNote}
            label="Note"
            onPress={note}
            light={light}
          />
          <ReaderAction
            icon={Settings2}
            label="Options"
            onPress={settings}
            light={light}
          />
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  top: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: space[3],
    paddingBottom: space[3],
    backgroundColor: color.reader.surface,
    borderBottomWidth: 1,
    borderBottomColor: color.border.subtle,
  },
  topLight: {
    backgroundColor: color.background.paper,
    borderBottomColor: color.border.subtle,
  },
  title: {
    flex: 1,
    alignItems: 'flex-start',
    paddingHorizontal: space[3],
    gap: space[1],
  },
  bottom: {
    position: 'absolute',
    left: space[4],
    right: space[4],
    paddingHorizontal: space[2],
    paddingVertical: space[1],
    borderRadius: radii.lg,
    backgroundColor: color.reader.surface,
    borderWidth: 1,
    borderColor: color.border.subtle,
  },
  bottomLight: {
    backgroundColor: color.background.paper,
    borderColor: color.border.subtle,
  },
  paging: { flexDirection: 'row', alignItems: 'center' },
  tools: { flexDirection: 'row', justifyContent: 'space-around' },
  divider: {
    height: 1,
    backgroundColor: color.text.secondary,
    opacity: 0.24,
    marginHorizontal: space[3],
  },
  dividerLight: { backgroundColor: color.border.subtle, opacity: 1 },
  slider: { flex: 1 },
  action: {
    minWidth: 52,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[1],
    padding: space[1],
    borderRadius: radii.md,
  },
  actionSelected: { backgroundColor: color.background.reader },
  actionSelectedLight: { backgroundColor: color.reader.focusTint },
  actionLabel: { fontSize: 10 },
  disabled: { opacity: 0.35 },
});
