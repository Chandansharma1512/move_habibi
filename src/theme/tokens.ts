/**
 * Move Habibi design tokens — beige / warm cream from the client reference,
 * with the official forest-green logo retained for brand marks.
 */
export const colors = {
  ink: '#242320',
  inkSoft: '#292724',
  inkLift: '#3A3630',
  /** Official logo forest green (squircle mark / splash) */
  brandGreen: '#0A3D31',
  sand: '#A46B3E',
  sandDeep: '#935E34',
  sandMuted: 'rgba(164, 107, 62, 0.18)',
  mist: '#EEE7DA',
  mistDeep: '#E4D9C8',
  paper: '#FAF5EB',
  paperWarm: '#F4EDE0',
  tealInk: '#242320',
  tealBright: '#A46B3E',
  tealGlow: 'rgba(164, 107, 62, 0.12)',
  line: '#D8CDBC',
  danger: '#9B4C3D',
  success: '#376956',
  muted: '#68645C',
  overlay: 'rgba(36, 35, 32, 0.62)',
  heroSearchBg: '#FAF5EB',
  glass: 'rgba(36, 35, 32, 0.42)',
  glassLight: 'rgba(250, 245, 235, 0.12)',
  price: '#242320',
  chipBg: '#F0E8D9',
  chipActive: '#242320',
  cardBorder: '#D8CDBC',
  cardBorderHover: 'rgba(164, 107, 62, 0.55)',
  header: 'rgba(249, 246, 240, 0.97)',
  banner: '#292724',
  bannerText: '#E8E0D3',
  bannerAccent: '#E8C096',
  field: '#FFFDF9',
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
  filterCol: 268,
} as const;

export const shadows = {
  soft: {
    shadowColor: '#242320',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.18,
    shadowRadius: 32,
    elevation: 12,
  },
  lift: {
    shadowColor: '#242320',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 5,
  },
  card: {
    shadowColor: '#28231C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 4,
  },
  cardHover: {
    shadowColor: '#28231C',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.14,
    shadowRadius: 22,
    elevation: 8,
  },
  nav: {
    shadowColor: '#242320',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
} as const;

/** Local hero from the client reference project. */
export const heroImage = require('../../assets/images/hero-sports-coupe.png');

/** Kept for any remaining URI consumers; homepage uses `heroImage`. */
export const heroImageUri = undefined as string | undefined;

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
