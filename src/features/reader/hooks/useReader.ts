import { useCallback, useEffect, useMemo, useState } from 'react';
import type { LibraryItem, ReaderSection } from '@/types/library';
import {
  createReaderAdapter,
  type ReaderOptions,
  type ReaderAdapter,
} from '@/reader/adapters/localDocument';
import {
  flushPendingState,
  getLibrary,
  messageOf,
  recordProgress,
} from '@/services/localLibrary';
import { clampScrollRatio, pageIndex } from '@/services/libraryLogic';
export function useReader(
  item: LibraryItem,
  start?: string,
  options: ReaderOptions = {},
) {
  const { originalPdf, pageStyle } = options;
  const adapter = useMemo(
    () => createReaderAdapter(item, { originalPdf, pageStyle }),
    [item, originalPdf, pageStyle],
  );
  const saved = getLibrary().state.progress[item.id];
  const initialIndex = pageIndex(
    start !== undefined ? Number(start) : (saved?.index ?? 0),
    item.pageCount,
  );
  const [index, setIndexState] = useState(initialIndex);
  const [scrollSeed, setScrollSeed] = useState<{
    index: number;
    ratio: number;
  }>(() => ({
    index: initialIndex,
    ratio:
      start === undefined && saved?.index === initialIndex
        ? clampScrollRatio(saved.scrollRatio)
        : 0,
  }));
  const [result, setResult] = useState<{
    adapter: ReaderAdapter;
    index: number;
    attempt: number;
    section?: ReaderSection;
    error?: string;
  }>();
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    adapter
      .section(index)
      .then((section) => {
        if (active) {
          setResult({ adapter, index, attempt, section });
          void recordProgress(item, index);
          adapter.prefetch(index + 1);
          adapter.prefetch(index - 1);
        }
      })
      .catch((reason) => {
        if (active)
          setResult({ adapter, index, attempt, error: messageOf(reason) });
      });
    return () => {
      active = false;
    };
  }, [adapter, item, index, attempt]);
  useEffect(
    () => () => {
      adapter.destroy();
      void flushPendingState();
    },
    [adapter],
  );
  const setIndex = useCallback(
    (value: number) => {
      const next = pageIndex(value, item.pageCount);
      setIndexState((prev) => {
        if (next !== prev) setScrollSeed({ index: next, ratio: 0 });
        return next;
      });
    },
    [item.pageCount],
  );
  const saveScrollRatio = useCallback(
    (ratio: number) => {
      void recordProgress(item, index, ratio);
    },
    [item, index],
  );
  const current =
    result?.adapter === adapter &&
    result.index === index &&
    result.attempt === attempt
      ? result
      : undefined;
  return {
    adapter,
    index,
    initialScrollRatio: scrollSeed.index === index ? scrollSeed.ratio : 0,
    section: current?.section,
    error: current?.error,
    setIndex,
    saveScrollRatio,
    retry: () => setAttempt((value) => value + 1),
  };
}
