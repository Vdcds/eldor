import { color } from './colors';
import type { ReaderTheme } from '@/types/library';

export const darkReaderTheme = {
  background: color.background.reader,
  surface: color.reader.surface,
  text: color.text.reader,
  accent: color.accent.gold,
} as const;

export type ReaderSurfaceTokens = {
  background: string;
  surface: string;
  ink: string;
  muted: string;
  border: string;
  accent: string;
  selection: string;
  isLight: boolean;
};

export function readerSurfaceTheme(
  theme: ReaderTheme = 'night',
): ReaderSurfaceTokens {
  switch (theme) {
    case 'paper':
      return {
        background: color.background.paper,
        surface: color.background.paper,
        ink: color.text.paper,
        muted: color.text.paperSecondary,
        border: color.border.subtle,
        accent: color.text.paperSecondary,
        selection: color.reader.focusTint,
        isLight: true,
      };
    case 'sepia':
      return {
        background: color.background.sepia,
        surface: color.reader.sepiaSurface,
        ink: color.text.sepia,
        muted: color.text.sepiaSecondary,
        border: color.border.sepia,
        accent: color.text.sepiaSecondary,
        selection: color.reader.sepiaTint,
        isLight: true,
      };
    case 'oled':
      return {
        background: color.background.oled,
        surface: color.reader.oledSurface,
        ink: color.text.reader,
        muted: color.text.secondary,
        border: color.border.oled,
        accent: color.accent.primary,
        selection: color.reader.focusTint,
        isLight: false,
      };
    case 'night':
    default:
      return {
        background: color.background.reader,
        surface: color.reader.surface,
        ink: color.text.reader,
        muted: color.text.secondary,
        border: color.border.subtle,
        accent: color.accent.primary,
        selection: color.reader.focusTint,
        isLight: false,
      };
  }
}
