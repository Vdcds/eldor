import { useRouter } from 'expo-router';
import { StyleSheet } from 'react-native';
import { AppText, ProgressBar } from '@/components/primitives';
import { Tactile } from '@/components/primitives/Tactile';
import type { LibraryItem } from '@/types/library';
import { useLibrary } from '@/services/localLibrary';
import { progressOf, readableTitle } from '@/services/libraryLogic';
import { space } from '@/theme';
import { BookCover } from './BookCover';
export function BookCard({
  item,
  coverSource,
  previewProgress,
}: {
  item: LibraryItem;
  coverSource?: number;
  previewProgress?: number;
}) {
  const router = useRouter();
  const { state } = useLibrary();
  const progress = previewProgress ?? progressOf(item, state);
  return (
    <Tactile
      accessibilityLabel={`Open ${readableTitle(item)}`}
      onPress={() => {
        if (item.format === 'audio')
          router.push({
            pathname: '/audiobook/[documentId]' as never,
            params: { documentId: item.id },
          });
        else
          router.push({
            pathname: '/series/[seriesId]',
            params: { seriesId: item.id },
          });
      }}
      style={styles.root}
    >
      <BookCover item={item} source={coverSource} />
      {progress > 0 && <ProgressBar progress={progress} />}
      <AppText variant="label" numberOfLines={2}>
        {readableTitle(item)}
      </AppText>
      <AppText variant="metadata" tone="secondary" numberOfLines={1}>
        {item.format.toUpperCase()}
        {item.author ? ` · ${item.author}` : ''}
      </AppText>
    </Tactile>
  );
}
const styles = StyleSheet.create({
  root: {
    gap: space[2],
    flex: 1,
  },
});
