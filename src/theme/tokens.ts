/**
 * Move Habibi design tokens — charcoal / desert-sand / teal-ink.
 * From docs/design-homepage.md
 */
export const colors = {
  ink: '#0B1215',
  inkSoft: '#1A2429',
  sand: '#C4A574',
  sandDeep: '#9A7B4F',
  mist: '#E8EEF0',
  paper: '#F7FAFB',
  tealInk: '#0E3D45',
  tealBright: '#1A6B76',
  line: '#D3DCE0',
  danger: '#9B2C2C',
  success: '#1F6B4A',
  muted: 'rgba(11, 18, 21, 0.6)',
  overlay: 'rgba(11, 18, 21, 0.55)',
  heroSearchBg: 'rgba(247, 250, 251, 0.92)',
} as const;

export const fonts = {
  display: 'Fraunces_600SemiBold',
  displayBold: 'Fraunces_700Bold',
  body: 'Manrope_400Regular',
  bodyMedium: 'Manrope_500Medium',
  bodySemi: 'Manrope_600SemiBold',
  bodyBold: 'Manrope_700Bold',
  arabic: 'IBMPlexSansArabic_400Regular',
  arabicMedium: 'IBMPlexSansArabic_500Medium',
  arabicBold: 'IBMPlexSansArabic_700Bold',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radii = {
  sm: 4,
  md: 8,
  lg: 12,
} as const;

export const emirateOptions = [
  'Abu Dhabi',
  'Dubai',
  'Sharjah',
  'Ajman',
  'Umm Al Quwain',
  'Ras Al Khaimah',
  'Fujairah',
] as const;

export type AppColors = typeof colors;
