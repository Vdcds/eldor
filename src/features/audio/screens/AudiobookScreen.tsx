import { useEffect, useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Slider from '@react-native-community/slider';
import {
  FastForward,
  Gauge,
  Moon,
  Pause,
  Play,
  Rewind,
} from 'lucide-react-native';
import {
  AppText,
  Chip,
  EmptyState,
  IconButton,
  Screen,
} from '@/components/primitives';
import { CoverArtwork } from '@/components/content/CoverArtwork';
import { PageHeader } from '@/components/content/PageHeader';
import { Tactile } from '@/components/primitives/Tactile';
import { readableTitle } from '@/services/libraryLogic';
import { messageOf, useLibrary } from '@/services/localLibrary';
import { requireFiles } from '@/services/nativeFiles';
import { selectionFeedback } from '@/services/feedback';
import { useAudioPlayback } from '../context/AudioPlaybackProvider';
import {
  AUDIO_SPEEDS,
  SLEEP_TIMER_PRESETS,
  formatAudioTime,
  formatRemainingTime,
  formatSleepCountdown,
} from '../utils/audioFormatting';
import { color, radii, space } from '@/theme';

export function AudiobookScreen() {
  const { documentId } = useLocalSearchParams<{ documentId: string }>();
  const { items, state } = useLibrary();
  const playback = useAudioPlayback();
  const item = items.find(
    (value) => value.id === documentId && value.format === 'audio',
  );
  const [errorState, setErrorState] = useState<{
    itemId: string;
    message: string;
  } | null>(null);
  const [panel, setPanel] = useState<'speed' | 'sleep' | null>(null);
  const [scrubTime, setScrubTime] = useState<number | null>(null);
  const error =
    item && errorState?.itemId === item.id ? errorState.message : '';

  useEffect(() => {
    if (!item) return;
    if (playback.track?.itemId === item.id) return;
    let active = true;
    void requireFiles()
      .audioSource(item.id)
      .then((source) => {
        if (!active) return;
        setErrorState(null);
        playback.openTrack({
          itemId: item.id,
          source,
          title: readableTitle(item),
          author: item.author,
          coverUri: item.coverUri,
          resumeAt: state.audioPositions?.[item.id] ?? 0,
        });
      })
      .catch((reason) => {
        if (active)
          setErrorState({ itemId: item.id, message: messageOf(reason) });
      });
    return () => {
      active = false;
    };
  }, [item, playback, state.audioPositions]);

  if (!item)
    return (
      <Screen>
        <PageHeader title="Audiobook unavailable" back />
        <EmptyState
          title="This audiobook isn't here"
          description="Import the file again to listen."
        />
      </Screen>
    );
  if (error)
    return (
      <Screen>
        <PageHeader title="Audiobook" back />
        <AppText>{error}</AppText>
      </Screen>
    );
  if (playback.track?.itemId !== item.id)
    return (
      <Screen>
        <PageHeader title="Audiobook" back />
        <EmptyState
          title="Opening audiobook…"
          description="Getting your local file ready."
        />
      </Screen>
    );

  const {
    status,
    speed,
    sleepTimer,
    modeError,
    togglePlay,
    seekTo,
    skip,
    setSpeed,
    setSleepTimer,
  } = playback;
  const title = readableTitle(item);
  const duration = status.duration;
  const displayTime = scrubTime ?? status.currentTime;
  const sleepActive = sleepTimer.mode !== 'off';
  const sleepLabel = sleepActive
    ? `Sleep · ${formatSleepCountdown(sleepTimer.mode, sleepTimer.remainingSeconds)}`
    : 'Sleep timer';

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <PageHeader title="Now listening" back />
        {modeError ? (
          <AppText variant="bodySmall" tone="secondary">
            {modeError}
          </AppText>
        ) : null}
        <View style={styles.art}>
          <CoverArtwork
            uri={item.coverUri}
            title={title}
            audio
            caption={false}
          />
        </View>
        <View style={styles.copy}>
          <AppText variant="h2" style={styles.title}>
            {title}
          </AppText>
          <AppText tone="secondary">
            {item.author || 'Audiobook'}
            {duration > 0 ? ` · ${formatAudioTime(duration)}` : ''}
          </AppText>
        </View>
        <View style={styles.timeline}>
          <Slider
            value={displayTime}
            maximumValue={Math.max(duration, 1)}
            minimumTrackTintColor={color.accent.primary}
            maximumTrackTintColor={color.border.subtle}
            thumbTintColor={color.accent.primary}
            onValueChange={setScrubTime}
            onSlidingComplete={(value) => {
              setScrubTime(null);
              seekTo(value);
            }}
            accessibilityLabel="Audiobook position"
            disabled={!status.isLoaded || duration <= 0}
          />
          <View style={styles.time}>
            <AppText variant="metadata" tone="secondary">
              {formatAudioTime(displayTime)}
            </AppText>
            <AppText variant="metadata" tone="secondary">
              {formatRemainingTime(displayTime, duration)}
            </AppText>
          </View>
        </View>
        <View style={styles.controls}>
          <IconButton
            icon={Rewind}
            label="Back 15 seconds"
            onPress={() => skip(-15)}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={status.playing ? 'Pause' : 'Play'}
            onPress={togglePlay}
            style={styles.play}
          >
            {status.playing ? (
              <Pause
                size={29}
                color={color.text.onAccent}
                fill={color.text.onAccent}
              />
            ) : (
              <Play
                size={29}
                color={color.text.onAccent}
                fill={color.text.onAccent}
              />
            )}
          </Pressable>
          <IconButton
            icon={FastForward}
            label="Forward 30 seconds"
            onPress={() => skip(30)}
          />
        </View>
        <View style={styles.utilities}>
          <Tactile
            style={[
              styles.pill,
              (panel === 'speed' || speed !== 1) && styles.pillActive,
            ]}
            accessibilityLabel={`Playback speed ${speed} times`}
            onPress={() =>
              setPanel((current) => (current === 'speed' ? null : 'speed'))
            }
          >
            <Gauge size={16} color={color.accent.primary} />
            <AppText variant="label" tone="brand">
              {speed}×
            </AppText>
          </Tactile>
          <Tactile
            style={[
              styles.pill,
              (panel === 'sleep' || sleepActive) && styles.pillActive,
            ]}
            accessibilityLabel={sleepLabel}
            onPress={() =>
              setPanel((current) => (current === 'sleep' ? null : 'sleep'))
            }
          >
            <Moon size={16} color={color.accent.primary} />
            <AppText variant="label" tone="brand">
              {sleepLabel}
            </AppText>
          </Tactile>
        </View>
        {panel === 'speed' && (
          <View style={styles.panel}>
            <AppText variant="metadata" tone="secondary">
              Playback speed
            </AppText>
            <View style={styles.chips}>
              {AUDIO_SPEEDS.map((value) => (
                <Chip
                  key={value}
                  label={`${value}×`}
                  selected={speed === value}
                  onPress={() => {
                    setSpeed(value);
                    selectionFeedback();
                  }}
                />
              ))}
            </View>
          </View>
        )}
        {panel === 'sleep' && (
          <View style={styles.panel}>
            <AppText variant="metadata" tone="secondary">
              Pause automatically after
            </AppText>
            <View style={styles.chips}>
              {SLEEP_TIMER_PRESETS.map((option) => (
                <Chip
                  key={String(option.value)}
                  label={option.label}
                  selected={sleepTimer.preset === option.value}
                  onPress={() => {
                    setSleepTimer(option.value);
                    selectionFeedback();
                  }}
                />
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}
const styles = StyleSheet.create({
  content: { paddingTop: space[4], paddingBottom: space[8], gap: space[5] },
  art: {
    width: '100%',
    maxWidth: 320,
    aspectRatio: 1,
    alignSelf: 'center',
    borderRadius: radii.sm,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: color.border.subtle,
  },
  copy: { gap: space[1], alignItems: 'center' },
  title: { textAlign: 'center' },
  timeline: { gap: space[1] },
  time: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[8],
  },
  play: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: color.accent.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  utilities: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: space[3],
  },
  pill: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[2],
    paddingHorizontal: space[4],
    borderWidth: 1,
    borderColor: color.border.subtle,
    borderRadius: radii.pill,
  },
  pillActive: {
    borderColor: color.border.selected,
    backgroundColor: color.background.selected,
  },
  panel: {
    padding: space[4],
    gap: space[3],
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: color.border.subtle,
    backgroundColor: color.background.surface,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
});
