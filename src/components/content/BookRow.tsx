import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { AppText, ProgressBar } from '@/components/primitives';
import { Tactile } from '@/components/primitives/Tactile';
import type { LibraryItem } from '@/types/library';
import {
  progressOf,
  readableTitle,
  sectionLabel,
} from '@/services/libraryLogic';
import { useLibrary } from '@/services/localLibrary';
import { color, space } from '@/theme';
import { BookCover } from './BookCover';
export function BookRow({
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
      <View style={styles.cover}>
        <BookCover item={item} source={coverSource} />
      </View>
      <View style={styles.copy}>
        <AppText variant="label" numberOfLines={2}>
          {readableTitle(item)}
        </AppText>
        <AppText variant="bodySmall" tone="secondary" numberOfLines={1}>
          {item.format.toUpperCase()}
          {item.author ? ` · ${item.author}` : ''} · {item.pageCount}{' '}
          {sectionLabel(item).toLowerCase()}
        </AppText>
        {progress > 0 && <ProgressBar progress={progress} />}
      </View>
      <ChevronRight color={color.text.secondary} size={18} />
    </Tactile>
  );
}
const styles = StyleSheet.create({
  root: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[4],
    paddingVertical: space[3],
    borderBottomWidth: 1,
    borderBottomColor: color.border.subtle,
  },
  cover: { width: 68 },
  copy: { flex: 1, gap: space[2] },
});
