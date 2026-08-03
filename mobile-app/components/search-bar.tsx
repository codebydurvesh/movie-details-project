import { StyleSheet, TextInput, View, Text, Pressable } from 'react-native';
import { colors, spacing, fontSize, radius } from '@/lib/theme';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  loading?: boolean;
}

export function SearchBar({ value, onChangeText, placeholder = 'Search movies and shows\u2026', loading }: SearchBarProps) {
  return (
    <View style={styles.wrapper}>
      <Text style={styles.icon}>{'\u2315'}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.mutedForeground}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
      />
      {value.length > 0 && (
        <Pressable
          onPress={() => onChangeText('')}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Clear search"
        >
          <Text style={styles.clear}>{'\u2715'}</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  icon: {
    fontSize: fontSize.lg,
    color: colors.mutedForeground,
  },
  input: {
    flex: 1,
    fontSize: fontSize.base,
    color: colors.foreground,
    paddingVertical: 0,
  },
  clear: {
    fontSize: fontSize.sm,
    color: colors.mutedForeground,
    padding: spacing.xs,
  },
});
