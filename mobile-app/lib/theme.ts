/**
 * Design tokens for the app — the React Native analog of the CSS custom
 * properties (`--background`, `--primary`, …) that a web template keeps in
 * `globals.css`. StyleSheet has no theme variables, so import these constants
 * instead of hard-coding hex values in components.
 *
 * Palette: cinematic dark — warm charcoal canvas, amber accent, muted warm greys.
 * A cinema lobby before the film starts: quiet, dark, the screen glow ahead.
 */

export const colors = {
  background: '#0d0c0c',
  foreground: '#f0eee7',
  card: '#171515',
  cardForeground: '#f0eee7',
  primary: '#d49b20',
  primaryForeground: '#0d0c0c',
  secondary: '#2a2725',
  secondaryForeground: '#f0eee7',
  muted: '#2a2725',
  mutedForeground: '#8a8882',
  accent: '#d49b20',
  accentForeground: '#0d0c0c',
  border: '#2a2725',
  input: '#2a2725',
  ring: '#d49b20',
  destructive: '#ef4444',
  destructiveForeground: '#f0eee7',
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
