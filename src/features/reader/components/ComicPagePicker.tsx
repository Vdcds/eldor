import { useEffect, useState } from 'react';
import { Image } from 'expo-image';
import { ActivityIndicator, StyleSheet, TextInput, View } from 'react-native';
import { AppButton, AppText } from '@/components/primitives';
import { Tactile } from '@/components/primitives/Tactile';
import type { ReaderAdapter } from '@/reader/adapters/localDocument';
import { color, font, radii, space } from '@/theme';

function PagePreview({
  index,
  active,
  adapter,
  onPress,
}: {
  index: number;
  active: boolean;
  adapter: ReaderAdapter;
  onPress: () => void;
}) {
  const [preview, setPreview] = useState<{
    adapter: ReaderAdapter;
    uri?: string;
    text?: string;
    error?: boolean;
  }>();
  const current = preview?.adapter === adapter ? preview : undefined;
  useEffect(() => {
    let mounted = true;
    void adapter
      .section(index)
      .then((section) => {
        if (mounted)
          setPreview({
            adapter,
            uri: section.kind === 'image' ? section.uri : undefined,
            text: section.text?.replace(/\s+/g, ' ').trim(),
          });
      })
      .catch(() => {
        if (mounted) setPreview({ adapter, error: true });
      });
    return () => {
      mounted = false;
    };
  }, [index, adapter]);
  return (
    <Tactile
      onPress={onPress}
      accessibilityLabel={`Go to page ${index + 1}`}
      accessibilityState={{ selected: active }}
      style={[styles.preview, active && styles.active]}
    >
      {current?.uri ? (
        <Image
          source={{ uri: current.uri }}
          contentFit="contain"
          style={styles.image}
          accessibilityLabel={`Page ${index + 1} preview`}
        />
      ) : (
        <View style={[styles.image, styles.textPreview]}>
          {current ? (
            <AppText
              variant="bodySmall"
              tone="secondary"
              numberOfLines={8}
              style={styles.previewCopy}
            >
              {current.text ||
                (current.error ? 'Preview unavailable' : 'Text page')}
            </AppText>
          ) : (
            <ActivityIndicator color={color.accent.primary} />
          )}
        </View>
      )}
      <AppText variant="label" tone="brand">
        {index + 1}
      </AppText>
    </Tactile>
  );
}

export function ComicPagePicker({
  index,
  count,
  adapter,
  go,
}: {
  index: number;
  count: number;
  adapter: ReaderAdapter;
  go: (index: number) => void;
}) {
  const [page, setPage] = useState(String(index + 1));
  const target = Number(page);
  const valid =
    /^\d+$/.test(page) &&
    Number.isInteger(target) &&
    target >= 1 &&
    target <= count;
  const start = Math.max(0, Math.min(index - 1, count - 3));
  const nearby = Array.from(
    { length: Math.min(3, count) },
    (_, i) => start + i,
  );
  return (
    <View style={styles.root}>
      <AppText tone="secondary">
        Page {index + 1} of {count}
      </AppText>
      <View style={styles.previews}>
        {nearby.map((value) => (
          <PagePreview
            key={value}
            index={value}
            active={value === index}
            adapter={adapter}
            onPress={() => go(value)}
          />
        ))}
      </View>
      <AppText variant="label">Jump to a page</AppText>
      <View style={styles.entry}>
        <TextInput
          value={page}
          onChangeText={setPage}
          keyboardType="number-pad"
          returnKeyType="go"
          selectTextOnFocus
          accessibilityLabel={`Page number, from 1 to ${count}`}
          style={styles.input}
          onSubmitEditing={() => {
            if (valid) go(target - 1);
          }}
        />
        <AppButton
          label="Go"
          disabled={!valid}
          onPress={() => go(target - 1)}
        />
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  root: { gap: space[4] },
  previews: { flexDirection: 'row', gap: space[2] },
  preview: {
    flex: 1,
    padding: space[2],
    gap: space[2],
    alignItems: 'center',
    borderWidth: 1,
    borderColor: color.border.subtle,
    borderRadius: radii.sm,
    backgroundColor: color.background.surface,
  },
  active: {
    borderColor: color.accent.primary,
    backgroundColor: color.background.selected,
  },
  image: { width: '100%', height: 140 },
  textPreview: { overflow: 'hidden', justifyContent: 'center' },
  previewCopy: { fontFamily: font.displayMedium, fontSize: 11, lineHeight: 16 },
  entry: { flexDirection: 'row', gap: space[3] },
  input: {
    flex: 1,
    minHeight: 52,
    borderWidth: 1,
    borderColor: color.border.selected,
    borderRadius: radii.md,
    paddingHorizontal: space[4],
    fontFamily: font.uiSemiBold,
    fontSize: 20,
    color: color.text.primary,
    backgroundColor: color.background.surface,
  },
});
