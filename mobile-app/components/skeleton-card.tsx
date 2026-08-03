import { StyleSheet, View } from 'react-native';
import { colors, radius } from '@/lib/theme';

export function SkeletonCard({ width = 140, height = 210 }: { width?: number; height?: number }) {
  return (
    <View style={[styles.card, { width, height }]}>
      <View style={styles.shimmer} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.md,
    backgroundColor: colors.secondary,
    overflow: 'hidden',
  },
  shimmer: {
    flex: 1,
    backgroundColor: colors.secondary,
  },
});
