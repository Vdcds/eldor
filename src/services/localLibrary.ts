import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';
import type {
  LibraryItem,
  LocalState,
  Note,
  Preferences,
  ReadingKind,
  Region,
} from '@/types/library';
import { initialState, normalizeState, pageIndex } from './libraryLogic';
import { nativeFiles, requireFiles } from './nativeFiles';

type Snapshot = {
  items: LibraryItem[];
  state: LocalState;
  loaded: boolean;
  error: string | null;
};
let snapshot: Snapshot = {
  items: [],
  state: initialState,
  loaded: false,
  error: null,
};
const listeners = new Set<() => void>();
const emit = (next: Partial<Snapshot>) => {
  snapshot = { ...snapshot, ...next };
  listeners.forEach((listener) => listener());
};
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
let startup: Promise<void> | undefined;
let writing = Promise.resolve();

export function initializeLibrary(retry = false): Promise<void> {
  if (retry) startup = undefined;
  startup ??= (async () => {
    try {
      const [rawState, rawItems] = nativeFiles
        ? await Promise.all([nativeFiles.readState(), nativeFiles.list()])
        : [
            Platform.OS === 'web' && typeof localStorage !== 'undefined'
              ? (localStorage.getItem('eldor:local-state') ?? '{}')
              : '{}',
            '[]',
          ];
      emit({
        state: normalizeState(JSON.parse(rawState) as Partial<LocalState>),
        items: JSON.parse(rawItems) as LibraryItem[],
        loaded: true,
        error: null,
      });
    } catch (error) {
      emit({ loaded: true, error: messageOf(error) });
    }
  })();
  return startup;
}
export function useLibrary() {
  return useSyncExternalStore(
    subscribe,
    () => snapshot,
    () => snapshot,
  );
}
export function messageOf(error: unknown) {
  const message =
    error instanceof Error
      ? error.message
      : 'Something interrupted this action. Please try again.';
  const nativeCause = message.match(/(?:Exception|Error):\s*([\s\S]+)$/);
  return nativeCause?.[1]?.trim() || message;
}
export function getLibrary() {
  return snapshot;
}
export function saveState(
  update: (state: LocalState) => LocalState,
): Promise<void> {
  if (snapshot.error) return Promise.reject(new Error(snapshot.error));
  const next = update(snapshot.state);
  emit({ state: next });
  const operation = writing.then(async () => {
    if (nativeFiles) await nativeFiles.writeState(JSON.stringify(next));
    else if (Platform.OS === 'web' && typeof localStorage !== 'undefined')
      localStorage.setItem('eldor:local-state', JSON.stringify(next));
  });
  writing = operation.catch((error) => {
    emit({ error: `Could not save changes: ${messageOf(error)}` });
  });
  return writing;
}
export function setOnboarded() {
  return saveState((state) => ({ ...state, onboarded: true }));
}
export function setLibraryFolder(libraryFolderUri: string) {
  return saveState((state) => ({ ...state, libraryFolderUri }));
}
export function setPreferences(preferences: Partial<Preferences>) {
  return saveState((state) => ({
    ...state,
    preferences: { ...state.preferences, ...preferences },
  }));
}
export function recordProgress(item: LibraryItem, index: number) {
  return saveState((state) => ({
    ...state,
    progress: {
      ...state.progress,
      [item.id]: {
        index: pageIndex(index, item.pageCount),
        updatedAt: Date.now(),
      },
    },
  }));
}
export function recordAudioPosition(id: string, seconds: number) {
  return saveState((state) => ({
    ...state,
    audioPositions: {
      ...state.audioPositions,
      [id]: Math.max(0, Math.floor(seconds)),
    },
  }));
}
export function toggleFavorite(id: string) {
  return saveState((state) => ({
    ...state,
    favorites: state.favorites.includes(id)
      ? state.favorites.filter((value) => value !== id)
      : [...state.favorites, id],
  }));
}
export async function setReadingKind(id: string, kind: ReadingKind) {
  await requireFiles().setReadingKind(id, kind);
  await refreshLibrary();
}
export function addNote(note: Omit<Note, 'id' | 'createdAt'>) {
  return saveState((state) => ({
    ...state,
    notes: [
      ...state.notes,
      {
        ...note,
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        createdAt: Date.now(),
      },
    ],
  }));
}
export function removeNote(id: string) {
  return saveState((state) => ({
    ...state,
    notes: state.notes.filter((note) => note.id !== id),
  }));
}
export function saveRegions(key: string, regions: Region[]) {
  return saveState((state) => ({
    ...state,
    regions: { ...state.regions, [key]: regions },
  }));
}
export async function refreshLibrary() {
  emit({ items: JSON.parse(await requireFiles().list()) as LibraryItem[] });
}
export async function removeItem(id: string) {
  await requireFiles().remove(id);
  emit({ items: snapshot.items.filter((item) => item.id !== id) });
  await saveState((state) => {
    const progress = { ...state.progress };
    delete progress[id];
    const audioPositions = { ...state.audioPositions };
    delete audioPositions[id];
    return {
      ...state,
      progress,
      audioPositions,
      favorites: state.favorites.filter((value) => value !== id),
      notes: state.notes.filter((note) => note.itemId !== id),
      regions: Object.fromEntries(
        Object.entries(state.regions).filter(
          ([key]) => !key.startsWith(id + ':'),
        ),
      ),
    };
  });
}
