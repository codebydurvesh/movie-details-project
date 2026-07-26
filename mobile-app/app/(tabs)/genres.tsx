import { useEffect, useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { apiFetch } from '@/lib/api';
import { ScreenLoader, ScreenError, ScreenEmpty } from '@/components/screen-helpers';
import { colors, spacing, fontSize, radius } from '@/lib/theme';

interface Genre {
  id: number;
  name: string;
}

export default function GenresScreen() {
  const [genres, setGenres] = useState<Genre[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const res = await apiFetch<{ success: boolean; data: { genres: Genre[] } }>(
          '/api/v1/media/genres'
        );
        setGenres(res.data?.genres ?? []);
      } catch (err: any) {
        setError(err.message || 'Failed to load genres');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <ScreenLoader />;
  if (error) return <ScreenError message={error} />;
  if (genres.length === 0) return <ScreenEmpty message="No genres available" />;

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Browse by Genre</Text>
        <Text style={styles.subtitle}>
          Select a genre to explore movies and shows
        </Text>

        <View style={styles.grid}>
          {genres.map((genre) => (
            <Pressable
              key={genre.id}
              accessibilityRole="button"
              accessibilityLabel={genre.name}
              onPress={() => setSelected(selected === genre.id ? null : genre.id)}
              style={({ pressed }) => [
                styles.chip,
                selected === genre.id && styles.chipSelected,
                pressed && styles.chipPressed,
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  selected === genre.id && styles.chipTextSelected,
                ]}
              >
                {genre.name}
              </Text>
            </Pressable>
          ))}
        </View>

        {selected ? (
          <View style={styles.selectedInfo}>
            <Text style={styles.selectedLabel}>Selected genre</Text>
            <Text style={styles.selectedValue}>
              {genres.find((g) => g.id === selected)?.name}
            </Text>
            <Text style={styles.selectedHint}>
              Navigate to Search to find content in this genre
            </Text>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    padding: spacing.xl,
    gap: spacing.lg,
  },
  title: {
    fontSize: fontSize['2xl'],
    fontWeight: '700',
    color: colors.foreground,
  },
  subtitle: {
    fontSize: fontSize.base,
    color: colors.mutedForeground,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  chipSelected: {
    backgroundColor: colors.foreground,
    borderColor: colors.foreground,
  },
  chipPressed: {
    opacity: 0.8,
  },
  chipText: {
    fontSize: fontSize.sm,
    fontWeight: '500',
    color: colors.foreground,
  },
  chipTextSelected: {
    color: colors.background,
  },
  selectedInfo: {
    padding: spacing.lg,
    backgroundColor: colors.muted,
    borderRadius: radius.lg,
    gap: spacing.xs,
  },
  selectedLabel: {
    fontSize: fontSize.xs,
    fontWeight: '600',
    color: colors.mutedForeground,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  selectedValue: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.foreground,
  },
  selectedHint: {
    fontSize: fontSize.sm,
    color: colors.mutedForeground,
    marginTop: spacing.xs,
  },
});