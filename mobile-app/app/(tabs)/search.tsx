import { useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { apiFetch } from '@/lib/api';
import { MediaCard } from '@/components/media-card';
import { ScreenEmpty } from '@/components/screen-helpers';
import { colors, spacing, fontSize } from '@/lib/theme';

interface MediaItem {
  id: number;
  title?: string;
  name?: string;
  poster_path?: string;
  vote_average?: number;
  release_date?: string;
  first_air_date?: string;
  media_type?: string;
}

export default function SearchScreen() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSearch = useCallback(async () => {
    const q = query.trim();
    if (!q) return;
    setLoading(true);
    setSearched(true);
    setError('');
    try {
      const res = await apiFetch<{ success: boolean; data: { results: MediaItem[] } }>(
        `/api/v1/media/search?query=${encodeURIComponent(q)}`
      );
      setResults(res.data?.results ?? []);
    } catch (err: any) {
      setError(err.message || 'Search failed');
    } finally {
      setLoading(false);
    }
  }, [query]);

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <View style={styles.container}>
        <View style={styles.searchBar}>
          <Input
            placeholder="Search movies & TV..."
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
          />
          <Button label="Search" onPress={handleSearch} disabled={loading} />
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        {searched ? (
          <FlatList
            data={results}
            numColumns={2}
            keyExtractor={(item) => String(item.id)}
            columnWrapperStyle={styles.gridRow}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <MediaCard
                item={{ ...item, mediaType: item.media_type || 'movie' }}
                onPress={() =>
                  router.push({
                    pathname: '/detail/[mediaId]',
                    params: { mediaId: String(item.id) },
                  })
                }
              />
            )}
            ListEmptyComponent={
              loading ? null : <ScreenEmpty message="No results found" />
            }
          />
        ) : (
          <ScreenEmpty message="Search for movies and TV shows" />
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
    padding: spacing.lg,
    gap: spacing.md,
  },
  searchBar: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'flex-end',
  },
  searchBarInput: {
    flex: 1,
  },
  error: {
    fontSize: fontSize.sm,
    color: '#ef4444',
    textAlign: 'center',
  },
  list: {
    gap: spacing.md,
    paddingBottom: spacing.xl,
  },
  gridRow: {
    gap: spacing.md,
    marginBottom: spacing.md,
  },
});