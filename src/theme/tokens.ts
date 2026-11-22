/**
 * GigWork design tokens — the single source of truth for colour, type, spacing, radius,
 * elevation and motion. Values in `palettes` must match AGENTS.md exactly; run
 * `npm run check:contrast` after any change.
 */

export const brand = {
  purple: '#401080',
  orange: '#FF7900',
  white: '#FFFFFF',
  /** Intro / splash background (same in both themes). */
  night: '#100D18',
} as const;

export type ColorTokens = {
  background: string;
  surface: string;
  surfaceSecondary: string;
  primary: string;
  onPrimary: string;
  /** Orange for attention actions (icons, outlines, large text). */
  accent: string;
  /**
   * Fill for orange buttons. CONTRAST ADJUSTMENT (documented, see `npm run check:contrast`):
   * light `#FFFFFF` on `accent #D65C00` is 3.90:1 (< 4.5 for 16px labels), so filled buttons use a
   * slightly darker orange in light mode. Dark mode keeps `accent`.
   */
  accentFill: string;
  onAccent: string;
  textPrimary: string;
  textSecondary: string;
  border: string;
  /** Boundary of interactive controls (inputs) — must reach 3:1 against surface. */
  borderStrong: string;
  success: string;
  warning: string;
  error: string;
  info: string;
  /** Translucent scrim for overlays. */
  scrim: string;
};

export const palettes: { light: ColorTokens; dark: ColorTokens } = {
  light: {
    background: '#F8F7FB',
    surface: '#FFFFFF',
    surfaceSecondary: '#F0ECF5',
    primary: '#401080',
    onPrimary: '#FFFFFF',
    accent: '#D65C00',
    accentFill: '#BF5500',
    onAccent: '#FFFFFF',
    textPrimary: '#21172E',
    textSecondary: '#71687D',
    border: '#E7E1EF',
    borderStrong: '#736A80',
    success: '#157C46',
    warning: '#9E5C00',
    error: '#C83242',
    info: '#245FCE',
    scrim: 'rgba(16, 13, 24, 0.5)',
  },
  dark: {
    background: '#100D18',
    surface: '#1D1729',
    surfaceSecondary: '#2A2238',
    primary: '#B89AFF',
    onPrimary: '#100D18',
    accent: '#FF8A24',
    accentFill: '#FF8A24',
    onAccent: '#100D18',
    textPrimary: '#F5F2FA',
    textSecondary: '#A9A1B8',
    border: '#3C334B',
    borderStrong: '#A9A1B8',
    success: '#42D392',
    warning: '#FFC46B',
    error: '#FF7081',
    info: '#7DAEFF',
    scrim: 'rgba(0, 0, 0, 0.6)',
  },
};

/** Font families (Outfit, @expo-google-fonts/outfit). Keys are the names registered with useFonts. */
export const fonts = {
  regular: 'Outfit_400Regular',
  medium: 'Outfit_500Medium',
  semibold: 'Outfit_600SemiBold',
  bold: 'Outfit_700Bold',
  extrabold: 'Outfit_800ExtraBold',
} as const;

export const typography = {
  display: { fontFamily: fonts.extrabold, fontSize: 34, lineHeight: 40, letterSpacing: -0.5 },
  h1: { fontFamily: fonts.bold, fontSize: 28, lineHeight: 34, letterSpacing: -0.3 },
  h2: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 28 },
  h3: { fontFamily: fonts.semibold, fontSize: 18, lineHeight: 24 },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 24 },
  bodyStrong: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 24 },
  label: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 20 },
  caption: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 20 },
  overline: { fontFamily: fonts.semibold, fontSize: 12, lineHeight: 16, letterSpacing: 0.8 },
} as const;
export type TypographyVariant = keyof typeof typography;

/** 4-pt spacing scale. */
export const spacing = { xxs: 2, xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 } as const;

export const radius = { sm: 8, md: 12, lg: 16, xl: 24, pill: 999 } as const;

/** Android elevation + matching shadow colour. */
export const elevation = {
  none: { elevation: 0 },
  low: { elevation: 2 },
  medium: { elevation: 6 },
  high: { elevation: 12 },
} as const;

/** Minimum touch target (dp). */
export const touchTarget = 48;

export const motion = {
  duration: { instant: 100, fast: 180, base: 260, slow: 420, intro: 3000 },
  spring: {
    /** Press feedback. */
    snappy: { damping: 18, stiffness: 320, mass: 0.6 },
    /** Elements entering. */
    gentle: { damping: 16, stiffness: 140, mass: 1 },
    /** Settles with a visible overshoot (logo). */
    bouncy: { damping: 9, stiffness: 160, mass: 0.9 },
  },
  pressScale: 0.96,
} as const;

export type ThemeName = 'light' | 'dark';
export type Theme = {
  name: ThemeName;
  colors: ColorTokens;
  typography: typeof typography;
  spacing: typeof spacing;
  radius: typeof radius;
  elevation: typeof elevation;
  motion: typeof motion;
};

export const themes: Record<ThemeName, Theme> = {
  light: { name: 'light', colors: palettes.light, typography, spacing, radius, elevation, motion },
  dark: { name: 'dark', colors: palettes.dark, typography, spacing, radius, elevation, motion },
};
