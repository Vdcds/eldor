// Omarchy-inspired night palette; artwork keeps its own colors.
export const palette = {
  charcoal: '#1A1B26',
  surface: '#24283B',
  selected: '#2D3449',
  border: '#414868',
  blue: '#9AAED2',
  bluePressed: '#7F95BB',
  silver: '#A9B1D6',
  text: '#C0CAF5',
  muted: '#9AA5CE',
  white: '#F1F3FA',
  paper: '#E8E6DF',
  paperInk: '#303442',
  paperMuted: '#565F70',
  error: '#F0A0AA',
  success: '#9FC6AA',
  readerBg: '#13141C',
  transparent: 'transparent',
} as const;

export const color = {
  background: {
    primary: palette.charcoal,
    surface: palette.surface,
    selected: palette.selected,
    reader: palette.readerBg,
    paper: palette.paper,
  },
  text: {
    primary: palette.text,
    secondary: palette.muted,
    inverse: palette.white,
    onAccent: palette.charcoal,
    brand: palette.blue,
    reader: palette.text,
    paper: palette.paperInk,
    paperSecondary: palette.paperMuted,
  },
  border: { subtle: palette.border, selected: palette.blue },
  accent: {
    primary: palette.blue,
    pressed: palette.bluePressed,
    // Compatibility alias for existing decorative marks; no yellow UI accents.
    gold: palette.silver,
    muted: palette.selected,
  },
  status: { success: palette.success, error: palette.error },
  reader: {
    surface: palette.charcoal,
    focusTint: 'rgba(154, 174, 210, 0.14)',
    coverScrim: 'rgba(19, 20, 28, 0.88)',
  },
  transparent: palette.transparent,
} as const;
