import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { CheckSquare, Square, CheckCircle2 } from 'lucide-react-native';
import { AppButton, AppText, Chip, Surface } from '@/components/primitives';
import { Tactile } from '@/components/primitives/Tactile';
import { formatBytes } from '@/services/libraryLogic';
import type { DeviceScanCategory, DeviceScanFile } from '@/services/nativeFiles';
import { color, space } from '@/theme';

type Filter = 'all' | DeviceScanCategory;

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'comic', label: 'Comics' },
  { value: 'book', label: 'Books' },
  { value: 'pdf', label: 'PDFs' },
  { value: 'audio', label: 'Audio' },
];

export function DeviceScanResults({
  files,
  busy,
  onImport,
}: {
  files: DeviceScanFile[];
  busy: boolean;
  onImport: (uris: string[]) => void;
}) {
  const [filter, setFilter] = useState<Filter>('all');
  const [deselected, setDeselected] = useState<Record<string, boolean>>({});

  const visible = useMemo(
    () =>
      filter === 'all'
        ? files
        : files.filter((entry) => entry.category === filter),
    [files, filter],
  );

  const selectedUris = useMemo(
    () =>
      visible
        .filter((entry) => !entry.alreadyImported && !deselected[entry.uri])
        .map((entry) => entry.uri),
    [deselected, visible],
  );

  const selectableCount = useMemo(
    () => visible.filter((entry) => !entry.alreadyImported).length,
    [visible],
  );

  if (files.length === 0) return null;

  const toggleItem = (uri: string) => {
    setDeselected((current) => ({ ...current, [uri]: !current[uri] }));
  };

  const toggleAllVisible = () => {
    const allSelected =
      selectableCount > 0 && selectedUris.length === selectableCount;
    setDeselected((current) => {
      const next = { ...current };
      for (const entry of visible) {
        if (!entry.alreadyImported) next[entry.uri] = allSelected;
      }
      return next;
    });
  };

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <View style={styles.headerCopy}>
          <AppText variant="h3">
            Found {files.length} {files.length === 1 ? 'story' : 'stories'}
          </AppText>
          <AppText variant="bodySmall" tone="secondary">
            Indexed directly from your phone without duplicating files.
          </AppText>
        </View>
        {selectableCount > 0 && (
          <AppButton
            label={
              selectedUris.length === selectableCount
                ? 'Clear selection'
                : 'Select all'
            }
            size="sm"
            variant="ghost"
            onPress={toggleAllVisible}
          />
        )}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filters}
      >
        {FILTERS.map((option) => {
          const count =
            option.value === 'all'
              ? files.length
              : files.filter((entry) => entry.category === option.value).length;
          if (option.value !== 'all' && count === 0) return null;
          return (
            <Chip
              key={option.value}
              label={`${option.label} (${count})`}
              selected={filter === option.value}
              onPress={() => setFilter(option.value)}
            />
          );
        })}
      </ScrollView>

      {selectedUris.length > 0 && (
        <AppButton
          label={`Import ${selectedUris.length} selected`}
          disabled={busy}
          onPress={() => onImport(selectedUris)}
        />
      )}

      <View style={styles.list}>
        {visible.map((entry) => {
          const checked = !entry.alreadyImported && !deselected[entry.uri];
          return (
            <Surface key={entry.uri} variant="outlined" style={styles.card}>
              <Tactile
                style={styles.row}
                disabled={entry.alreadyImported || busy}
                accessibilityLabel={`${entry.alreadyImported ? 'Already in library' : checked ? 'Deselect' : 'Select'} ${entry.name}`}
                onPress={() => toggleItem(entry.uri)}
              >
                {entry.alreadyImported ? (
                  <CheckCircle2 size={20} color={color.status.success} />
                ) : checked ? (
                  <CheckSquare size={20} color={color.accent.primary} />
                ) : (
                  <Square size={20} color={color.text.secondary} />
                )}
                <View style={styles.copy}>
                  <AppText variant="label" numberOfLines={2}>
                    {entry.name}
                  </AppText>
                  <AppText variant="metadata" tone="secondary" numberOfLines={1}>
                    {entry.ext.toUpperCase()} · {formatBytes(entry.bytes)} ·{' '}
                    {entry.folder}
                  </AppText>
                </View>
                {entry.alreadyImported && (
                  <AppText variant="metadata" tone="brand">
                    In library
                  </AppText>
                )}
              </Tactile>
            </Surface>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: space[3] },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[2],
  },
  headerCopy: { flex: 1, gap: space[1] },
  filters: { gap: space[2] },
  list: { gap: space[2] },
  card: { paddingHorizontal: space[3], paddingVertical: space[2] },
  row: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
  },
  copy: { flex: 1, gap: space[1] },
});
