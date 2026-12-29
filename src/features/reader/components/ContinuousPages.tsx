import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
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
  const { width } = useWindowDimensions();
  const listRef = useRef<FlatList<number>>(null);
  const onPageRef = useRef(onPage);
  useEffect(() => {
    onPageRef.current = onPage;
  }, [onPage]);
  const estimatedHeight = Math.max(1, Math.round(width * 1.45));
  const pages = Array.from({ length: count }, (_, i) => i);
  const initialIndex = Math.max(0, Math.min(Math.max(0, count - 1), start));
  const visible = useCallback(
    ({
      viewableItems,
    }: {
      viewableItems: { item: number; isViewable: boolean }[];
    }) => {
      const first = viewableItems.find((item) => item.isViewable);
      if (first) onPageRef.current(first.item);
    },
    [],
  );
  return (
    <FlatList
      ref={listRef}
      data={pages}
      keyExtractor={(index) => String(index)}
      initialScrollIndex={initialIndex > 0 ? initialIndex : undefined}
      getItemLayout={(_, index) => ({
        length: estimatedHeight,
        offset: estimatedHeight * index,
        index,
      })}
      onScrollToIndexFailed={({ index }) => {
        listRef.current?.scrollToOffset({
          offset: estimatedHeight * index,
          animated: false,
        });
      }}
      renderItem={({ item }) => (
        <Page index={item} adapter={adapter} onTap={onTap} />
      )}
      initialNumToRender={3}
      maxToRenderPerBatch={2}
      windowSize={5}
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
