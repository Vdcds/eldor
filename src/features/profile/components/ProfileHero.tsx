import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/primitives';
import { color, radii, space } from '@/theme';

export function ProfileHero({ storyCount }: { storyCount: number }) {
  return (
    <View style={styles.card}>
      <Image
        source={require('../../../../assets/runtime/eldor-vista.jpg')}
        contentFit="cover"
        style={styles.image}
      />
      <View style={styles.scrim} />
      <View style={styles.copy}>
        <AppText variant="eyebrow" tone="inverse">
          Your library
        </AppText>
        <AppText variant="h2" tone="inverse" style={styles.title}>
          Your story so far
        </AppText>
        <AppText variant="bodySmall" tone="inverse">
          {storyCount} {storyCount === 1 ? 'story' : 'stories'} kept close.
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 208,
    borderRadius: radii.lg,
    overflow: 'hidden',
    backgroundColor: color.background.reader,
    justifyContent: 'center',
    padding: space[5],
  },
  image: { ...StyleSheet.absoluteFill },
  title: { textAlign: 'center' },
  scrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: color.background.reader,
    opacity: 0.45,
  },
  copy: {
    justifyContent: 'center',
    alignItems: 'center',
    gap: space[2],
  },
});
