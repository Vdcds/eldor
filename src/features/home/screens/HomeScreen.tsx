import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { ScrollView, StyleSheet, View } from 'react-native';
import { ArrowRight, FolderOpen } from 'lucide-react-native';
import { AppButton, AppText, Screen } from '@/components/primitives';
import { BrandMark } from '@/components/brand/BrandMark';
import { SectionHeading } from '@/components/content/SectionHeading';
import { BookCard } from '@/components/content/BookCard';
import { BookRow } from '@/components/content/BookRow';
import { UpdateBanner } from '@/components/content/UpdateBanner';
import { useLibrary } from '@/services/localLibrary';
import {
  audiobookItems,
  readingItems,
  sectionLabel,
} from '@/services/libraryLogic';
import { color, radii, space } from '@/theme';
export function HomeScreen() {
  const router = useRouter();
  const { items: allItems, state } = useLibrary();
  const items = readingItems(allItems);
  const listeningCount = audiobookItems(allItems).length;
  const recent = [...items].sort(
    (a, b) =>
      (state.progress[b.id]?.updatedAt ?? 0) -
      (state.progress[a.id]?.updatedAt ?? 0),
  );
  const current = recent.find((item) => state.progress[item.id]);
  const scanPhone = () =>
    router.push({ pathname: '/import', params: { scan: 'true' } });
  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heading}>
          <BrandMark compact />
          <AppText variant="display">Your quiet corner.</AppText>
          <AppText tone="secondary">
            Books, comics, and a little room to disappear.
          </AppText>
        </View>
        <UpdateBanner />
        {current ? (
          <View style={styles.section}>
            <SectionHeading title="Continue reading" />
            <View style={styles.current}>
              <BookRow item={current} />
            </View>
            <AppButton
              label={`Keep reading · ${sectionLabel(current, false).toLowerCase()} ${(state.progress[current.id]?.index ?? 0) + 1}`}
              trailing={<ArrowRight size={18} color={color.text.onAccent} />}
              onPress={() =>
                router.push({
                  pathname: '/reader/[documentId]',
                  params: { documentId: current.id },
                })
              }
            />
          </View>
        ) : (
          <View style={styles.intro}>
            <Image
              source={require('../../../../assets/runtime/default-cover.jpg')}
              contentFit="cover"
              style={styles.hero}
            />
            <View style={styles.introCopy}>
              <FolderOpen size={20} color={color.accent.primary} />
              <AppText variant="h2">A place for your stories.</AppText>
              <AppText tone="secondary">
                Comics, books and pages — together in a library that stays on
                your device.
              </AppText>
              <AppButton
                label="Scan your phone"
                onPress={scanPhone}
                trailing={<ArrowRight size={18} color={color.text.onAccent} />}
              />
            </View>
          </View>
        )}
        {items.length > 0 && (
          <View style={styles.section}>
            <SectionHeading
              title="Your shelf"
              action="See all"
              onPress={() => router.push('/library')}
            />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.shelf}
            >
              {recent.slice(0, 10).map((item) => (
                <View key={item.id} style={styles.book}>
                  <BookCard item={item} />
                </View>
              ))}
            </ScrollView>
          </View>
        )}
        {items.length > 0 && (
          <AppButton
            label="Add more stories"
            variant="secondary"
            onPress={scanPhone}
          />
        )}
        {listeningCount > 0 && (
          <View style={styles.listening}>
            <View style={styles.listeningCopy}>
              <AppText variant="h3">Your audiobooks</AppText>
              <AppText variant="bodySmall" tone="secondary">
                {listeningCount} ready to listen offline
              </AppText>
            </View>
            <AppButton
              label="Open listening shelf"
              variant="secondary"
              onPress={() => router.push('/audiobooks' as never)}
            />
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}
const styles = StyleSheet.create({
  content: { paddingTop: space[5], paddingBottom: space[12], gap: space[8] },
  heading: {
    gap: space[3],
    paddingBottom: space[5],
    borderBottomWidth: 1,
    borderBottomColor: color.border.subtle,
  },
  section: { gap: space[3] },
  current: {
    backgroundColor: color.background.surface,
    borderRadius: radii.lg,
    paddingHorizontal: space[4],
  },
  intro: {
    backgroundColor: color.background.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: color.border.subtle,
    overflow: 'hidden',
  },
  introCopy: { padding: space[5], gap: space[3] },
  hero: { height: 220, width: '100%' },
  shelf: { gap: space[4] },
  book: { width: 140 },
  listening: {
    paddingTop: space[4],
    borderTopWidth: 1,
    borderTopColor: color.border.subtle,
    gap: space[3],
  },
  listeningCopy: { gap: space[1] },
});
