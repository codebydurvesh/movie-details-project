import { useEffect, useState, useCallback, useRef } from 'react';
import { FlatList, StyleSheet, Text, View, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/lib/auth';
import { apiFetch } from '@/lib/api';
import { SearchBar } from '@/components/search-bar';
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

export default function Search() {
  const { isAuthenticated } = useAuth();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [hasSearched, setHasSearched] = useState(false);
  const [error, setError] = useState('');
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const doSearch = useCallback(
    async (searchQuery: string, searchPage: number) => {
      if (!searchQuery.trim() || !isAuthenticated) return;

      setLoading(true);
      setError('');

      try {
        const data = await apiFetch<SearchResponse>(
          `/api/v1/movie/search?query=${encodeURIComponent(searchQuery.trim())}&page=${searchPage}`
        );
        if (searchPage === 1) {
          setResults(data.results || []);
        } else {
          setResults((prev) => [...prev, ...(data.results || [])]);
        }
        setTotalPages(data.total_pages || 0);
        setHasSearched(true);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Search failed');
        if (searchPage === 1) setResults([]);
      } finally {
        setLoading(false);
      }
    },
    [isAuthenticated]
  );

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (!query.trim()) {
      setResults([]);
      setHasSearched(false);
      return;
    }

    debounceRef.current = setTimeout(() => {
      setPage(1);
      doSearch(query, 1);
    }, 400);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, doSearch]);

  const loadMore = () => {
    if (loading || page >= totalPages) return;
    const nextPage = page + 1;
    setPage(nextPage);
    doSearch(query, nextPage);
  };

  if (!isAuthenticated) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.loginPrompt}>
          <Text style={styles.loginText}>Sign in to search</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <SearchBar value={query} onChangeText={setQuery} loading={loading} />
      </View>

      {error ? (
        <View style={styles.errorWrap}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      {!hasSearched && !query.trim() ? (
        <EmptyState
          icon={'\u2315'}
          title="Search movies and shows"
          description="Find your next watch by title"
        />
      ) : loading && results.length === 0 ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color={colors.accent} />
        </View>
      ) : results.length === 0 && hasSearched ? (
        <EmptyState
          title="No results"
          description={`Nothing found for "${query}"\u2014try different keywords`}
        />
      ) : (
        <FlatList
          data={results}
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    backgroundColor: colors.background,
  },
  loginPrompt: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loginText: {
    fontSize: fontSize.base,
    color: colors.mutedForeground,
  },
  errorWrap: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.md,
  },
  errorText: {
    fontSize: fontSize.sm,
    color: colors.destructive,
  },
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grid: {
    paddingHorizontal: spacing.xl,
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
