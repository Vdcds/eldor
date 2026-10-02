import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText, ProgressBar } from '@/components/primitives';
import type { Story } from '@/fixtures/catalog';
import { space } from '@/theme';
import { StoryCover } from './StoryCover';

type Props = { story: Story; compact?: boolean };

export function StoryCard({ story, compact = false }: Props) {
  const router = useRouter();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Open ${story.title}`}
      onPress={() =>
        router.push({
          pathname: '/series/[seriesId]',
          params: { seriesId: story.id },
        })
      }
      style={(state) => [styles.root, state.pressed && styles.pressed]}
    >
      <StoryCover story={story} compact={compact} />
      <View style={styles.copy}>
        <AppText variant="label" numberOfLines={1}>
          {story.title}
        </AppText>
        <AppText variant="metadata" tone="secondary" numberOfLines={1}>
          {story.author}
        </AppText>
        {story.progress > 0 && <ProgressBar progress={story.progress} />}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { gap: space[2] },
  pressed: { opacity: 0.78 },
  copy: { gap: space[1] },
});
