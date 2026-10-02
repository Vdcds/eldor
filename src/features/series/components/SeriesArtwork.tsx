import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/primitives';
import type { Story } from '@/fixtures/catalog';
import { color, radii, space } from '@/theme';

export function SeriesArtwork({ story }: { story: Story }) {
  return (
    <View style={styles.hero}>
      <Image source={story.cover} contentFit="cover" style={styles.image} />
      <View style={styles.shade} />
      <View style={styles.caption}>
        <AppText variant="eyebrow" tone="inverse">
          Eldor sample story
        </AppText>
        <AppText variant="display" tone="inverse" numberOfLines={2}>
          {story.title}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    height: 250,
    borderRadius: radii.lg,
    overflow: 'hidden',
    backgroundColor: color.background.reader,
  },
  image: { width: '100%', height: '100%' },
  shade: {
    ...StyleSheet.absoluteFill,
    backgroundColor: color.background.reader,
    opacity: 0.42,
  },
  caption: {
    position: 'absolute',
    left: space[5],
    right: space[5],
    bottom: space[5],
    gap: space[1],
  },
});
