import { useEffect, useMemo, useState } from 'react';
import type { LibraryItem, ReaderSection } from '@/types/library';
import {
  createReaderAdapter,
  type ReaderOptions,
  type ReaderAdapter,
} from '@/reader/adapters/localDocument';
import { getLibrary, messageOf, recordProgress } from '@/services/localLibrary';
import { pageIndex } from '@/services/libraryLogic';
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
  const [index, setIndex] = useState(() =>
    pageIndex(
      start !== undefined
        ? Number(start)
        : (getLibrary().state.progress[item.id]?.index ?? 0),
      item.pageCount,
    ),
  );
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
  useEffect(() => () => adapter.destroy(), [adapter]);
  const current =
    result?.adapter === adapter &&
    result.index === index &&
    result.attempt === attempt
      ? result
      : undefined;
  return {
    adapter,
    index,
    section: current?.section,
    error: current?.error,
    setIndex: (value: number) => setIndex(pageIndex(value, item.pageCount)),
    retry: () => setAttempt((value) => value + 1),
  };
}
