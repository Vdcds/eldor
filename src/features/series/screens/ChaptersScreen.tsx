import { useEffect, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { FlatList, StyleSheet, View } from 'react-native';
import {
  AppButton,
  AppText,
  EmptyState,
  Screen,
} from '@/components/primitives';
import { Tactile } from '@/components/primitives/Tactile';
import { PageHeader } from '@/components/content/PageHeader';
import { messageOf, useLibrary } from '@/services/localLibrary';
import { readableTitle, sectionLabel } from '@/services/libraryLogic';
import { requireFiles } from '@/services/nativeFiles';
import type { SectionSummary } from '@/types/library';
import { color, space } from '@/theme';
export function ChaptersScreen() {
  const { seriesId } = useLocalSearchParams<{ seriesId: string }>();
  const router = useRouter();
  const { items, state } = useLibrary();
  const item = items.find((value) => value.id === seriesId);
  const [sections, setSections] = useState<SectionSummary[]>([]);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    if (item)
      requireFiles()
        .sections(item.id)
        .then((value) => {
          if (active) setSections(JSON.parse(value) as SectionSummary[]);
        })
        .catch((reason) => {
          if (active) setError(messageOf(reason));
        });
    return () => {
      active = false;
    };
  }, [item, attempt]);
  return (
    <Screen>
      <View style={styles.header}>
        <PageHeader
          title={item ? sectionLabel(item) : 'Contents'}
          eyebrow="Story contents"
          description={item ? readableTitle(item) : undefined}
          back
        />
      </View>
      {error ? (
        <>
          <AppText>{error}</AppText>
          <AppButton
            label="Retry"
            onPress={() => {
              setError('');
              setAttempt((value) => value + 1);
            }}
          />
        </>
      ) : (
        <FlatList
          data={sections}
          keyExtractor={(value) => String(value.index)}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <EmptyState
              title={item ? 'Opening contents…' : 'Story not found'}
              description="Your original file remains on your device."
            />
          }
          renderItem={({ item: section }) => (
            <Tactile
              accessibilityLabel={`Open ${item ? sectionLabel(item, false).toLowerCase() : 'section'} ${section.index + 1}`}
              onPress={() =>
                router.replace({
                  pathname: '/reader/[documentId]',
                  params: { documentId: seriesId, page: section.index },
                })
              }
              style={[
                styles.row,
                state.progress[seriesId]?.index === section.index &&
                  styles.current,
              ]}
            >
              <View style={styles.number}>
                <AppText variant="label" tone="brand">
                  {String(section.index + 1).padStart(2, '0')}
                </AppText>
              </View>
              <View style={styles.copy}>
                <AppText variant="label" numberOfLines={2}>
                  {section.title}
                </AppText>
                {state.progress[seriesId]?.index === section.index && (
                  <AppText variant="metadata" tone="brand">
                    Reading now
                  </AppText>
                )}
              </View>
            </Tactile>
          )}
        />
      )}
    </Screen>
  );
}
const styles = StyleSheet.create({
  header: { paddingTop: space[6], paddingBottom: space[5] },
  list: { paddingBottom: space[12] },
  row: {
    minHeight: 76,
    paddingVertical: space[3],
    paddingHorizontal: space[3],
    flexDirection: 'row',
    gap: space[4],
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: color.border.subtle,
  },
  current: { backgroundColor: color.background.surface },
  number: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    backgroundColor: color.background.surface,
  },
  copy: { flex: 1, gap: space[1] },
});
