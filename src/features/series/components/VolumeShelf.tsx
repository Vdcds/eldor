import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/primitives';
import { SectionHeading } from '@/components/content/SectionHeading';
import { StoryCover } from '@/components/content/StoryCover';
import { ashenVolumes, type Story } from '@/fixtures/catalog';
import { space } from '@/theme';

export function VolumeShelf({ story }: { story: Story }) {
  const router = useRouter();
  const volumes =
    story.id === 'ashen-road'
      ? ashenVolumes
      : [{ number: 1, subtitle: story.genre, cover: story.cover }];
  return (
    <View style={styles.root}>
      <SectionHeading
        title={story.kind === 'Book' ? 'Chapters' : 'Volumes'}
        action="See all"
        onPress={() =>
          router.push({
            pathname: '/series/[seriesId]/chapters',
            params: { seriesId: story.id },
          })
        }
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.list}
      >
        {volumes.map((volume) => (
          <View key={volume.number} style={styles.item}>
            <StoryCover story={{ ...story, cover: volume.cover }} compact />
            <AppText variant="label">
              {story.kind === 'Book' ? 'Part' : 'Vol.'} {volume.number}
            </AppText>
            <AppText variant="metadata" tone="secondary" numberOfLines={1}>
              {volume.subtitle}
            </AppText>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: space[3] },
  list: { gap: space[3] },
  item: { width: 124, gap: space[1] },
});
