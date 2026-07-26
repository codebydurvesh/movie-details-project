import { useEffect, useState } from 'react';
import { View, Text, ScrollView, Image, Pressable, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { ScreenLoader, ScreenError } from '@/components/screen-helpers';
import { useAuth } from '@/lib/auth';
import { colors, spacing, fontSize, radius } from '@/lib/theme';

interface DetailData {
  id: number;
  title?: string;
  name?: string;
  poster_path?: string;
  backdrop_path?: string;
  overview?: string;
  vote_average?: number;
  release_date?: string;
  first_air_date?: string;
  genres?: { id: number; name: string }[];
  runtime?: number;
  number_of_seasons?: number;
  number_of_episodes?: number;
  tagline?: string;
}

const IMG_BASE = 'https://image.tmdb.org/t/p/w500';

export default function DetailScreen() {
  const { mediaId } = useLocalSearchParams<{ mediaId: string }>();
  const { user } = useAuth();
  const [detail, setDetail] = useState<DetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isFavorite, setIsFavorite] = useState(false);
  const [favLoading, setFavLoading] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const res = await apiFetch<{ success: boolean; data: DetailData }>(
          `/api/v1/media/detail/${mediaId}`
        );
        setDetail(res.data);
      } catch (err: any) {
        setError(err.message || 'Failed to load details');
      } finally {
        setLoading(false);
      }
    }

    async function checkFav() {
      if (!user) return;
      try {
        const res = await apiFetch<{ success: boolean; data: Record<string, unknown>[] }>(
          '/api/v1/user/favorites'
        );
        const favs = res.data ?? [];
        setIsFavorite(favs.some((f) => {
          const favMediaId = String(f.mediaId ?? f._id ?? '');
          return favMediaId === String(mediaId);
        }));
      } catch {
        // ignore
      }
    }

    load();
    if (user) checkFav();
  }, [mediaId, user]);

  const toggleFavorite = async () => {
    if (!user) {
      Alert.alert('Sign In Required', 'Please sign in to add favorites.');
      return;
    }
    if (!detail) return;
    setFavLoading(true);
    try {
      if (isFavorite) {
        await apiFetch(`/api/v1/user/favorites/${mediaId}`, { method: 'DELETE' });
        setIsFavorite(false);
      } else {
        await apiFetch('/api/v1/user/favorites', {
          method: 'POST',
          body: JSON.stringify({
            mediaId,
            mediaType: detail.title ? 'movie' : 'tv',
            mediaTitle: detail.title || detail.name,
            mediaPoster: detail.poster_path,
            mediaRate: detail.vote_average,
          }),
        });
        setIsFavorite(true);
      }
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to update favorites');
    } finally {
      setFavLoading(false);
    }
  };

  if (loading) return <ScreenLoader />;
  if (error || !detail) return <ScreenError message={error || 'Not found'} />;

  const title = detail.title || detail.name || 'Untitled';
  const date = detail.release_date || detail.first_air_date;
  const year = date ? new Date(date).getFullYear() : null;
  const runtime = detail.runtime
    ? `${Math.floor(detail.runtime / 60)}h ${detail.runtime % 60}m`
    : null;
  const episodes = detail.number_of_seasons
    ? `${detail.number_of_seasons} seasons, ${detail.number_of_episodes ?? 0} episodes`
    : null;

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.container}>
        {detail.backdrop_path ? (
          <Image
            source={{ uri: IMG_BASE + detail.backdrop_path }}
            style={styles.backdrop}
            resizeMode="cover"
          />
        ) : null}

        <View style={styles.content}>
          <View style={styles.headerRow}>
            <View style={styles.posterWrap}>
              {detail.poster_path ? (
                <Image
                  source={{ uri: IMG_BASE + detail.poster_path }}
                  style={styles.poster}
                  resizeMode="cover"
                />
              ) : (
                <View style={styles.posterPlaceholder}>
                  <Text style={styles.posterPlaceholderText}>
                    {title.charAt(0)}
                  </Text>
                </View>
              )}
            </View>

            <View style={styles.headerInfo}>
              <Text style={styles.title}>{title}</Text>
              {detail.tagline ? (
                <Text style={styles.tagline}>{detail.tagline}</Text>
              ) : null}
              {year ? <Text style={styles.meta}>{year}</Text> : null}
              {detail.vote_average != null ? (
                <View style={styles.ratingRow}>
                  <Text style={styles.ratingStar}>{'\u2605'}</Text>
                  <Text style={styles.ratingText}>
                    {detail.vote_average.toFixed(1)}
                  </Text>
                </View>
              ) : null}
              {runtime ? <Text style={styles.meta}>{runtime}</Text> : null}
              {episodes ? <Text style={styles.meta}>{episodes}</Text> : null}
            </View>
          </View>

          {detail.genres && detail.genres.length > 0 ? (
            <View style={styles.genreRow}>
              {detail.genres.map((g) => (
                <View key={g.id} style={styles.genreChip}>
                  <Text style={styles.genreText}>{g.name}</Text>
                </View>
              ))}
            </View>
          ) : null}

          {detail.overview ? (
            <View style={styles.overviewSection}>
              <Text style={styles.sectionTitle}>Overview</Text>
              <Text style={styles.overview}>{detail.overview}</Text>
            </View>
          ) : null}

          <Button
            label={
              favLoading
                ? 'Updating...'
                : isFavorite
                  ? 'Remove from Favorites'
                  : 'Add to Favorites'
            }
            variant={isFavorite ? 'outline' : 'default'}
            onPress={toggleFavorite}
            disabled={favLoading}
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
    paddingBottom: spacing['3xl'],
  },
  backdrop: {
    width: '100%',
    height: 200,
    backgroundColor: colors.muted,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.lg,
  },
  headerRow: {
    flexDirection: 'row',
    gap: spacing.lg,
    marginTop: -40,
  },
  posterWrap: {
    width: 120,
  },
  poster: {
    width: 120,
    height: 180,
    borderRadius: radius.lg,
    backgroundColor: colors.muted,
    borderWidth: 2,
    borderColor: colors.background,
  },
  posterPlaceholder: {
    width: 120,
    height: 180,
    borderRadius: radius.lg,
    backgroundColor: colors.muted,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.background,
  },
  posterPlaceholderText: {
    fontSize: fontSize['4xl'],
    fontWeight: '700',
    color: colors.mutedForeground,
  },
  headerInfo: {
    flex: 1,
    gap: spacing.xs,
    justifyContent: 'flex-end',
    paddingTop: 40,
  },
  title: {
    fontSize: fontSize['2xl'],
    fontWeight: '700',
    color: colors.foreground,
  },
  tagline: {
    fontSize: fontSize.sm,
    color: colors.mutedForeground,
    fontStyle: 'italic',
  },
  meta: {
    fontSize: fontSize.sm,
    color: colors.mutedForeground,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  ratingStar: {
    fontSize: fontSize.lg,
    color: '#f59e0b',
  },
  ratingText: {
    fontSize: fontSize.lg,
    fontWeight: '600',
    color: '#f59e0b',
  },
  genreRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  genreChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  genreText: {
    fontSize: fontSize.xs,
    fontWeight: '500',
    color: colors.foreground,
  },
  overviewSection: {
    gap: spacing.sm,
  },
  sectionTitle: {
    fontSize: fontSize.lg,
    fontWeight: '600',
    color: colors.foreground,
  },
  overview: {
    fontSize: fontSize.base,
    color: colors.mutedForeground,
    lineHeight: 24,
  },
});