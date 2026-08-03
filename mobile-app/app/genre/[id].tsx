import { useEffect, useState, useCallback } from 'react';
import { FlatList, StyleSheet, Text, View, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import { useAuth } from '@/lib/auth';
import { apiFetch } from '@/lib/api';
import { MovieCardGrid } from '@/components/movie-card';
import { EmptyState } from '@/components/empty-state';
import { colors, spacing, fontSize } from '@/lib/theme';

interface Movie {
  id: number;
  title: string;
  poster_path: string | null;
  vote_average: number;
}

interface SearchResponse {
  results: Movie[];
  page: number;
  total_pages: number;
}

export default function GenreMovies() {
  const { id, name } = useLocalSearchParams<{ id: string; name: string }>();
  const { isAuthenticated } = useAuth();

  const genreName = name || 'Genre';
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [error, setError] = useState('');

  const fetchMovies = useCallback(
    async (searchPage: number) => {
      if (!isAuthenticated) return;

      try {
        const data = await apiFetch<SearchResponse>(
          `/api/v1/movie/search?query=${encodeURIComponent(genreName)}&page=${searchPage}`
        );
        if (searchPage === 1) {
          setMovies(data.results || []);
        } else {
          setMovies((prev) => [...prev, ...(data.results || [])]);
        }
        setTotalPages(data.total_pages || 0);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load movies');
      } finally {
        setLoading(false);
      }
    },
    [genreName, isAuthenticated]
  );

  useEffect(() => {
    if (isAuthenticated) {
      setLoading(true);
      setPage(1);
      fetchMovies(1);
    }
  }, [isAuthenticated, fetchMovies]);

  const loadMore = () => {
    if (loading || page >= totalPages) return;
    const nextPage = page + 1;
    setPage(nextPage);
    fetchMovies(nextPage);
  };

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ title: genreName }} />

      {loading ? (
        <ActivityIndicator size="large" color={colors.accent} style={styles.loader} />
      ) : error ? (
        <EmptyState title="Could not load movies" description={error} />
      ) : movies.length === 0 ? (
        <EmptyState
          title="No movies found"
          description={`No results in "${genreName}"`}
        />
      ) : (
        <FlatList
          data={movies}
          keyExtractor={(item, index) => `${item.id}-${index}`}
          renderItem={({ item }) => (
            <View style={styles.gridItem}>
              <MovieCardGrid
                id={item.id}
                title={item.title}
                posterPath={item.poster_path}
                rating={item.vote_average}
              />
            </View>
          )}
          numColumns={2}
          contentContainerStyle={styles.grid}
          columnWrapperStyle={styles.gridRow}
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loader: {
    marginTop: 100,
  },
  grid: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing['2xl'],
  },
  gridRow: {
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  gridItem: {
    flex: 1,
  },
});
