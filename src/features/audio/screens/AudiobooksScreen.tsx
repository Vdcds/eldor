import { useRouter } from 'expo-router';
import { FlatList, StyleSheet, View } from 'react-native';
import { ChevronRight, Headphones, Plus } from 'lucide-react-native';
import {
  AppButton,
  AppText,
  EmptyState,
  Screen,
} from '@/components/primitives';
import { PageHeader } from '@/components/content/PageHeader';
import { Tactile } from '@/components/primitives/Tactile';
import {
  audiobookItems,
  formatBytes,
  readableTitle,
} from '@/services/libraryLogic';
import { useLibrary } from '@/services/localLibrary';
import { color, space } from '@/theme';
import { CoverArtwork } from '@/components/content/CoverArtwork';

const positionLabel = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

export function AudiobooksScreen() {
  const router = useRouter();
  const { items, state } = useLibrary();
  const audiobooks = audiobookItems(items).sort(
    (a, b) => b.createdAt - a.createdAt,
  );
  return (
    <Screen>
      <View style={styles.heading}>
        <PageHeader
          title="Audiobooks"
          description="Your listening shelf, kept apart from your reading library."
          back
        />
        {audiobooks.length > 0 && (
          <AppText variant="metadata" tone="secondary">
            {audiobooks.length}{' '}
            {audiobooks.length === 1 ? 'recording' : 'recordings'} on this
            device
          </AppText>
        )}
      </View>
      <FlatList
        data={audiobooks}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState
            icon={Headphones}
            title="Nothing to listen to yet"
            description="Add an audiobook file. It will appear here, away from your books and comics."
            actionLabel="Add an audiobook"
            onAction={() => router.push('/import')}
          />
        }
        renderItem={({ item }) => (
          <Tactile
            style={styles.row}
            accessibilityLabel={`Listen to ${readableTitle(item)}`}
            onPress={() =>
              router.push({
                pathname: '/audiobook/[documentId]' as never,
                params: { documentId: item.id },
              })
            }
          >
            <View style={styles.icon}>
              <CoverArtwork
                uri={item.coverUri}
                title={readableTitle(item)}
                audio
                caption={false}
              />
            </View>
            <View style={styles.copy}>
              <AppText variant="label" numberOfLines={2}>
                {readableTitle(item)}
              </AppText>
              <AppText variant="metadata" tone="secondary">
                {item.filename.split('.').pop()?.toUpperCase()} ·{' '}
                {formatBytes(item.bytes)}
              </AppText>
              {(state.audioPositions?.[item.id] ?? 0) > 0 && (
                <AppText variant="metadata" tone="brand">
                  Resume at{' '}
                  {positionLabel(state.audioPositions?.[item.id] ?? 0)}
                </AppText>
              )}
            </View>
            <ChevronRight size={18} color={color.text.secondary} />
          </Tactile>
        )}
      />
      {audiobooks.length > 0 && (
        <AppButton
          label="Add another audiobook"
          variant="secondary"
          leading={<Plus color={color.accent.primary} size={18} />}
          onPress={() => router.push('/import')}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { paddingTop: space[5], gap: space[3], paddingBottom: space[5] },
  list: { paddingBottom: space[10] },
  row: {
    minHeight: 84,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[4],
    paddingVertical: space[3],
    borderBottomWidth: 1,
    borderBottomColor: color.border.subtle,
  },
  icon: {
    width: 56,
    height: 76,
  },
  copy: { flex: 1, gap: space[2] },
});
