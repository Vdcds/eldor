import { useMemo } from 'react';
import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Pause, Play, X } from 'lucide-react-native';
import { AppText, IconButton } from '@/components/primitives';
import { Tactile } from '@/components/primitives/Tactile';
import { CoverArtwork } from '@/components/content/CoverArtwork';
import { useAudioPlayback } from '../context/AudioPlaybackProvider';
import {
  formatAudioTime,
  formatSleepCountdown,
} from '../utils/audioFormatting';
import { color, radii, space } from '@/theme';

export function MiniAudioPlayer() {
  const router = useRouter();
  const { track, status, sleepTimer, togglePlay, stop } = useAudioPlayback();
  const progressPercent =
    status.duration > 0
      ? Math.max(0, Math.min(100, (status.currentTime / status.duration) * 100))
      : 0;
  const fillStyle = useMemo(
    () => ({ width: `${progressPercent}%` as const }),
    [progressPercent],
  );
  if (!track) return null;

  const sleepSuffix =
    sleepTimer.mode !== 'off'
      ? ` · Sleep ${formatSleepCountdown(sleepTimer.mode, sleepTimer.remainingSeconds)}`
      : '';

  return (
    <View style={styles.root}>
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, fillStyle]} />
      </View>
      <View style={styles.container}>
        <Tactile
          style={styles.body}
          accessibilityLabel={`Open audiobook player for ${track.title}`}
          onPress={() =>
            router.push({
              pathname: '/audiobook/[documentId]' as never,
              params: { documentId: track.itemId },
            })
          }
        >
          <View style={styles.cover}>
            <CoverArtwork
              uri={track.coverUri}
              title={track.title}
              audio
              caption={false}
            />
          </View>
          <View style={styles.copy}>
            <AppText variant="label" numberOfLines={1}>
              {track.title}
            </AppText>
            <AppText variant="metadata" tone="secondary" numberOfLines={1}>
              {status.playing ? 'Playing' : 'Paused'} ·{' '}
              {formatAudioTime(status.currentTime)}
              {status.duration > 0
                ? ` / ${formatAudioTime(status.duration)}`
                : ''}
              {sleepSuffix}
            </AppText>
          </View>
        </Tactile>
        <IconButton
          icon={status.playing ? Pause : Play}
          label={status.playing ? 'Pause audiobook' : 'Play audiobook'}
          onPress={togglePlay}
        />
        <IconButton icon={X} label="Close audiobook player" onPress={stop} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    backgroundColor: color.background.surface,
    borderTopWidth: 1,
    borderTopColor: color.border.subtle,
  },
  progressTrack: {
    height: 2,
    width: '100%',
    backgroundColor: color.border.subtle,
    overflow: 'hidden',
  },
  progressFill: {
    height: 2,
    backgroundColor: color.accent.primary,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    paddingHorizontal: space[4],
    paddingVertical: space[2],
  },
  body: {
    flex: 1,
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
  },
  cover: {
    width: 34,
    height: 44,
    borderRadius: radii.xs,
    overflow: 'hidden',
  },
  copy: { flex: 1, gap: space[1] },
});
