import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Download, Search } from 'lucide-react-native';
import {
  AppButton,
  AppText,
  EmptyState,
  Screen,
  SearchField,
} from '@/components/primitives';
import { PageHeader } from '@/components/content/PageHeader';
import { Tactile } from '@/components/primitives/Tactile';
import { getLibrary, messageOf, refreshLibrary } from '@/services/localLibrary';
import { requireFiles } from '@/services/nativeFiles';
import {
  mangaDexChapters,
  searchMangaDex,
  type MangaDexChapter,
  type MangaDexTitle,
} from '@/services/mangaDex';
import { color, space } from '@/theme';

export function MangaDexScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [titles, setTitles] = useState<MangaDexTitle[]>([]);
  const [selected, setSelected] = useState<MangaDexTitle | null>(null);
  const [chapters, setChapters] = useState<MangaDexChapter[]>([]);
  const [loading, setLoading] = useState(false);
  const [savingChapter, setSavingChapter] = useState<string | null>(null);
  const [error, setError] = useState('');
  async function search() {
    if (!query.trim()) return;
    try {
      setLoading(true);
      setError('');
      setSelected(null);
      setChapters([]);
      setTitles(await searchMangaDex(query.trim()));
    } catch (reason) {
      setError(messageOf(reason));
    } finally {
      setLoading(false);
    }
  }
  async function chooseTitle(title: MangaDexTitle) {
    try {
      setLoading(true);
      setError('');
      setSelected(title);
      setChapters(await mangaDexChapters(title.id));
    } catch (reason) {
      setError(messageOf(reason));
    } finally {
      setLoading(false);
    }
  }
  async function download(chapter: MangaDexChapter) {
    const folder = getLibrary().state.libraryFolderUri;
    if (!folder || !selected) {
      Alert.alert(
        'Create Eldor Library first',
        'MangaDex chapters are saved as CBZ files in Eldor Library.',
      );
      router.push('/import');
      return;
    }
    try {
      setLoading(true);
      setSavingChapter(chapter.id);
      setError('');
      const uri = await requireFiles().downloadMangaDexChapter(
        folder,
        chapter.id,
        selected.title,
        chapter.chapter,
      );
      await requireFiles().importDocument(
        uri,
        `${selected.title} — Chapter ${chapter.chapter}.cbz`,
      );
      await refreshLibrary();
      Alert.alert(
        'Chapter saved',
        'It is now in your library and ready to read offline.',
      );
    } catch (reason) {
      setError(messageOf(reason));
    } finally {
      setLoading(false);
      setSavingChapter(null);
    }
  }
  return (
    <Screen>
      <View style={styles.header}>
        <PageHeader
          title="MangaDex"
          description="Search, then save chapters to Eldor Library."
          back
        />
        <SearchField
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={() => void search()}
          placeholder="Search MangaDex"
        />
        <AppButton
          label="Search manga"
          size="sm"
          disabled={!query.trim() || loading}
          onPress={() => void search()}
        />
        <AppText variant="metadata" tone="secondary">
          MangaDex content is supplied by its uploaders. Eldor credits the
          listed scanlation group and stores only chapters you choose.
        </AppText>
      </View>
      {loading && !savingChapter && (
        <ActivityIndicator color={color.accent.primary} />
      )}
      {error ? (
        <View style={styles.error}>
          <AppText tone="secondary">{error}</AppText>
          <AppButton
            label="Dismiss"
            variant="secondary"
            size="sm"
            onPress={() => setError('')}
          />
        </View>
      ) : selected ? (
        <FlatList
          data={chapters}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            <View style={styles.selection}>
              <AppText variant="h2">{selected.title}</AppText>
              <AppText tone="secondary">
                Choose a chapter to save as a local CBZ.
              </AppText>
            </View>
          }
          renderItem={({ item }) => (
            <Tactile
              style={styles.chapter}
              disabled={loading}
              onPress={() => void download(item)}
              accessibilityLabel={`Download chapter ${item.chapter}`}
            >
              <View style={styles.chapterCopy}>
                <AppText variant="label">
                  Chapter {item.chapter} · {item.title}
                </AppText>
                <AppText variant="metadata" tone="secondary">
                  {item.group}
                </AppText>
              </View>
              {savingChapter === item.id ? (
                <ActivityIndicator color={color.accent.primary} />
              ) : (
                <Download size={18} color={color.accent.primary} />
              )}
            </Tactile>
          )}
        />
      ) : (
        <FlatList
          data={titles}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <EmptyState
              icon={Search}
              title={loading ? 'Searching MangaDex…' : 'Find a manga'}
              description="Search a title, then choose the chapters you want offline."
            />
          }
          renderItem={({ item }) => (
            <Tactile
              style={styles.chapter}
              onPress={() => void chooseTitle(item)}
            >
              <View style={styles.chapterCopy}>
                <AppText variant="label">{item.title}</AppText>
                <AppText variant="metadata" tone="secondary" numberOfLines={2}>
                  {item.description || 'No description available.'}
                </AppText>
              </View>
            </Tactile>
          )}
        />
      )}
    </Screen>
  );
}
const styles = StyleSheet.create({
  header: { paddingTop: space[5], gap: space[4], paddingBottom: space[4] },
  list: { paddingBottom: space[10] },
  selection: { gap: space[2], paddingBottom: space[3] },
  error: { gap: space[3], paddingVertical: space[4] },
  chapter: {
    minHeight: 68,
    paddingVertical: space[3],
    flexDirection: 'row',
    gap: space[3],
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: color.border.subtle,
  },
  chapterCopy: { flex: 1, gap: space[1] },
});
