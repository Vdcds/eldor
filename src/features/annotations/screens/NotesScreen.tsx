import { useState } from 'react';
import { useRouter } from 'expo-router';
import { Alert, FlatList, ScrollView, StyleSheet, View } from 'react-native';
import { Bookmark, Trash2 } from 'lucide-react-native';
import {
  AppText,
  Chip,
  EmptyState,
  IconButton,
  Screen,
  Surface,
} from '@/components/primitives';
import { Tactile } from '@/components/primitives/Tactile';
import { PageHeader } from '@/components/content/PageHeader';
import { removeNote, useLibrary } from '@/services/localLibrary';
import { readableTitle } from '@/services/libraryLogic';
import { space } from '@/theme';
export function NotesScreen() {
  const router = useRouter();
  const { items, state } = useLibrary();
  const [filter, setFilter] = useState('All');
  const notes = state.notes
    .filter(
      (note) =>
        filter === 'All' ||
        note.type === (filter === 'Notes' ? 'note' : 'bookmark'),
    )
    .sort((a, b) => b.createdAt - a.createdAt);
  const titleOf = (id: string) => {
    const item = items.find((value) => value.id === id);
    return item ? readableTitle(item) : 'Book';
  };
  return (
    <Screen>
      <View style={styles.header}>
        <PageHeader title="Saved" />
        {state.notes.length > 0 && (
          <ScrollView horizontal contentContainerStyle={styles.filters}>
            {['All', 'Notes', 'Bookmarks'].map((value) => (
              <Chip
                key={value}
                label={value}
                selected={filter === value}
                onPress={() => setFilter(value)}
              />
            ))}
          </ScrollView>
        )}
      </View>
      <FlatList
        data={notes}
        keyExtractor={(note) => note.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState
            icon={Bookmark}
            title={
              state.notes.length
                ? `No ${filter.toLowerCase()} here`
                : 'Nothing saved yet'
            }
            description={
              state.notes.length
                ? 'Try another saved type.'
                : 'Bookmark a page or leave a note while reading. It will appear here.'
            }
            actionLabel={state.notes.length ? undefined : 'Browse library'}
            onAction={
              state.notes.length ? undefined : () => router.push('/library')
            }
          />
        }
        renderItem={({ item: note }) => (
          <Surface style={styles.card}>
            <Tactile
              style={styles.notePressable}
              onPress={() =>
                router.push({
                  pathname: '/reader/[documentId]',
                  params: { documentId: note.itemId, page: note.index },
                })
              }
              accessibilityLabel="Return to saved page"
            >
              <AppText variant="eyebrow" tone="brand">
                {note.type === 'note' ? 'Note' : 'Bookmark'} · Page{' '}
                {note.index + 1}
              </AppText>
              <AppText variant="h3">{titleOf(note.itemId)}</AppText>
              {Boolean(note.text) && (
                <AppText style={styles.note}>{note.text}</AppText>
              )}
            </Tactile>
            <View style={styles.footer}>
              <AppText variant="metadata" tone="secondary">
                {new Date(note.createdAt).toLocaleDateString()}
              </AppText>
              <IconButton
                icon={Trash2}
                label="Remove note"
                onPress={() =>
                  Alert.alert(
                    'Remove this saved entry?',
                    'This only removes the note or bookmark.',
                    [
                      { text: 'Keep', style: 'cancel' },
                      {
                        text: 'Remove',
                        style: 'destructive',
                        onPress: () => void removeNote(note.id),
                      },
                    ],
                  )
                }
              />
            </View>
          </Surface>
        )}
      />
    </Screen>
  );
}
const styles = StyleSheet.create({
  header: { paddingTop: space[4], gap: space[4], paddingBottom: space[3] },
  filters: { gap: space[2] },
  list: { gap: space[3], paddingBottom: space[12] },
  card: { padding: space[4], gap: space[3] },
  notePressable: { gap: space[2] },
  note: { marginTop: space[3] },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
