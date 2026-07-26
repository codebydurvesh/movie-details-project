/**
 * Design tokens for the app — the React Native analog of the CSS custom
 * properties (`--background`, `--primary`, …) that a web template keeps in
 * `globals.css`. StyleSheet has no theme variables, so import these constants
 * instead of hard-coding hex values in components. Values track the shadcn
 * "zinc" light palette.
 */

export const colors = {
  background: '#ffffff',
  foreground: '#09090b',
  card: '#ffffff',
  cardForeground: '#09090b',
  primary: '#18181b',
  primaryForeground: '#fafafa',
  secondary: '#f4f4f5',
  secondaryForeground: '#18181b',
  muted: '#f4f4f5',
  mutedForeground: '#71717a',
  accent: '#f4f4f5',
  accentForeground: '#18181b',
  border: '#e4e4e7',
  input: '#e4e4e7',
  ring: '#18181b',
} as const;

/** Corner radii. `lg` is the base (0.5rem ≈ 8px); `md`/`sm` step down like the web tokens. */
export const radius = {
  sm: 4,
  md: 6,
  lg: 8,
  full: 9999,
} as const;

/** Spacing scale (px). Mirrors a Tailwind-ish rhythm so layouts stay consistent. */
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  '2xl': 32,
  '3xl': 48,
} as const;

/** Font sizes (px). */
export const fontSize = {
  xs: 12,
  sm: 14,
  base: 16,
  lg: 18,
  xl: 20,
  '2xl': 24,
  '3xl': 30,
  '4xl': 36,
} as const;

export const theme = { colors, radius, spacing, fontSize } as const;
