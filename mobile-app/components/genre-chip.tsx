import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, spacing, fontSize, radius } from '@/lib/theme';

interface GenreChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
}

export function GenreChip({ label, selected, onPress }: GenreChipProps) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.chip,
        selected ? styles.selected : styles.unselected,
        pressed && styles.pressed,
      ]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
    >
      <Text style={[styles.label, selected ? styles.labelSelected : styles.labelUnselected]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  selected: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  unselected: {
    backgroundColor: 'transparent',
    borderColor: colors.border,
  },
  pressed: {
    opacity: 0.8,
  },
  label: {
    fontSize: fontSize.sm,
    fontWeight: '500',
  },
  labelSelected: {
    color: colors.accentForeground,
  },
  labelUnselected: {
    color: colors.mutedForeground,
  },
});
