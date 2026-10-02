import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/primitives';
import type { Story } from '@/fixtures/catalog';
import { color, layout, radii, space } from '@/theme';

type Props = { story: Story; compact?: boolean };

export function StoryCover({ story, compact = false }: Props) {
  return (
    <View style={styles.root}>
      <Image
        source={story.cover}
        contentFit="cover"
        style={styles.image}
        accessibilityLabel={`${story.title} illustrated cover`}
      />
      <View style={styles.caption}>
        <View style={styles.shade} />
        <AppText
          variant={compact ? 'metadata' : 'h3'}
          tone="inverse"
          numberOfLines={2}
          style={styles.title}
        >
          {story.title}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    width: '100%',
    aspectRatio: layout.coverAspectRatio,
    borderRadius: radii.sm,
    overflow: 'hidden',
    backgroundColor: color.background.reader,
  },
  image: { width: '100%', height: '100%' },
  caption: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    minHeight: 55,
    justifyContent: 'flex-end',
    padding: space[2],
  },
  shade: {
    ...StyleSheet.absoluteFill,
    backgroundColor: color.background.reader,
    opacity: 0.72,
  },
  title: { textAlign: 'center' },
});
