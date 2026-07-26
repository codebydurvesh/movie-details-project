import { ActivityIndicator, View, Text, StyleSheet } from 'react-native';
import { colors, fontSize, spacing } from '@/lib/theme';

export function ScreenLoader() {
  return (
    <View style={styles.centered}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={styles.text}>Loading...</Text>
    </View>
  );
}

export function ScreenEmpty({ message }: { message: string }) {
  return (
    <View style={styles.centered}>
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

export function ScreenError({ message }: { message: string }) {
  return (
    <View style={styles.centered}>
      <Text style={styles.errorText}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.md,
  },
  text: {
    fontSize: fontSize.base,
    color: colors.mutedForeground,
  },
  errorText: {
    fontSize: fontSize.base,
    color: '#ef4444',
    textAlign: 'center',
  },
});