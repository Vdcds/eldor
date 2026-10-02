import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/primitives';
import type { Story } from '@/fixtures/catalog';
import { color, layout, radii, space } from '@/theme';

type Props = { story: Story; onPress: () => void };

export function ReaderPage({ story, onPress }: Props) {
  const isAshen = story.id === 'ashen-road';
  const isBook = story.kind === 'Book';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Toggle reader controls"
      onPress={onPress}
      style={styles.root}
    >
      {isAshen ? (
        <View style={styles.comic}>
          <Image
            source={require('../../../../assets/runtime/ashen-page.png')}
            contentFit="contain"
            style={styles.pageImage}
          />
          <View style={styles.speech}>
            <AppText variant="bodySmall" style={styles.speechText}>
              The road still remembers.
            </AppText>
          </View>
        </View>
      ) : isBook ? (
        <View style={styles.prose}>
          <AppText variant="eyebrow" tone="secondary">
            Chapter two
          </AppText>
          <AppText variant="h2">The door in the trees</AppText>
          <AppText variant="bodyLarge">
            The forest did not end at the water. It paused there, as though
            waiting for someone to remember the way through.
          </AppText>
          <AppText variant="bodyLarge">
            Across the lake, the old doorway stood between two great roots. Its
            narrow arch was lit by a warm, impossible morning.
          </AppText>
          <AppText variant="bodyLarge">
            She folded the map, took one more breath, and stepped toward the
            green between.
          </AppText>
        </View>
      ) : (
        <View style={styles.preview}>
          <Image
            source={story.cover}
            contentFit="contain"
            style={styles.previewImage}
          />
          <AppText
            variant="bodySmall"
            tone="reader"
            style={styles.previewLabel}
          >
            Sample reader preview
          </AppText>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  comic: {
    width: '100%',
    height: '100%',
    maxWidth: 760,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageImage: { width: '100%', height: '100%' },
  speech: {
    position: 'absolute',
    top: '21%',
    right: '10%',
    maxWidth: 135,
    backgroundColor: color.background.surface,
    borderRadius: radii.pill,
    padding: space[2],
  },
  speechText: { textAlign: 'center' },
  prose: {
    width: '100%',
    maxWidth: layout.contentMaxWidth,
    alignSelf: 'center',
    backgroundColor: color.background.surface,
    padding: space[8],
    gap: space[6],
  },
  preview: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[3],
  },
  previewImage: { width: '90%', height: '80%' },
  previewLabel: { textAlign: 'center' },
});
