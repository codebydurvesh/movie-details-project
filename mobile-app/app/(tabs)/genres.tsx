import { useEffect, useState, useCallback } from 'react';
import { FlatList, StyleSheet, Text, View, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useAuth } from '@/lib/auth';
import { apiFetch } from '@/lib/api';
import { GenreChip } from '@/components/genre-chip';
import { colors, spacing, fontSize } from '@/lib/theme';

interface Genre {
  id: number;
  name: string;
}

export default function Genres() {
  const { isAuthenticated } = useAuth();
  const [genres, setGenres] = useState<Genre[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchGenres = useCallback(async () => {
    if (!isAuthenticated) return;

    try {
      const data = await apiFetch<{ genres: Genre[] }>('/api/v1/movie/genres');
      setGenres(data.genres || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load genres');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      setLoading(true);
      fetchGenres();
    }
  }, [isAuthenticated, fetchGenres]);

  const handleGenrePress = (genre: Genre) => {
    router.push(`/genre/${genre.id}?name=${encodeURIComponent(genre.name)}`);
  };

  if (!isAuthenticated) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.centered}>
          <Text style={styles.loginText}>Sign in to browse genres</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <View style={styles.container}>
        <Text style={styles.heading}>Browse by Genre</Text>
        <Text style={styles.subtitle}>Discover movies by category</Text>

        {loading ? (
          <ActivityIndicator size="large" color={colors.accent} style={styles.loader} />
        ) : error ? (
          <View style={styles.centered}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : (
          <View style={styles.chipGrid}>
            {genres.map((genre) => (
              <GenreChip
                key={genre.id}
                label={genre.name}
                onPress={() => handleGenrePress(genre)}
              />
            ))}
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    padding: spacing.xl,
  },
  heading: {
    fontSize: fontSize['2xl'],
    fontWeight: '700',
    color: colors.foreground,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: fontSize.sm,
    color: colors.mutedForeground,
    marginBottom: spacing['2xl'],
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  loader: {
    marginTop: spacing['3xl'],
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loginText: {
    fontSize: fontSize.base,
    color: colors.mutedForeground,
  },
  errorText: {
    fontSize: fontSize.sm,
    color: colors.destructive,
  },
});
