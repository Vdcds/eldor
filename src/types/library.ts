export type DocumentFormat =
  'cbz' | 'cbr' | 'cb7' | 'pdf' | 'epub' | 'images' | 'text' | 'audio';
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
export type PageStyle = 'original' | 'clarity' | 'ink';
export type ReaderTheme = 'paper' | 'sepia' | 'night' | 'oled';
export type LineHeightPreset = 'compact' | 'comfortable' | 'relaxed';
export type MarginPreset = 'narrow' | 'balanced' | 'wide';
export type ProseFont = 'serif' | 'sans' | 'mono';
export type PageTurnAnimation = 'slide' | 'curl' | 'none';
export type Progress = {
  index: number;
  updatedAt: number;
  scrollRatio?: number;
};
export type BookReaderPrefs = {
  direction?: Direction;
  originalPdf?: boolean;
  pageStyle?: PageStyle;
  fitWidth?: boolean;
};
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
  theme: ReaderTheme;
  lineHeight?: LineHeightPreset;
  margins?: MarginPreset;
  proseFont?: ProseFont;
  pageAnimation?: PageTurnAnimation;
  showReadingFooter?: boolean;
  haptics: boolean;
  keepAwake?: boolean;
  volumePaging?: boolean;
  showSampleShelf?: boolean;
};
export type LocalState = {
  version: 1;
  onboarded: boolean;
  libraryFolderUri?: string;
  dismissedUpdateVersion?: string;
  notifiedUpdateVersion?: string;
  askedNotifications?: boolean;
  preferences: Preferences;
  progress: Record<string, Progress>;
  audioPositions?: Record<string, number>;
  bookPrefs?: Record<string, BookReaderPrefs>;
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
