export const font = {
  displayMedium: 'Lora_500Medium',
  displaySemiBold: 'Lora_600SemiBold',
  displayBold: 'Lora_700Bold',
  uiRegular: 'DMSans_400Regular',
  uiMedium: 'DMSans_500Medium',
  uiSemiBold: 'DMSans_600SemiBold',
  uiBold: 'DMSans_700Bold',
  monoRegular: 'JetBrainsMono_400Regular',
  monoMedium: 'JetBrainsMono_500Medium',
} as const;

export const typeScale = {
  brand: { size: 44, lineHeight: 48, family: font.monoMedium },
  display: { size: 36, lineHeight: 42, family: font.monoMedium },
  h1: { size: 28, lineHeight: 36, family: font.monoMedium },
  h2: { size: 22, lineHeight: 30, family: font.monoMedium },
  h3: { size: 20, lineHeight: 28, family: font.uiSemiBold },
  bodyLarge: { size: 17, lineHeight: 26, family: font.uiRegular },
  body: { size: 16, lineHeight: 24, family: font.uiRegular },
  bodySmall: { size: 14, lineHeight: 20, family: font.uiRegular },
  label: { size: 14, lineHeight: 18, family: font.uiSemiBold },
  button: { size: 15, lineHeight: 20, family: font.uiSemiBold },
  metadata: { size: 12, lineHeight: 18, family: font.monoRegular },
  eyebrow: { size: 12, lineHeight: 18, family: font.monoMedium },
} as const;
