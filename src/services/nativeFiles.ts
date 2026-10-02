import { NativeModule, requireOptionalNativeModule } from 'expo';
import type { ReadingKind } from '@/types/library';
export type ImportProgress = { name: string; stage: string; pages: number };
type Events = { onImportProgress: (event: ImportProgress) => void };
declare class FilesModule extends NativeModule<Events> {
  readState(): Promise<string>;
  writeState(json: string): Promise<void>;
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
