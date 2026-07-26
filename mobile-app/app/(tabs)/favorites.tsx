import { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { apiFetch } from '@/lib/api';
import { MediaCard } from '@/components/media-card';
import { ScreenLoader, ScreenError, ScreenEmpty } from '@/components/screen-helpers';
import { colors, spacing, fontSize } from '@/lib/theme';

interface FavoriteItem {
  _id: string;
  mediaId: string | number;
  mediaTitle: string;
  mediaPoster?: string;
  mediaType?: string;
  mediaRate?: number;
}

export default function FavoritesScreen() {
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const router = useRouter();

  const loadFavorites = useCallback(async () => {
    try {
      setLoading(true);
      const res = await apiFetch<{ success: boolean; data: FavoriteItem[] }>(
        '/api/v1/user/favorites'
      );
      setFavorites(res.data ?? []);
    } catch (err: any) {
      setError(err.message || 'Failed to load favorites');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadFavorites();
    }, [loadFavorites])
  );

  if (loading) return <ScreenLoader />;
  if (error) return <ScreenError message={error} />;
  if (favorites.length === 0) {
    return (
      <SafeAreaView style={styles.safe} edges={['bottom']}>
        <ScreenEmpty message="No favorites yet. Browse movies and add your favorites!" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <FlatList
        data={favorites}
        numColumns={2}
        keyExtractor={(item) => item._id}
        columnWrapperStyle={styles.gridRow}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <MediaCard
            item={{
              id: Number(item.mediaId),
              title: item.mediaTitle,
              poster_path: item.mediaPoster,
              vote_average: item.mediaRate,
            }}
            onPress={() =>
              router.push({
                pathname: '/detail/[mediaId]',
                params: { mediaId: String(item.mediaId) },
              })
            }
          />
        )}
        ListHeaderComponent={
          <Text style={styles.title}>
            Your Favorites ({favorites.length})
          </Text>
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
  title: {
    fontSize: fontSize['2xl'],
    fontWeight: '700',
    color: colors.foreground,
    marginBottom: spacing.md,
  },
  list: {
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  gridRow: {
    gap: spacing.md,
    marginBottom: spacing.md,
  },
});