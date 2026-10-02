import { requireFiles } from '@/services/nativeFiles';
import type {
  LibraryItem,
  ReaderSection,
  SectionSummary,
} from '@/types/library';
export interface ReaderAdapter {
  section(index: number): Promise<ReaderSection>;
  sections(): Promise<SectionSummary[]>;
  destroy(): void;
}
export type PageStyle = 'original' | 'clarity' | 'ink';
export interface ReaderOptions {
  originalPdf?: boolean;
  pageStyle?: PageStyle;
}
export function createReaderAdapter(
  item: LibraryItem,
  options: ReaderOptions = {},
): ReaderAdapter {
  const cache = new Map<number, Promise<ReaderSection>>();
  return {
    async section(index) {
      if (!cache.has(index))
        cache.set(
          index,
          (options.originalPdf ||
          (options.pageStyle !== undefined &&
            options.pageStyle !== 'original' &&
            ['cbz', 'cbr', 'images', 'pdf'].includes(item.format))
            ? requireFiles().pageImage(
                item.id,
                index,
                options.pageStyle ?? 'original',
              )
            : requireFiles().section(item.id, index)
          )
            .then((value) => JSON.parse(value) as ReaderSection)
            .catch((error) => {
              cache.delete(index);
              throw error;
            }),
        );
      for (const key of cache.keys())
        if (Math.abs(key - index) > 1) cache.delete(key);
      return cache.get(index)!;
    },
    async sections() {
      return JSON.parse(
        await requireFiles().sections(item.id),
      ) as SectionSummary[];
    },
    destroy() {
      cache.clear();
    },
  };
}
