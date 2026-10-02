import type { LibraryItem, LocalState, ReadingKind } from '@/types/library';
export const initialState: LocalState = {
  version: 1,
  onboarded: false,
  preferences: {
    direction: 'ltr',
    fontSize: 18,
    theme: 'paper',
    haptics: true,
  },
  progress: {},
  audioPositions: {},
  favorites: [],
  notes: [],
  regions: {},
};
export function normalizeState(value: Partial<LocalState>): LocalState {
  if (value.version !== undefined && value.version !== 1)
    throw new Error(
      'This library was saved by a newer Eldor version. Update the app to open it.',
    );
  return {
    ...initialState,
    ...value,
    preferences: { ...initialState.preferences, ...value.preferences },
  };
}
export function pageIndex(index: number, count: number) {
  return Math.max(
    0,
    Math.min(
      Math.max(0, count - 1),
      Number.isFinite(index) ? Math.floor(index) : 0,
    ),
  );
}
export function progressOf(item: LibraryItem, state: LocalState) {
  const progress = state.progress[item.id];
  return progress
    ? (pageIndex(progress.index, item.pageCount) + 1) /
        Math.max(1, item.pageCount)
    : 0;
}
export function readingKindOf(item: LibraryItem): ReadingKind {
  return (
    item.readingKind ??
    (['pdf', 'epub', 'text', 'audio'].includes(item.format) ? 'book' : 'comic')
  );
}
export function sectionLabel(item: LibraryItem, plural = true) {
  if (item.format === 'audio') return plural ? 'Tracks' : 'Track';
  const singular =
    item.format === 'pdf' || readingKindOf(item) === 'comic'
      ? 'Page'
      : 'Chapter';
  return plural ? `${singular}s` : singular;
}
export function readableTitle(item: LibraryItem) {
  const fallbackTitle = item.filename.replace(/\.[^.]+$/, '');
  if (item.title.trim() !== fallbackTitle.trim()) return item.title;
  const title = fallbackTitle
    .replace(/^(?:www\.)?[a-z0-9-]+\.(?:com|net|org|in)[_.\s-]*/i, '')
    .replace(/[\s_.-]+(?:www\.)?[a-z0-9-]+\.(?:com|net|org|info|in)$/i, '')
    .replace(/_+/g, ' ')
    .replace(/\s+-\s+/g, ' — ')
    .replace(/\s+/g, ' ')
    .trim();
  return title || item.title;
}
export function filterLibrary(
  items: LibraryItem[],
  query: string,
  filter: string,
  state: LocalState,
  sort: string,
) {
  const text = query.trim().toLocaleLowerCase();
  return items
    .filter(
      (item) =>
        `${readableTitle(item)} ${item.title} ${item.author} ${item.filename}`
          .toLocaleLowerCase()
          .includes(text) &&
        (filter === 'All' ||
          (filter === 'Favorites'
            ? state.favorites.includes(item.id)
            : item.format === filter.toLowerCase())),
    )
    .sort((a, b) =>
      sort === 'Title'
        ? readableTitle(a).localeCompare(readableTitle(b))
        : sort === 'Progress'
          ? progressOf(b, state) - progressOf(a, state)
          : sort === 'Recently Read'
            ? (state.progress[b.id]?.updatedAt ?? 0) -
              (state.progress[a.id]?.updatedAt ?? 0)
            : b.createdAt - a.createdAt,
    );
}
export function formatBytes(bytes: number) {
  return bytes >= 1048576
    ? `${(bytes / 1048576).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function readingItems(items: LibraryItem[]) {
  return items.filter((item) => item.format !== 'audio');
}

export function audiobookItems(items: LibraryItem[]) {
  return items.filter((item) => item.format === 'audio');
}
