import { useState } from 'react';
import { useRouter } from 'expo-router';
import { Headphones, Plus } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { AppText, Chip, IconButton, Screen } from '@/components/primitives';
import { Tactile } from '@/components/primitives/Tactile';
import { PageHeader } from '@/components/content/PageHeader';
import { LibraryShelf } from '../components/LibraryShelf';
import { useLibrary } from '@/services/localLibrary';
import { readingItems } from '@/services/libraryLogic';
import { color, space } from '@/theme';
export function LibraryScreen() {
  const router = useRouter();
  const { items, state } = useLibrary();
  const [previewRequested, setPreviewRequested] = useState(false);
  const canPreview =
    Boolean(state.preferences.showSampleShelf) ||
    readingItems(items).length === 0;
  const preview = previewRequested && canPreview;
  return (
    <Screen>
      <View style={styles.header}>
        <PageHeader title={preview ? 'Sample shelf' : 'Your library'} />
        <IconButton
          icon={Plus}
          label="Import files"
          onPress={() => router.push('/import')}
        />
      </View>
      <View style={styles.previewRow}>
        {canPreview ? (
          <Chip
            label={preview ? 'Show my files' : 'Preview sample shelf'}
            selected={preview}
            onPress={() => setPreviewRequested((value) => !value)}
          />
        ) : (
          <View />
        )}
        {preview && (
          <AppText
            variant="metadata"
            tone="secondary"
            style={styles.previewNote}
          >
            Samples only. No files added.
          </AppText>
        )}
        {!preview && (
          <Tactile
            style={styles.audioLink}
            accessibilityLabel="Open audiobooks"
            onPress={() => router.push('/audiobooks' as never)}
          >
            <Headphones size={18} color={color.accent.primary} />
            <AppText variant="label" tone="brand">
              Audiobooks
            </AppText>
          </Tactile>
        )}
      </View>
      <LibraryShelf key={preview ? 'samples' : 'local'} preview={preview} />
    </Screen>
  );
}
const styles = StyleSheet.create({
  header: {
    paddingTop: space[4],
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  previewRow: {
    paddingTop: space[4],
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[3],
  },
  audioLink: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
  },
  previewNote: { flex: 1 },
});
