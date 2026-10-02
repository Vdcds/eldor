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
import { useLibrary } from '@/services/localLibrary';
import { formatBytes, readingItems } from '@/services/libraryLogic';
import { space } from '@/theme';
export function DownloadsScreen() {
  const router = useRouter();
  const { items: allItems } = useLibrary();
  const items = readingItems(allItems);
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
