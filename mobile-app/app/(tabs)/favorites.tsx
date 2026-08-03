import { useEffect, useState, useCallback } from 'react';
import { FlatList, StyleSheet, Text, View, Alert, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/lib/auth';
import { apiFetch } from '@/lib/api';
import { MovieCardGrid } from '@/components/movie-card';
import { EmptyState } from '@/components/empty-state';
import { colors, spacing, fontSize } from '@/lib/theme';

interface FavoriteMovie {
  id: number;
  title: string;
  poster_path: string | null;
  vote_average: number;
  mediaId?: number;
  _id?: string;
}

export default function Favorites() {
  const { isAuthenticated } = useAuth();
  const [favorites, setFavorites] = useState<FavoriteMovie[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchFavorites = useCallback(async () => {
    if (!isAuthenticated) return;

    try {
      const data = await apiFetch<FavoriteMovie[]>('/api/v1/user/favorites');
      // The backend returns TMDB-enriched data; each item may have mediaId for deletion
      const items = Array.isArray(data) ? data : [];
      setFavorites(items);
    } catch {
      // keep current state
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      setLoading(true);
      fetchFavorites();
    }
  }, [isAuthenticated, fetchFavorites]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchFavorites();
  };

  const handleRemove = async (movie: FavoriteMovie) => {
    const mediaId = movie.mediaId || movie.id;
    Alert.alert(
      'Remove Favorite',
      `Remove "${movie.title}" from favorites?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              await apiFetch(`/api/v1/user/favorites/${mediaId}`, { method: 'DELETE' });
              setFavorites((prev) =>
                prev.filter((f) => (f.mediaId || f.id) !== mediaId)
              );
            } catch {
              Alert.alert('Error', 'Could not remove favorite');
            }
          },
        },
      ]
    );
  };

  if (!isAuthenticated) {
    return (
      <SafeAreaView style={styles.safe}>
        <EmptyState title="Sign in to see favorites" />
      </SafeAreaView>
    );
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.grid}>
          {Array.from({ length: 6 }).map((_, i) => (
            <View key={i} style={styles.gridItem}>
              <View style={styles.skelPoster} />
            </View>
          ))}
        </View>
      </SafeAreaView>
    );
  }

  if (!favorites.length) {
    return (
      <SafeAreaView style={styles.safe}>
        <EmptyState
          icon={'\u2661'}
          title="No favorites yet"
          description="Tap the heart on any movie to save it here"
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <FlatList
        data={favorites}
        keyExtractor={(item) => String(item.mediaId || item.id || Math.random())}
        renderItem={({ item }) => (
          <View style={styles.gridItem}>
            <MovieCardGrid
              id={item.id}
              title={item.title}
              posterPath={item.poster_path}
              rating={item.vote_average}
              isFavorite
            />
          </View>
        )}
        numColumns={2}
        contentContainerStyle={styles.grid}
        columnWrapperStyle={styles.gridRow}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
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
  skelPoster: {
    width: '100%',
    aspectRatio: 2 / 3,
    borderRadius: 8,
    backgroundColor: colors.secondary,
  },
});
