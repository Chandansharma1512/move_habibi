/**
 * Move Habibi design tokens — charcoal / desert-sand / teal-ink.
 * Marketplace density tuned toward UAE classifieds energy (Dubizzle-like)
 * while keeping desert-dusk brand identity.
 */
export const colors = {
  ink: '#0B1215',
  inkSoft: '#1A2429',
  sand: '#C4A574',
  sandDeep: '#9A7B4F',
  mist: '#E6ECF0',
  paper: '#F7FAFB',
  tealInk: '#0E3D45',
  tealBright: '#1A6B76',
  line: '#D3DCE0',
  danger: '#9B2C2C',
  success: '#1F6B4A',
  muted: 'rgba(11, 18, 21, 0.62)',
  overlay: 'rgba(11, 18, 21, 0.55)',
  heroSearchBg: 'rgba(247, 250, 251, 0.96)',
  glass: 'rgba(11, 18, 21, 0.35)',
  /** Strong commercial price accent — teal-ink, not marketplace red clone */
  price: '#0E3D45',
  chipBg: '#EEF3F5',
  chipActive: '#0E3D45',
  cardBorder: '#C9D4D9',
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
  section: 48,
  /** Tighter gaps for dense listing grids */
  tile: 12,
} as const;

export const radii = {
  sm: 4,
  md: 8,
  lg: 12,
} as const;

export const layout = {
  max: 1180,
  navHeight: 64,
  filterCol: 280,
} as const;

export const shadows = {
  soft: {
    shadowColor: '#0B1215',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 8,
  },
  lift: {
    shadowColor: '#0B1215',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 3,
  },
  card: {
    shadowColor: '#0B1215',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
} as const;

/** Temporary hero atmosphere until client photography lands. */
export const heroImageUri =
  'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=2000&q=80';

/** Atmospheric thumbs for empty / skeleton states (not claimed as live inventory). */
export const placeholderCarImages = [
  'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=800&q=70',
  'https://images.unsplash.com/photo-1542362567-b07e54358753?auto=format&fit=crop&w=800&q=70',
  'https://images.unsplash.com/photo-1511919884226-fd3bb6657fd8?auto=format&fit=crop&w=800&q=70',
  'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=800&q=70',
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
