export type DocumentFormat =
  'cbz' | 'cbr' | 'pdf' | 'epub' | 'images' | 'text' | 'audio';
export type ReadingKind = 'book' | 'comic' | 'manga';
export type LibraryItem = {
  id: string;
  title: string;
  author: string;
  description: string;
  filename: string;
  format: DocumentFormat;
  readingKind?: ReadingKind;
  bytes: number;
  createdAt: number;
  pageCount: number;
  coverUri: string;
};
export type Direction = 'ltr' | 'rtl' | 'vertical';
export type Progress = { index: number; updatedAt: number };
export type Note = {
  id: string;
  itemId: string;
  index: number;
  text: string;
  type: 'note' | 'bookmark';
  createdAt: number;
};
export type Region = {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
};
export type Preferences = {
  direction: Direction;
  fontSize: number;
  theme: 'paper' | 'night';
  haptics: boolean;
};
export type LocalState = {
  version: 1;
  onboarded: boolean;
  libraryFolderUri?: string;
  preferences: Preferences;
  progress: Record<string, Progress>;
  audioPositions?: Record<string, number>;
  favorites: string[];
  notes: Note[];
  regions: Record<string, Region[]>;
};
export type ReaderSection = {
  kind: 'image' | 'text' | 'html';
  uri: string;
  title?: string;
  text?: string;
  rootUri?: string;
};
export type SectionSummary = { index: number; title: string };
