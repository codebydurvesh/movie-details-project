import { useEffect, useState } from 'react';
import { View, Text, ScrollView, FlatList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { apiFetch } from '@/lib/api';
import { MediaCard } from '@/components/media-card';
import { ScreenLoader, ScreenError } from '@/components/screen-helpers';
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

export default function HomeScreen() {
  const [trending, setTrending] = useState<MediaItem[]>([]);
  const [popular, setPopular] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const router = useRouter();

  useEffect(() => {
    async function load() {
      try {
        const [trendingRes, popularRes] = await Promise.all([
          apiFetch<{ success: boolean; data: { results: MediaItem[] } }>('/api/v1/media/trending'),
          apiFetch<{ success: boolean; data: { results: MediaItem[] } }>('/api/v1/media/popular'),
        ]);
        setTrending(trendingRes.data?.results ?? []);
        setPopular(popularRes.data?.results ?? []);
      } catch (err: any) {
        setError(err.message || 'Failed to load');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <ScreenLoader />;
  if (error) return <ScreenError message={error} />;

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Trending</Text>
          <FlatList
            data={trending.slice(0, 10)}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={styles.row}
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
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Popular</Text>
          <FlatList
            data={popular.slice(0, 20)}
            horizontal={false}
            numColumns={2}
            showsVerticalScrollIndicator={false}
            scrollEnabled={false}
            keyExtractor={(item) => String(item.id)}
            columnWrapperStyle={styles.gridRow}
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
          />
        </View>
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
    padding: spacing.lg,
    gap: spacing['2xl'],
  },
  section: {
    gap: spacing.md,
  },
  sectionTitle: {
    fontSize: fontSize['2xl'],
    fontWeight: '700',
    color: colors.foreground,
  },
  row: {
    gap: spacing.md,
    paddingBottom: spacing.xs,
  },
  gridRow: {
    gap: spacing.md,
    marginBottom: spacing.md,
    justifyContent: 'flex-start',
  },
});