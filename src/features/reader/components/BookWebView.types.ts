import type { ReaderTheme } from '@/types/library';

export type BookWebViewProps = {
  source: { html: string; uri?: never } | { uri: string; html?: never };
  css: string;
  theme: ReaderTheme;
  lookup: boolean;
  initialScrollRatio?: number;
  onMessage: (message: string) => void;
};
