import { useEffect, useState, useCallback } from 'react';
import { FlatList, StyleSheet, Text, View, ScrollView, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/lib/auth';
import { apiFetch } from '@/lib/api';
import { HeroBanner } from '@/components/hero-banner';
import { SectionRow } from '@/components/section-row';
import { colors, spacing, fontSize } from '@/lib/theme';

interface Movie {
  id: number;
  title: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  overview: string;
  release_date?: string;
  first_air_date?: string;
}

interface CategoryResponse {
  results: Movie[];
  page: number;
  total_pages: number;
}

export default function Home() {
  const { isAuthenticated } = useAuth();
  const [popular, setPopular] = useState<Movie[]>([]);
  const [topRated, setTopRated] = useState<Movie[]>([]);
  const [nowPlaying, setNowPlaying] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    try {
      const [popData, topData, nowData] = await Promise.all([
        apiFetch<CategoryResponse>('/api/v1/movie/popular?page=1'),
        apiFetch<CategoryResponse>('/api/v1/movie/top_rated?page=1'),
        apiFetch<CategoryResponse>('/api/v1/movie/now_playing?page=1'),
      ]);
      setPopular(popData.results || []);
      setTopRated(topData.results || []);
      setNowPlaying(nowData.results || []);
    } catch {
      // silently keep whatever we had
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      setLoading(true);
      fetchData();
    }
  }, [isAuthenticated, fetchData]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  // Pick hero movie from now playing, first one with backdrop
  const heroMovie = nowPlaying.find((m) => m.backdrop_path && m.overview) || nowPlaying[0];

  if (!isAuthenticated) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.centered}>
          <Text style={styles.brand}>CINE</Text>
          <Text style={styles.brandAccent}>VERSE</Text>
          <Text style={styles.loadingText}>Sign in to browse movies</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />}
      >
        {heroMovie ? (
          <HeroBanner
            id={heroMovie.id}
            title={heroMovie.title}
            backdropPath={heroMovie.backdrop_path}
            overview={heroMovie.overview}
            rating={heroMovie.vote_average}
          />
        ) : null}

        <SectionRow title="Popular" data={popular} loading={loading} />
        <SectionRow title="Top Rated" data={topRated} loading={loading} />
        <SectionRow title="Now Playing" data={nowPlaying} loading={loading} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    paddingBottom: spacing['2xl'],
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  brand: {
    fontSize: fontSize['4xl'],
    fontWeight: '700',
    letterSpacing: 4,
    color: colors.foreground,
  },
  brandAccent: {
    fontSize: fontSize['3xl'],
    fontWeight: '700',
    letterSpacing: 8,
    color: colors.accent,
  },
  loadingText: {
    fontSize: fontSize.sm,
    color: colors.mutedForeground,
    marginTop: spacing.md,
  },
});
