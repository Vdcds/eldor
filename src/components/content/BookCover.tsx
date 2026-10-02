import { StyleSheet, View } from 'react-native';
import type { LibraryItem } from '@/types/library';
import { readableTitle } from '@/services/libraryLogic';
import { color, layout, radii } from '@/theme';
import { CoverArtwork } from './CoverArtwork';

export function BookCover({
  item,
  source,
}: {
  item: LibraryItem;
  source?: number;
}) {
  return (
    <View style={styles.root}>
      <CoverArtwork
        uri={item.coverUri}
        source={source}
        title={readableTitle(item)}
        audio={item.format === 'audio'}
      />
    </View>
  );
}
const styles = StyleSheet.create({
  root: {
    width: '100%',
    aspectRatio: layout.coverAspectRatio,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: color.border.subtle,
    overflow: 'hidden',
    backgroundColor: color.background.surface,
  },
});
