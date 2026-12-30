import { Image } from 'expo-image';
import { requireFiles } from '@/services/nativeFiles';
import type {
  LibraryItem,
  PageStyle,
  ReaderSection,
  SectionSummary,
} from '@/types/library';
export type { PageStyle };
export interface ReaderAdapter {
  section(index: number): Promise<ReaderSection>;
  prefetch(index: number): void;
  sections(): Promise<SectionSummary[]>;
  destroy(): void;
}
export interface ReaderOptions {
  originalPdf?: boolean;
  pageStyle?: PageStyle;
}
export function createReaderAdapter(
  item: LibraryItem,
  options: ReaderOptions = {},
): ReaderAdapter {
  const cache = new Map<number, Promise<ReaderSection>>();
  const load = (index: number): Promise<ReaderSection> => {
    if (!cache.has(index))
      cache.set(
        index,
        (options.originalPdf ||
        (options.pageStyle !== undefined &&
          options.pageStyle !== 'original' &&
          ['cbz', 'cbr', 'cb7', 'images', 'pdf'].includes(item.format))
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
    return cache.get(index)!;
  };
  return {
    async section(index) {
      const promise = load(index);
      for (const key of cache.keys())
        if (Math.abs(key - index) > 2) cache.delete(key);
      return promise;
    },
    prefetch(index) {
      if (index < 0 || index >= item.pageCount) return;
      void load(index)
        .then((section) => {
          if (section.kind === 'image' && section.uri) {
            void Image.prefetch(section.uri).catch(() => {});
          }
        })
        .catch(() => {});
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
