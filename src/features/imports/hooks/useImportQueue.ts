import { useSyncExternalStore } from 'react';
import * as DocumentPicker from 'expo-document-picker';
import {
  nativeFiles,
  requireFiles,
  type DeviceScanFile,
} from '@/services/nativeFiles';
import {
  backupLibraryStateNow,
  getLibrary,
  messageOf,
  refreshLibrary,
  restoreLibraryState,
  setLibraryFolder,
} from '@/services/localLibrary';
import { successFeedback } from '@/services/feedback';

type Job = {
  id: string;
  uri: string;
  name: string;
  comicFolder?: boolean;
  status: 'queued' | 'reading' | 'ready' | 'duplicate' | 'error';
  detail: string;
};
let snapshot: {
  jobs: Job[];
  busy: boolean;
  scanningDevice: boolean;
  discovered: DeviceScanFile[];
  hasScannedDevice: boolean;
  error: string | null;
} = {
  jobs: [],
  busy: false,
  scanningDevice: false,
  discovered: [],
  hasScannedDevice: false,
  error: null,
};
const listeners = new Set<() => void>();
let cancelled = false;
const emit = () => listeners.forEach((listener) => listener());
const patch = (id: string, update: Partial<Job>) => {
  snapshot = {
    ...snapshot,
    jobs: snapshot.jobs.map((job) =>
      job.id === id ? { ...job, ...update } : job,
    ),
  };
  emit();
};
async function processJobs() {
  if (snapshot.busy) return;
  snapshot = { ...snapshot, busy: true, error: null };
  cancelled = false;
  emit();
  const files = requireFiles();
  for (const job of snapshot.jobs.filter(
    (value) => value.status === 'queued',
  )) {
    if (cancelled) break;
    patch(job.id, {
      status: 'reading',
      detail: job.uri.startsWith('file://')
        ? 'Indexing in place…'
        : 'Copying to your device…',
    });
    const subscription = files.addListener('onImportProgress', (event) =>
      patch(job.id, {
        detail:
          event.stage === 'indexing'
            ? 'Indexing in place…'
            : event.stage === 'extracting'
              ? `Opening pages${event.pages ? ` · ${event.pages} found` : ''}…`
              : 'Saving your book…',
      }),
    );
    try {
      const result = JSON.parse(
        await (job.comicFolder
          ? files.importComicFolder(
              job.uri,
              getLibrary().state.libraryFolderUri ?? '',
            )
          : files.importDocument(job.uri, job.name)),
      ) as { duplicate: boolean };
      patch(job.id, {
        status: result.duplicate ? 'duplicate' : 'ready',
        detail: result.duplicate ? 'Already in your library' : 'Ready to read',
      });
      snapshot = {
        ...snapshot,
        discovered: snapshot.discovered.map((entry) =>
          entry.uri === job.uri ? { ...entry, alreadyImported: true } : entry,
        ),
      };
      await refreshLibrary();
    } catch (error) {
      patch(job.id, { status: 'error', detail: messageOf(error) });
    } finally {
      subscription.remove();
    }
  }
  snapshot = { ...snapshot, busy: false };
  emit();
  if (!cancelled && snapshot.jobs.some((job) => job.status === 'ready'))
    successFeedback();
}
function enqueue(
  items: { uri: string; name: string; comicFolder?: boolean }[],
) {
  if (items.length === 0) return;
  snapshot = {
    ...snapshot,
    jobs: [
      ...snapshot.jobs,
      ...items.map((item, index): Job => ({
        ...item,
        id: `${Date.now()}-${index}`,
        status: 'queued',
        detail: 'Waiting',
      })),
    ],
  };
  emit();
  void processJobs();
}
async function scanPhone() {
  try {
    const files = requireFiles();
    snapshot = { ...snapshot, scanningDevice: true, error: null };
    emit();
    let granted = files.hasAllFilesAccess();
    if (!granted) {
      granted = await files.requestAllFilesAccess();
    }
    if (!granted) {
      snapshot = {
        ...snapshot,
        scanningDevice: false,
        error:
          'Allow "All files access" in Android settings to scan your whole phone, or pick a specific folder below.',
      };
      emit();
      return;
    }
    const found = JSON.parse(
      await files.scanDeviceStorage(),
    ) as DeviceScanFile[];
    snapshot = {
      ...snapshot,
      scanningDevice: false,
      hasScannedDevice: true,
      discovered: found,
      error: found.length
        ? null
        : 'No comics (CBZ/CBR/CB7/CBT/RAR/7Z), EPUBs, PDFs, or audiobooks were found in your phone storage.',
    };
    emit();
    if (found.length > 0) successFeedback();
  } catch (error) {
    snapshot = {
      ...snapshot,
      scanningDevice: false,
      error: messageOf(error),
    };
    emit();
  }
}
function importDiscovered(uris: string[]) {
  const selected = new Set(uris);
  const items = snapshot.discovered
    .filter((entry) => selected.has(entry.uri))
    .map((entry) => ({ uri: entry.uri, name: entry.name }));
  enqueue(items);
}
async function select(folder: boolean) {
  try {
    requireFiles();
    if (folder) {
      const uri = await requireFiles().chooseFolder();
      if (!uri) return;
      snapshot = { ...snapshot, busy: true, error: null };
      emit();
      const items = JSON.parse(await requireFiles().scanFolder(uri)) as {
        uri: string;
        name: string;
      }[];
      snapshot = {
        ...snapshot,
        busy: false,
        error: items.length
          ? null
          : 'No CBZ, CBR, CB7, CBT, RAR, 7Z, image ZIP, PDF, EPUB, text, or image files were found in that folder.',
      };
      emit();
      enqueue(items);
    } else {
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        multiple: true,
        copyToCacheDirectory: false,
      });
      if (!result.canceled) {
        const libraryFolderUri = getLibrary().state.libraryFolderUri;
        const files = requireFiles();
        const items = libraryFolderUri
          ? await Promise.all(
              result.assets.map(async ({ uri, name }) => ({
                uri: await files.copyIntoLibrary(libraryFolderUri, uri, name),
                name,
              })),
            )
          : result.assets.map(({ uri, name }) => ({ uri, name }));
        enqueue(items);
      }
    }
  } catch (error) {
    snapshot = { ...snapshot, busy: false, error: messageOf(error) };
    emit();
  }
}
async function addFolderToLibrary() {
  const libraryFolderUri = getLibrary().state.libraryFolderUri;
  if (!libraryFolderUri) return;
  try {
    const files = requireFiles();
    const sourceUri = await files.chooseFolder();
    if (!sourceUri) return;
    snapshot = { ...snapshot, busy: true, error: null };
    emit();
    const importedFolderUri = await files.copyFolderIntoLibrary(
      libraryFolderUri,
      sourceUri,
    );
    const items = JSON.parse(await files.scanFolder(importedFolderUri)) as {
      uri: string;
      name: string;
    }[];
    snapshot = {
      ...snapshot,
      busy: false,
      error: items.length
        ? null
        : 'No supported files were found in that folder.',
    };
    emit();
    if (items.length) enqueue(items);
  } catch (error) {
    snapshot = { ...snapshot, busy: false, error: messageOf(error) };
    emit();
  }
}
async function setUpLibrary(restore: boolean) {
  try {
    const files = requireFiles();
    const parentUri = await files.chooseFolder();
    if (!parentUri) return;
    const libraryUri = restore
      ? parentUri
      : await files.createLibraryFolder(parentUri);
    await setLibraryFolder(libraryUri);
    snapshot = { ...snapshot, busy: true, error: null };
    emit();
    if (restore) {
      await restoreLibraryState(libraryUri).catch(() => false);
    } else {
      await backupLibraryStateNow().catch(() => false);
    }
    const items = JSON.parse(await files.scanFolder(libraryUri)) as {
      uri: string;
      name: string;
    }[];
    snapshot = { ...snapshot, busy: false };
    emit();
    if (items.length) enqueue(items);
  } catch (error) {
    snapshot = { ...snapshot, busy: false, error: messageOf(error) };
    emit();
  }
}
export function useImportQueue() {
  const state = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    () => snapshot,
    () => snapshot,
  );
  return {
    ...state,
    available: Boolean(nativeFiles),
    hasAllFilesAccess: Boolean(nativeFiles?.hasAllFilesAccess()),
    scanPhone: () => void scanPhone(),
    importDiscovered,
    clearDiscovered: () => {
      snapshot = { ...snapshot, discovered: [], hasScannedDevice: false };
      emit();
    },
    selectFiles: () => void select(false),
    selectComicFolder: () => {
      void (async () => {
        try {
          const uri = await requireFiles().chooseFolder();
          if (uri) enqueue([{ uri, name: 'Comic folder', comicFolder: true }]);
        } catch (error) {
          snapshot = { ...snapshot, error: messageOf(error) };
          emit();
        }
      })();
    },
    selectFolder: () => void select(true),
    createLibrary: () => void setUpLibrary(false),
    restoreLibrary: () => void setUpLibrary(true),
    addFolderToLibrary: () => void addFolderToLibrary(),
    cancel: () => {
      cancelled = true;
      nativeFiles?.cancelImport();
      snapshot = {
        ...snapshot,
        jobs: snapshot.jobs.map((job) =>
          job.status === 'queued'
            ? { ...job, status: 'error', detail: 'Import cancelled.' }
            : job,
        ),
      };
      emit();
    },
    retry: (id: string) => {
      patch(id, { status: 'queued', detail: 'Waiting' });
      void processJobs();
    },
  };
}
