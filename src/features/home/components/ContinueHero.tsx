import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { ArrowUpRight } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText, ProgressBar } from '@/components/primitives';
import type { Story } from '@/fixtures/catalog';
import { color, radii, space } from '@/theme';

type Props = { story: Story };

export function ContinueHero({ story }: Props) {
  const router = useRouter();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Continue reading ${story.title}`}
      onPress={() =>
        router.push({
          pathname: '/reader/[documentId]',
          params: { documentId: story.id },
        })
      }
      style={(state) => [styles.card, state.pressed && styles.pressed]}
    >
      <Image source={story.cover} contentFit="cover" style={styles.image} />
      <View style={styles.scrim} />
      <View style={styles.copy}>
        <AppText variant="eyebrow" tone="inverse">
          Your story continues
        </AppText>
        <AppText variant="h2" tone="inverse">
          {story.title}
        </AppText>
        <AppText variant="bodySmall" tone="inverse">
          {story.location} · Some Paths Never Fade
        </AppText>
        <View style={styles.progress}>
          <ProgressBar progress={story.progress} />
        </View>
      </View>
      <View style={styles.arrow}>
        <ArrowUpRight size={23} color={color.text.onAccent} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    height: 232,
    borderRadius: radii.lg,
    overflow: 'hidden',
    backgroundColor: color.background.reader,
  },
  pressed: { opacity: 0.83 },
  image: { width: '100%', height: '100%' },
  scrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: color.background.reader,
    opacity: 0.48,
  },
  copy: {
    position: 'absolute',
    left: space[5],
    right: space[10],
    bottom: space[5],
    gap: space[2],
  },
  progress: { maxWidth: 210, marginTop: space[1] },
  arrow: {
    position: 'absolute',
    right: space[4],
    bottom: space[4],
    width: 42,
    height: 42,
    borderRadius: radii.pill,
    backgroundColor: color.accent.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
