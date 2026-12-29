import { useState } from 'react';
import { useRouter } from 'expo-router';
import { FlatList, StyleSheet, View } from 'react-native';
import {
  AppButton,
  AppText,
  EmptyState,
  Screen,
} from '@/components/primitives';
import { PageHeader } from '@/components/content/PageHeader';
import { BookRow } from '@/components/content/BookRow';
import {
  backupLibraryStateNow,
  messageOf,
  useLibrary,
} from '@/services/localLibrary';
import { formatBytes, readingItems } from '@/services/libraryLogic';
import { space } from '@/theme';
export function DownloadsScreen() {
  const router = useRouter();
  const { items: allItems, state } = useLibrary();
  const items = readingItems(allItems);
  const [backupMessage, setBackupMessage] = useState('');
  async function backUpNow() {
    try {
      const ok = await backupLibraryStateNow();
      setBackupMessage(
        ok
          ? 'Reading progress, bookmarks, notes and listening positions saved to Eldor Library.'
          : 'Connect Eldor Library from Import to back up reading state.',
      );
    } catch (error) {
      setBackupMessage(messageOf(error));
    }
  }
  return (
    <Screen>
      <View style={styles.header}>
        <PageHeader
          title="On this device"
          eyebrow="Offline library"
          description="Your imported stories are always ready to read."
          back
        />
        <View style={styles.summary}>
          <AppText variant="label">
            {items.length} {items.length === 1 ? 'story' : 'stories'}
          </AppText>
          <AppText variant="bodySmall" tone="secondary">
            {formatBytes(items.reduce((sum, item) => sum + item.bytes, 0))} of
            original files · Extracted pages may use additional space.
          </AppText>
          {state.libraryFolderUri ? (
            <AppText variant="metadata" tone="brand">
              Eldor Library backup active · Progress and notes mirror
              automatically.
            </AppText>
          ) : null}
          {backupMessage ? (
            <AppText variant="metadata" tone="secondary">
              {backupMessage}
            </AppText>
          ) : null}
        </View>
      </View>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <BookRow item={item} />}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState
            title="No local stories yet"
            description="Import a file to read it wherever you go."
          />
        }
      />
      <View style={styles.actions}>
        <AppButton label="Add files" onPress={() => router.push('/import')} />
        {state.libraryFolderUri ? (
          <AppButton
            label="Back up reading state now"
            variant="secondary"
            onPress={() => void backUpNow()}
          />
        ) : null}
        <AppButton
          label="Browse MangaDex"
          variant="secondary"
          onPress={() => router.push('/manga' as never)}
        />
      </View>
    </Screen>
  );
}
const styles = StyleSheet.create({
  header: { paddingTop: space[5], gap: space[4], paddingBottom: space[3] },
  summary: { gap: space[2] },
  list: { paddingBottom: space[6] },
  actions: { gap: space[2], paddingVertical: space[2] },
});
