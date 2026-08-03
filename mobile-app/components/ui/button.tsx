import * as React from 'react';
import {
  Pressable,
  Text,
  StyleSheet,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { colors, radius, spacing, fontSize } from '@/lib/theme';

type Variant = 'default' | 'secondary' | 'outline' | 'ghost' | 'link';
type Size = 'default' | 'sm' | 'lg';

export interface ButtonProps extends Omit<PressableProps, 'children' | 'style'> {
  label: string;
  variant?: Variant;
  size?: Size;
  style?: StyleProp<ViewStyle>;
}

/**
 * Pressable-based button primitive — the React Native counterpart of the web
 * `Button`. Compose it, don't reach for a UI kit. `variant` + `size` cover the
 * common cases; pass `style` to extend.
 */
export function Button({
  label,
  variant = 'default',
  size = 'default',
  style,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        sizeStyles[size],
        variantStyles[variant],
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
      {...props}
    >
      <Text
        style={[
          styles.label,
          labelStyles[variant],
          size === 'sm' && styles.labelSm,
          size === 'lg' && styles.labelLg,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderRadius: radius.md,
  },
  pressed: { opacity: 0.9 },
  disabled: { opacity: 0.5 },
  label: {
    fontSize: fontSize.sm,
    fontWeight: '500',
    color: colors.primaryForeground,
  },
  labelSm: { fontSize: fontSize.sm },
  labelLg: { fontSize: fontSize.base },
});

const sizeStyles: Record<Size, ViewStyle> = {
  default: { height: 44, paddingHorizontal: spacing.md },
  sm: { height: 36, paddingHorizontal: spacing.md },
  lg: { height: 52, paddingHorizontal: spacing['2xl'] },
};

const variantStyles: Record<Variant, ViewStyle> = {
  default: { backgroundColor: colors.primary },
  secondary: { backgroundColor: colors.secondary },
  outline: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  ghost: { backgroundColor: 'transparent' },
  link: { backgroundColor: 'transparent' },
};

const labelStyles: Record<Variant, { color: string; textDecorationLine?: 'underline' }> = {
  default: { color: colors.primaryForeground },
  secondary: { color: colors.secondaryForeground },
  outline: { color: colors.foreground },
  ghost: { color: colors.foreground },
  link: { color: colors.primary, textDecorationLine: 'underline' },
};
