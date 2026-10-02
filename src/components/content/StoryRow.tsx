import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { ChevronRight } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText, ProgressBar } from '@/components/primitives';
import type { Story } from '@/fixtures/catalog';
import { color, radii, space } from '@/theme';

type Props = { story: Story; subtitle?: string };

export function StoryRow({ story, subtitle }: Props) {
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
      style={(state) => [styles.row, state.pressed && styles.pressed]}
    >
      <Image source={story.cover} contentFit="cover" style={styles.cover} />
      <View style={styles.copy}>
        <AppText variant="label" numberOfLines={1}>
          {story.title}
        </AppText>
        <AppText variant="bodySmall" tone="secondary" numberOfLines={1}>
          {subtitle ?? story.location}
        </AppText>
        {story.progress > 0 && <ProgressBar progress={story.progress} />}
      </View>
      <ChevronRight size={19} color={color.text.secondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 90,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
  },
  pressed: { opacity: 0.72 },
  cover: { width: 54, height: 74, borderRadius: radii.xs },
  copy: { flex: 1, gap: space[1] },
});
