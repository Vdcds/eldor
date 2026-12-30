import { useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { FlatList, ScrollView, StyleSheet, View } from 'react-native';
import { BookOpen, Grid2X2, List, Search } from 'lucide-react-native';
import {
  AppButton,
  AppText,
  Chip,
  EmptyState,
  IconButton,
  SearchField,
} from '@/components/primitives';
import { BookCard } from '@/components/content/BookCard';
import { BookRow } from '@/components/content/BookRow';
import { useLibrary } from '@/services/localLibrary';
import {
  filterLibrary,
  progressOf,
  readingItems,
} from '@/services/libraryLogic';
import { demoCoverSource, demoItems, demoState } from '@/fixtures/demoLibrary';
import { color, radii, space } from '@/theme';
const filters = [
  'All',
  'CBZ',
  'CBR',
  'CB7',
  'PDF',
  'EPUB',
  'Images',
  'Text',
  'Favorites',
];
const sorts = ['Recently Added', 'Recently Read', 'Title', 'Progress'];
export function LibraryShelf({
  search = false,
  preview = false,
}: {
  search?: boolean;
  preview?: boolean;
}) {
  const router = useRouter();
  const { items: localItems, state: localState, error } = useLibrary();
  const items = preview ? demoItems : readingItems(localItems);
  const state = preview ? demoState : localState;
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const [sort, setSort] = useState(0);
  const [gridPreference, setGridPreference] = useState<boolean | null>(null);
  const grid = gridPreference ?? (!search && items.length > 1);
  const visible = useMemo(
    () => filterLibrary(items, query, filter, state, sorts[sort]!),
    [items, query, filter, state, sort],
  );
  return (
    <FlatList
      key={grid ? 'grid' : 'list'}
      data={visible}
      numColumns={grid ? 2 : 1}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.list}
      columnWrapperStyle={grid ? styles.columns : undefined}
      keyboardShouldPersistTaps="handled"
      initialNumToRender={8}
      windowSize={5}
      ListHeaderComponent={
        items.length > 0 || search ? (
          <View style={styles.header}>
            <SearchField
              value={query}
              onChangeText={setQuery}
              placeholder="Search titles and authors"
            />
            {!preview && error && <AppText tone="secondary">{error}</AppText>}
            {items.length > 1 && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.filters}
              >
                {filters.map((value) => (
                  <Chip
                    key={value}
                    label={value}
                    selected={filter === value}
                    onPress={() => setFilter(value)}
                  />
                ))}
              </ScrollView>
            )}
            {items.length > 0 && (
              <View style={styles.controls}>
                <AppText variant="bodySmall" tone="secondary">
                  {visible.length}{' '}
                  {visible.length === 1
                    ? preview
                      ? 'sample'
                      : 'story'
                    : preview
                      ? 'samples'
                      : 'stories'}
                </AppText>
                {items.length > 1 && (
                  <View style={styles.actions}>
                    <Chip
                      label={sorts[sort]!}
                      accessibilityLabel={`Sort by ${sorts[sort]}`}
                      onPress={() => setSort((sort + 1) % sorts.length)}
                    />
                    <IconButton
                      icon={grid ? List : Grid2X2}
                      label={grid ? 'List view' : 'Grid view'}
                      onPress={() => setGridPreference(!grid)}
                    />
                  </View>
                )}
              </View>
            )}
          </View>
        ) : undefined
      }
      ListEmptyComponent={
        items.length === 0 && !search ? (
          <LibraryEmpty onAdd={() => router.push('/import')} />
        ) : (
          <EmptyState
            icon={Search}
            title={
              items.length ? 'No matching stories' : 'Nothing to search yet'
            }
            description={
              items.length
                ? 'Try a different title or format.'
                : 'Add a story to your library, then find it here.'
            }
            actionLabel={items.length ? undefined : 'Add a story'}
            onAction={items.length ? undefined : () => router.push('/import')}
          />
        )
      }
      renderItem={({ item }) =>
        grid ? (
          <View style={styles.cell}>
            <BookCard
              item={item}
              coverSource={preview ? demoCoverSource(item.id) : undefined}
              previewProgress={
                preview ? progressOf(item, demoState) : undefined
              }
            />
          </View>
        ) : (
          <BookRow
            item={item}
            coverSource={preview ? demoCoverSource(item.id) : undefined}
            previewProgress={preview ? progressOf(item, demoState) : undefined}
          />
        )
      }
    />
  );
}
function LibraryEmpty({ onAdd }: { onAdd: () => void }) {
  return (
    <View style={styles.empty}>
      <BookOpen size={32} color={color.accent.gold} strokeWidth={1.5} />
      <AppText variant="h2" tone="inverse">
        A shelf of your own.
      </AppText>
      <AppText variant="bodySmall" tone="inverse">
        Bring in a book or comic to start reading. Your files stay on this
        device.
      </AppText>
      <AppButton
        label="Add your first story"
        variant="primary"
        onPress={onAdd}
      />
    </View>
  );
}
const styles = StyleSheet.create({
  list: { paddingBottom: space[12], gap: space[3] },
  header: { gap: space[3], paddingTop: space[4], paddingBottom: space[2] },
  filters: { gap: space[2] },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[2],
  },
  actions: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  columns: { gap: space[4] },
  cell: { flex: 1, maxWidth: '50%' },
  empty: {
    marginTop: space[8],
    padding: space[6],
    backgroundColor: color.background.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: color.border.subtle,
    gap: space[4],
    alignItems: 'flex-start',
  },
});
