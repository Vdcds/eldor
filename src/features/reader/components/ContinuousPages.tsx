import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
  type ViewToken,
} from 'react-native';
import { Image } from 'expo-image';
import type { ReaderAdapter } from '@/reader/adapters/localDocument';
import { AppButton, AppText } from '@/components/primitives';
import { messageOf } from '@/services/localLibrary';
import { color, space } from '@/theme';
const viewability = { viewAreaCoveragePercentThreshold: 50 };

function Page({
  index,
  adapter,
  onTap,
}: {
  index: number;
  adapter: ReaderAdapter;
  onTap: () => void;
}) {
  const { width } = useWindowDimensions();
  const [uri, setUri] = useState('');
  const [ratio, setRatio] = useState(1.5);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    adapter
      .section(index)
      .then((value) => {
        if (active) setUri(value.uri);
      })
      .catch((reason) => {
        if (active) setError(messageOf(reason));
      });
    return () => {
      active = false;
    };
  }, [adapter, index, attempt]);
  const size = { height: width * ratio };
  return (
    <View style={[styles.page, size]}>
      {error ? (
        <>
          <AppText tone="reader">{error}</AppText>
          <AppButton
            label="Retry"
            onPress={() => {
              setError('');
              setAttempt((value) => value + 1);
            }}
          />
        </>
      ) : uri ? (
        <Pressable
          onPress={onTap}
          style={styles.image}
          accessibilityLabel={`Toggle reader controls on page ${index + 1}`}
        >
          <Image
            source={{ uri }}
            contentFit="contain"
            style={styles.image}
            onLoad={(event) =>
              setRatio(event.source.height / event.source.width)
            }
            accessibilityLabel={`Page ${index + 1}`}
          />
        </Pressable>
      ) : (
        <ActivityIndicator color={color.accent.gold} />
      )}
    </View>
  );
}
export function ContinuousPages({
  count,
  start,
  adapter,
  onPage,
  onTap,
}: {
  count: number;
  start: number;
  adapter: ReaderAdapter;
  onPage: (index: number) => void;
  onTap: () => void;
}) {
  const onPageRef = useRef(onPage);
  useEffect(() => {
    onPageRef.current = onPage;
  }, [onPage]);
  const visible = useCallback(
    ({ viewableItems }: { viewableItems: ViewToken<number>[] }) => {
      const first = viewableItems.find((item) => item.isViewable);
      if (first) onPageRef.current(first.item);
    },
    [],
  );
  return (
    <FlatList
      data={Array.from({ length: count - start }, (_, i) => start + i)}
      keyExtractor={(index) => String(index)}
      renderItem={({ item }) => (
        <Page index={item} adapter={adapter} onTap={onTap} />
      )}
      initialNumToRender={2}
      maxToRenderPerBatch={2}
      windowSize={3}
      onViewableItemsChanged={visible}
      viewabilityConfig={viewability}
      contentContainerStyle={styles.content}
    />
  );
}
const styles = StyleSheet.create({
  content: { paddingTop: space[10], paddingBottom: space[16] },
  page: { width: '100%', alignItems: 'center', justifyContent: 'center' },
  image: { width: '100%', height: '100%' },
});
