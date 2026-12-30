import { NativeModule, requireOptionalNativeModule } from 'expo';
import type { ReadingKind } from '@/types/library';
export type ImportProgress = { name: string; stage: string; pages: number };
export type VolumeKeyEvent = { direction: 'up' | 'down' };
export type OpenFileEvent = { uri: string; name: string };
export type DeviceScanCategory = 'comic' | 'book' | 'pdf' | 'audio';
export type DeviceScanFile = {
  uri: string;
  path: string;
  name: string;
  folder: string;
  ext: string;
  bytes: number;
  modifiedAt: number;
  category: DeviceScanCategory;
  alreadyImported: boolean;
};
type Events = {
  onImportProgress: (event: ImportProgress) => void;
  onVolumeKey: (event: VolumeKeyEvent) => void;
  onOpenFile: (event: OpenFileEvent) => void;
};
declare class FilesModule extends NativeModule<Events> {
  hasAllFilesAccess(): boolean;
  requestAllFilesAccess(): Promise<boolean>;
  hasNotificationPermission(): boolean;
  requestNotificationPermission(): Promise<boolean>;
  notifyUpdateAvailable(
    version: string,
    downloadUrl: string,
    releaseUrl: string,
  ): boolean;
  scanDeviceStorage(): Promise<string>;
  consumePendingOpenFile(): Promise<string | null>;
  readState(): Promise<string>;
  writeState(json: string): Promise<void>;
  readLibraryBackup(libraryUri: string): Promise<string | null>;
  writeLibraryBackup(libraryUri: string, json: string): Promise<void>;
  setKeepAwake(enabled: boolean): void;
  setVolumePagingEnabled(enabled: boolean): void;
  list(): Promise<string>;
  remove(id: string): Promise<void>;
  setReadingKind(id: string, kind: ReadingKind): Promise<void>;
  importDocument(uri: string, name: string): Promise<string>;
  importComicFolder(uri: string, libraryUri: string): Promise<string>;
  audioSource(id: string): Promise<string>;
  cancelImport(): void;
  chooseFolder(): Promise<string | null>;
  createLibraryFolder(parentUri: string): Promise<string>;
  copyIntoLibrary(
    libraryUri: string,
    sourceUri: string,
    filename: string,
  ): Promise<string>;
  copyFolderIntoLibrary(libraryUri: string, sourceUri: string): Promise<string>;
  downloadMangaDexChapter(
    libraryUri: string,
    chapterId: string,
    title: string,
    chapter: string,
  ): Promise<string>;
  scanFolder(uri: string): Promise<string>;
  sections(id: string): Promise<string>;
  section(id: string, index: number): Promise<string>;
  pageImage(id: string, index: number, preset: string): Promise<string>;
}
export const nativeFiles =
  requireOptionalNativeModule<FilesModule>('EldorFiles');
export function requireFiles() {
  if (!nativeFiles)
    throw new Error(
      'Install the Eldor APK to read local files. Expo Go and the web preview do not include the archive reader.',
    );
  return nativeFiles;
}
