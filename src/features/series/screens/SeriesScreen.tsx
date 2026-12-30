import { useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { Heart, Trash2, ArrowRight, List } from 'lucide-react-native';
import {
  AppButton,
  AppText,
  Chip,
  EmptyState,
  IconButton,
  ProgressBar,
  Screen,
  SegmentedControl,
} from '@/components/primitives';
import { PageHeader } from '@/components/content/PageHeader';
import { BookCover } from '@/components/content/BookCover';
import {
  messageOf,
  removeItem,
  setReadingKind as persistReadingKind,
  toggleFavorite,
  useLibrary,
} from '@/services/localLibrary';
import {
  formatBytes,
  progressOf,
  readableTitle,
  readingKindOf,
  sectionLabel,
} from '@/services/libraryLogic';
import type { ReadingKind } from '@/types/library';
import { color, font, radii, space } from '@/theme';
import { demoCoverSource, demoItems, demoState } from '@/fixtures/demoLibrary';

export function SeriesScreen() {
  const { seriesId } = useLocalSearchParams<{ seriesId: string }>();
  const router = useRouter();
  const { items, state } = useLibrary();
  const demoItem = demoItems.find((value) => value.id === seriesId);
  const item = items.find((value) => value.id === seriesId) ?? demoItem;
  const preview = Boolean(demoItem);
  if (!item)
    return (
      <Screen>
        <PageHeader title="Story unavailable" back />
        <EmptyState
          title="This story isn't here"
          description="It may have been removed from your library."
          actionLabel="Browse library"
          onAction={() => router.replace('/library')}
        />
      </Screen>
    );

  function remove() {
    Alert.alert(
      'Remove local copy?',
      `Eldor will remove ${readableTitle(item!)} and its local notes. Your original file stays untouched.`,
      [
        { text: 'Keep', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () =>
            void removeItem(item!.id)
              .then(() => router.replace('/library'))
              .catch((error) =>
                Alert.alert('Could not remove', messageOf(error)),
              ),
        },
      ],
    );
  }
  const viewState = preview ? demoState : state;
  const progress = progressOf(item, viewState);
  const sectionName = sectionLabel(item).toLowerCase();
  const readingKind = readingKindOf(item);
  return (
    <Screen>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.heading}>
          <PageHeader title={preview ? 'Sample story' : 'Story details'} back />
          {!preview && (
            <IconButton
              icon={Heart}
              label="Favorite"
              selected={state.favorites.includes(item.id)}
              onPress={() => void toggleFavorite(item.id)}
            />
          )}
        </View>
        <View style={styles.hero}>
          <View style={styles.cover}>
            <BookCover
              item={item}
              source={preview ? demoCoverSource(item.id) : undefined}
            />
          </View>
          <View style={styles.heroCopy}>
            <AppText variant="metadata" tone="brand">
              {item.format.toUpperCase()} · {item.pageCount} {sectionName}
            </AppText>
            <AppText variant="h2" style={styles.storyTitle}>
              {readableTitle(item)}
            </AppText>
            {Boolean(item.author) && (
              <AppText variant="bodySmall" tone="secondary">
                by {item.author}
              </AppText>
            )}
            <Chip
              label={preview ? 'Preview only' : 'On this device'}
              displayOnly
            />
          </View>
        </View>
        {progress > 0 && (
          <View style={styles.progress}>
            <View style={styles.progressLabels}>
              <AppText variant="label">
                {preview ? 'Example progress' : 'Your progress'}
              </AppText>
              <AppText variant="metadata" tone="secondary">
                {Math.round(progress * 100)}%
              </AppText>
            </View>
            <ProgressBar progress={progress} />
          </View>
        )}
        {preview ? (
          <>
            <AppText variant="bodySmall" tone="secondary">
              This sample shows the cover and details layout. It is not a
              readable file.
            </AppText>
            <AppButton
              label="Add your own files"
              onPress={() => router.push('/import')}
            />
          </>
        ) : (
          <>
            <AppButton
              label={
                state.progress[item.id] ? 'Continue reading' : 'Start reading'
              }
              trailing={<ArrowRight size={18} color={color.text.onAccent} />}
              onPress={() =>
                router.push({
                  pathname: '/reader/[documentId]',
                  params: { documentId: item.id },
                })
              }
            />
            <AppButton
              label={`Browse ${sectionName}`}
              variant="secondary"
              leading={<List size={18} color={color.accent.primary} />}
              onPress={() =>
                router.push({
                  pathname: '/series/[seriesId]/chapters',
                  params: { seriesId: item.id },
                })
              }
            />
          </>
        )}
        {!preview && ['cbz', 'cbr', 'cb7', 'images'].includes(item.format) && (
          <View style={styles.readingType}>
            <AppText variant="label">Reading mode</AppText>
            <SegmentedControl
              options={
                [
                  { value: 'book', label: 'Book' },
                  { value: 'comic', label: 'Comic' },
                  { value: 'manga', label: 'Manga' },
                ] satisfies { value: ReadingKind; label: string }[]
              }
              value={readingKind}
              onChange={(kind) => void persistReadingKind(item.id, kind)}
            />
          </View>
        )}
        <View style={styles.about}>
          <AppText variant="label" tone="brand">
            {preview ? 'About this sample' : 'About this file'}
          </AppText>
          <AppText tone="secondary">
            {item.description || item.filename}
          </AppText>
          <AppText variant="metadata" tone="secondary">
            {preview
              ? 'Visual preview · no file stored'
              : `${formatBytes(item.bytes)} · Saved locally`}
          </AppText>
        </View>
        {!preview && (
          <View style={styles.remove}>
            <IconButton
              icon={Trash2}
              label="Remove local copy"
              onPress={remove}
            />
            <AppText variant="bodySmall" tone="secondary" onPress={remove}>
              Remove local copy
            </AppText>
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: space[4], paddingBottom: space[12], gap: space[3] },
  heading: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: space[1],
  },
  hero: {
    backgroundColor: color.background.surface,
    borderRadius: radii.lg,
    padding: space[4],
    alignItems: 'center',
    gap: space[4],
    paddingVertical: space[6],
  },
  cover: { width: 148 },
  heroCopy: { width: '100%', alignItems: 'center', gap: space[2] },
  storyTitle: {
    textAlign: 'center',
    fontFamily: font.uiSemiBold,
    fontSize: 24,
    lineHeight: 32,
    maxWidth: 560,
  },
  progress: { gap: space[2], paddingVertical: space[2] },
  readingType: { gap: space[3], paddingTop: space[4] },
  progressLabels: { flexDirection: 'row', justifyContent: 'space-between' },
  about: {
    gap: space[3],
    marginTop: space[4],
    paddingTop: space[4],
    borderTopWidth: 1,
    borderTopColor: color.border.subtle,
  },
  remove: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: space[2],
    marginTop: space[6],
  },
});
