import { Image } from 'expo-image';
import { CheckCircle2, CirclePause, Download } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { AppText, ProgressBar, Surface } from '@/components/primitives';
import type { Story } from '@/fixtures/catalog';
import { color, radii, space } from '@/theme';

type State = 'downloaded' | 'downloading' | 'paused';
type Props = { story: Story; state: State; progress: number; size: string };

export function DownloadPreviewRow({ story, state, progress, size }: Props) {
  const Icon =
    state === 'downloaded'
      ? CheckCircle2
      : state === 'paused'
        ? CirclePause
        : Download;
  return (
    <Surface variant="outlined" style={styles.row}>
      <Image source={story.cover} contentFit="cover" style={styles.cover} />
      <View style={styles.copy}>
        <AppText variant="label" numberOfLines={1}>
          {story.title}
        </AppText>
        <AppText variant="metadata" tone="secondary">
          {size} · {state}
        </AppText>
        <ProgressBar
          progress={progress}
          accessibilityLabel={`${story.title} download progress`}
        />
      </View>
      <Icon
        size={19}
        color={
          state === 'downloaded' ? color.status.success : color.accent.primary
        }
      />
    </Surface>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    padding: space[3],
  },
  cover: { width: 48, height: 66, borderRadius: radii.xs },
  copy: { flex: 1, gap: space[2] },
});
