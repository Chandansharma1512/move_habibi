/**
 * Move Habibi design tokens — desert-dusk charcoal / sand / teal,
 * nudged toward official logo forest green + sand-gold.
 * Premium UAE automotive marketplace: atmospheric surfaces, photo-forward
 * listing materials, strong AED hierarchy — not flat grey template shells.
 */
export const colors = {
  ink: '#0A1014',
  inkSoft: '#152025',
  inkLift: '#1E2A30',
  /** Official logo forest green (squircle mark / splash) */
  brandGreen: '#0A3D31',
  sand: '#D0B07E',
  sandDeep: '#A68452',
  sandMuted: 'rgba(208, 176, 126, 0.22)',
  mist: '#E8EEF1',
  mistDeep: '#DDE5EA',
  paper: '#F8FBFC',
  paperWarm: '#F3F6F7',
  /** Slightly greener teal to sit closer to logo #0A3D31 */
  tealInk: '#0A3A38',
  tealBright: '#1A6F7A',
  tealGlow: 'rgba(26, 111, 122, 0.14)',
  line: '#C8D3D9',
  danger: '#9B2C2C',
  success: '#1F6B4A',
  muted: 'rgba(10, 16, 20, 0.58)',
  overlay: 'rgba(10, 16, 20, 0.62)',
  heroSearchBg: 'rgba(248, 251, 252, 0.94)',
  glass: 'rgba(10, 16, 20, 0.42)',
  glassLight: 'rgba(248, 251, 252, 0.12)',
  /** Strong commercial price accent — teal-ink, not marketplace red clone */
  price: '#0C3840',
  chipBg: '#EAF0F3',
  chipActive: '#0C3840',
  cardBorder: '#BFCBCF',
  cardBorderHover: 'rgba(208, 176, 126, 0.55)',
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
  section: 56,
  /** Tighter gaps for dense listing grids */
  tile: 14,
} as const;

export const radii = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 18,
} as const;

export const layout = {
  max: 1200,
  navHeight: 68,
  filterCol: 292,
} as const;

export const shadows = {
  soft: {
    shadowColor: '#0A1014',
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.28,
    shadowRadius: 36,
    elevation: 12,
  },
  lift: {
    shadowColor: '#0A1014',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.14,
    shadowRadius: 20,
    elevation: 5,
  },
  card: {
    shadowColor: '#0A1014',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 14,
    elevation: 4,
  },
  cardHover: {
    shadowColor: '#0A1014',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 22,
    elevation: 8,
  },
  nav: {
    shadowColor: '#0A1014',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
  },
} as const;

/** Full-bleed dusk hero atmosphere until client photography lands. */
export const heroImageUri =
  'https://images.unsplash.com/photo-1617531653332-bd46c24f2068?auto=format&fit=crop&w=2200&q=80';

/** Atmospheric thumbs for empty / skeleton states (not claimed as live inventory). */
export const placeholderCarImages = [
  'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=900&q=75',
  'https://images.unsplash.com/photo-1542362567-b07e54358753?auto=format&fit=crop&w=900&q=75',
  'https://images.unsplash.com/photo-1511919884226-fd3bb6657fd8?auto=format&fit=crop&w=900&q=75',
  'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=900&q=75',
] as const;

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
