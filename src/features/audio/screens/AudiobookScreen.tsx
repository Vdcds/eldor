import { useEffect, useRef, useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Slider from '@react-native-community/slider';
import {
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
} from 'expo-audio';
import { Pause, Play, Rewind, FastForward } from 'lucide-react-native';
import {
  AppText,
  EmptyState,
  IconButton,
  Screen,
} from '@/components/primitives';
import { CoverArtwork } from '@/components/content/CoverArtwork';
import { PageHeader } from '@/components/content/PageHeader';
import { Tactile } from '@/components/primitives/Tactile';
import { readableTitle } from '@/services/libraryLogic';
import {
  messageOf,
  recordAudioPosition,
  useLibrary,
} from '@/services/localLibrary';
import { requireFiles } from '@/services/nativeFiles';
import { color, radii, space } from '@/theme';

const time = (value: number) =>
  `${Math.floor(value / 60)}:${String(Math.floor(value % 60)).padStart(2, '0')}`;

export function AudiobookScreen() {
  const { documentId } = useLocalSearchParams<{ documentId: string }>();
  const { items, state } = useLibrary();
  const item = items.find(
    (value) => value.id === documentId && value.format === 'audio',
  );
  const [source, setSource] = useState<string | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    if (item)
      void requireFiles()
        .audioSource(item.id)
        .then(setSource)
        .catch((reason) => setError(messageOf(reason)));
  }, [item]);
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
  if (!source)
    return (
      <Screen>
        <PageHeader title="Audiobook" back />
        <EmptyState
          title="Opening audiobook…"
          description="Getting your local file ready."
        />
      </Screen>
    );
  return (
    <Player
      key={source}
      source={source}
      title={readableTitle(item)}
      author={item.author}
      itemId={item.id}
      coverUri={item.coverUri}
      resumeAt={state.audioPositions?.[item.id] ?? 0}
    />
  );
}

function Player({
  source,
  title,
  author,
  itemId,
  coverUri,
  resumeAt,
}: {
  source: string;
  title: string;
  author: string;
  itemId: string;
  coverUri?: string;
  resumeAt: number;
}) {
  const player = useAudioPlayer(source, { updateInterval: 500 });
  const status = useAudioPlayerStatus(player);
  const restored = useRef(false);
  const current = useRef(0);
  const [speed, setSpeed] = useState(1);
  const [modeError, setModeError] = useState('');
  useEffect(() => {
    current.current = status.currentTime;
  }, [status.currentTime]);
  useEffect(() => {
    let active = true;
    void setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
      interruptionMode: 'doNotMix',
    })
      .then(() => {
        if (active)
          player.setActiveForLockScreen(true, {
            title,
            artist: author || 'Audiobook',
            albumTitle: 'Eldor Library',
          });
      })
      .catch(() => {
        if (active)
          setModeError('Background playback is unavailable on this build.');
      });
    return () => {
      active = false;
      player.pause();
      player.setActiveForLockScreen(false);
      if (restored.current) void recordAudioPosition(itemId, current.current);
    };
  }, [author, itemId, player, title]);
  useEffect(() => {
    if (!status.isLoaded || restored.current) return;
    restored.current = true;
    if (resumeAt > 0)
      void player.seekTo(Math.min(resumeAt, Math.max(0, status.duration - 3)));
  }, [player, resumeAt, status.duration, status.isLoaded]);
  useEffect(() => {
    if (!restored.current) return;
    if (!status.playing) {
      if (current.current > 0)
        void recordAudioPosition(itemId, current.current);
      return;
    }
    const timer = setInterval(
      () => void recordAudioPosition(itemId, current.current),
      10000,
    );
    return () => clearInterval(timer);
  }, [itemId, status.playing]);
  const duration = Number.isFinite(status.duration) ? status.duration : 0;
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
          <CoverArtwork uri={coverUri} title={title} audio caption={false} />
        </View>
        <View style={styles.copy}>
          <AppText variant="h2">{title}</AppText>
          <AppText tone="secondary">{author || 'Audiobook'}</AppText>
        </View>
        <View style={styles.timeline}>
          <Slider
            value={status.currentTime}
            maximumValue={Math.max(duration, 1)}
            minimumTrackTintColor={color.accent.primary}
            maximumTrackTintColor={color.border.subtle}
            thumbTintColor={color.accent.primary}
            onSlidingComplete={(value) => void player.seekTo(value)}
            accessibilityLabel="Audiobook position"
            disabled={!status.isLoaded || duration <= 0}
          />
          <View style={styles.time}>
            <AppText variant="metadata" tone="secondary">
              {time(status.currentTime)}
            </AppText>
            <AppText variant="metadata" tone="secondary">
              {time(duration)}
            </AppText>
          </View>
        </View>
        <View style={styles.controls}>
          <IconButton
            icon={Rewind}
            label="Back 15 seconds"
            onPress={() =>
              void player.seekTo(Math.max(0, status.currentTime - 15))
            }
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={status.playing ? 'Pause' : 'Play'}
            onPress={() => (status.playing ? player.pause() : player.play())}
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
            onPress={() =>
              void player.seekTo(Math.min(duration, status.currentTime + 30))
            }
          />
        </View>
        <Tactile
          style={styles.speed}
          accessibilityLabel={`Playback speed ${speed} times`}
          onPress={() => {
            const next =
              speed === 1 ? 1.25 : speed === 1.25 ? 1.5 : speed === 1.5 ? 2 : 1;
            player.setPlaybackRate(next);
            setSpeed(next);
          }}
        >
          <AppText variant="label" tone="brand">
            Speed {speed}×
          </AppText>
        </Tactile>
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
  speed: {
    minHeight: 44,
    alignSelf: 'center',
    justifyContent: 'center',
    paddingHorizontal: space[4],
    borderWidth: 1,
    borderColor: color.border.subtle,
    borderRadius: radii.pill,
  },
});
