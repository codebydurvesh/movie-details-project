import { useEffect, useState, useCallback } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  Image,
  Pressable,
  TextInput,
  Alert,
  ActivityIndicator,
  Linking,
} from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import { useAuth } from '@/lib/auth';
import { apiFetch } from '@/lib/api';
import { CastCard } from '@/components/cast-card';
import { MovieCard } from '@/components/movie-card';
import { EmptyState } from '@/components/empty-state';
import { Button } from '@/components/ui/button';
import { colors, spacing, fontSize, radius } from '@/lib/theme';
import { posterUrl, backdropUrl } from '@/lib/tmdb-image';

interface DetailData {
  id: number;
  title: string;
  name?: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  tagline: string;
  vote_average: number;
  runtime?: number;
  release_date?: string;
  first_air_date?: string;
  credits: { cast: CastMember[] };
  videos: { results: VideoItem[] };
  recommend: { results: RecommendItem[] };
  isFavorite: boolean;
  reviews: ReviewItem[];
}

interface CastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
}

interface VideoItem {
  key: string;
  name: string;
  site: string;
  type: string;
}

interface RecommendItem {
  id: number;
  title: string;
  poster_path: string | null;
  vote_average: number;
  release_date?: string;
}

interface ReviewItem {
  _id: string;
  user: { _id: string; displayName: string };
  content: string;
  createdAt: string;
  mediaType: string;
  mediaID: string;
  mediaTitle: string;
  mediaPoster: string;
}

export default function MovieDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { isAuthenticated } = useAuth();

  const [data, setData] = useState<DetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isFavorite, setIsFavorite] = useState(false);
  const [favoriteLoading, setFavoriteLoading] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewContent, setReviewContent] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  const fetchDetail = useCallback(async () => {
    if (!id || !isAuthenticated) return;

    try {
      const result = await apiFetch<DetailData>(`/api/v1/movie/detail/${id}`);
      setData(result);
      setIsFavorite(result.isFavorite || false);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load details');
    } finally {
      setLoading(false);
    }
  }, [id, isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      setLoading(true);
      fetchDetail();
    }
  }, [isAuthenticated, fetchDetail]);

  const toggleFavorite = async () => {
    if (!data || favoriteLoading) return;

    setFavoriteLoading(true);
    try {
      if (isFavorite) {
        await apiFetch(`/api/v1/user/favorites/${data.id}`, { method: 'DELETE' });
        setIsFavorite(false);
      } else {
        await apiFetch('/api/v1/user/favorites', {
          method: 'POST',
          body: JSON.stringify({ mediaId: String(data.id) }),
        });
        setIsFavorite(true);
      }
    } catch {
      // revert
    } finally {
      setFavoriteLoading(false);
    }
  };

  const submitReview = async () => {
    if (!reviewContent.trim() || !data) return;

    setReviewSubmitting(true);
    try {
      const payload = {
        mediaId: String(data.id),
        content: reviewContent.trim(),
        mediatype: 'movie',
        mediaTitle: data.title || data.name || '',
        mediaPoster: data.poster_path || '',
      };
      await apiFetch('/api/v1/reviews', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setReviewContent('');
      setShowReviewForm(false);
      fetchDetail();
    } catch (e) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Failed to submit review');
    } finally {
      setReviewSubmitting(false);
    }
  };

  const openTrailer = (key: string) => {
    Linking.openURL(`https://www.youtube.com/watch?v=${key}`);
  };

  if (!isAuthenticated) {
    return <View style={styles.screen} />;
  }

  if (loading) {
    return (
      <View style={styles.screen}>
        <ActivityIndicator size="large" color={colors.accent} style={styles.loader} />
      </View>
    );
  }

  if (error || !data) {
    return (
      <View style={styles.screen}>
        <EmptyState title="Could not load details" description={error} />
      </View>
    );
  }

  const title = data.title || data.name || '';
  const dateStr = data.release_date || data.first_air_date || '';
  const year = dateStr.slice(0, 4);
  const runtime = data.runtime ? `${Math.floor(data.runtime / 60)}h ${data.runtime % 60}m` : '';
  const backdrop = backdropUrl(data.backdrop_path, 'w780');

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
      <Stack.Screen options={{ title: title }} />

      {/* Backdrop */}
      <View style={styles.backdropWrap}>
        {backdrop ? (
          <Image source={{ uri: backdrop }} style={styles.backdrop} resizeMode="cover" />
        ) : (
          <View style={[styles.backdrop, styles.backdropPlaceholder]} />
        )}
        <View style={styles.backdropOverlay} />
      </View>

      {/* Info card */}
      <View style={styles.infoCard}>
        <Text style={styles.title}>{title}</Text>
        {data.tagline ? <Text style={styles.tagline}>{data.tagline}</Text> : null}

        <View style={styles.metaRow}>
          {year ? <Text style={styles.meta}>{year}</Text> : null}
          {runtime ? <Text style={styles.meta}>{runtime}</Text> : null}
          <Text style={styles.ratingBadge}>{'\u2605'} {data.vote_average.toFixed(1)}</Text>
        </View>

        <Pressable
          onPress={toggleFavorite}
          disabled={favoriteLoading}
          style={styles.favoriteBtn}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        >
          <Text style={[styles.favoriteIcon, isFavorite && styles.favoriteActive]}>
            {isFavorite ? '\u2665' : '\u2661'}
          </Text>
          <Text style={[styles.favoriteLabel, isFavorite && styles.favoriteLabelActive]}>
            {isFavorite ? 'Favorited' : 'Add to Favorites'}
          </Text>
        </Pressable>
      </View>

      {/* Overview */}
      {data.overview ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Overview</Text>
          <Text style={styles.overview}>{data.overview}</Text>
        </View>
      ) : null}

      {/* Cast */}
      {data.credits?.cast?.length > 0 ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Cast</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.castRow}>
            {data.credits.cast.slice(0, 15).map((person) => (
              <CastCard
                key={person.id}
                name={person.name}
                character={person.character}
                profilePath={person.profile_path}
              />
            ))}
          </ScrollView>
        </View>
      ) : null}

      {/* Trailers */}
      {data.videos?.results?.length > 0 ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Trailers & Clips</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.trailerRow}>
            {data.videos.results
              .filter((v) => v.site === 'YouTube')
              .slice(0, 8)
              .map((video) => (
                <Pressable
                  key={video.key}
                  style={styles.trailerCard}
                  onPress={() => openTrailer(video.key)}
                >
                  <Image
                    source={{ uri: `https://img.youtube.com/vi/${video.key}/mqdefault.jpg` }}
                    style={styles.trailerThumb}
                    resizeMode="cover"
                  />
                  <View style={styles.playOverlay}>
                    <Text style={styles.playIcon}>{'\u25B6'}</Text>
                  </View>
                  <Text style={styles.trailerName} numberOfLines={2}>{video.name}</Text>
                </Pressable>
              ))}
          </ScrollView>
        </View>
      ) : null}

      {/* Recommendations */}
      {data.recommend?.results?.length > 0 ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>You Might Also Like</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.recommendRow}>
            {data.recommend.results.slice(0, 10).map((rec) => (
              <MovieCard
                key={rec.id}
                id={rec.id}
                title={rec.title}
                posterPath={rec.poster_path}
                rating={rec.vote_average}
                year={rec.release_date?.slice(0, 4)}
              />
            ))}
          </ScrollView>
        </View>
      ) : null}

      {/* Reviews */}
      <View style={styles.section}>
        <View style={styles.reviewHeader}>
          <Text style={styles.sectionTitle}>Reviews</Text>
          <Button
            label="Write Review"
            size="sm"
            variant="outline"
            onPress={() => setShowReviewForm(!showReviewForm)}
          />
        </View>

        {showReviewForm ? (
          <View style={styles.reviewForm}>
            <TextInput
              style={styles.reviewInput}
              value={reviewContent}
              onChangeText={setReviewContent}
              placeholder="Share your thoughts about this movie..."
              placeholderTextColor={colors.mutedForeground}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
            <View style={styles.reviewButtons}>
              <Button label="Cancel" variant="ghost" size="sm" onPress={() => setShowReviewForm(false)} />
              <Button
                label={reviewSubmitting ? 'Posting\u2026' : 'Post Review'}
                size="sm"
                onPress={submitReview}
                disabled={reviewSubmitting || !reviewContent.trim()}
              />
            </View>
          </View>
        ) : null}

        {data.reviews?.length > 0 ? (
          data.reviews.map((review) => (
            <View key={review._id} style={styles.reviewCard}>
              <View style={styles.reviewMeta}>
                <Text style={styles.reviewAuthor}>{review.user?.displayName || 'User'}</Text>
                <Text style={styles.reviewDate}>
                  {new Date(review.createdAt).toLocaleDateString()}
                </Text>
              </View>
              <Text style={styles.reviewContent}>{review.content}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.noReviews}>No reviews yet. Be the first!</Text>
        )}
      </View>

      <View style={styles.bottomPad} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    paddingBottom: spacing['3xl'],
  },
  loader: {
    marginTop: 100,
  },
  backdropWrap: {
    height: 260,
    position: 'relative',
  },
  backdrop: {
    width: '100%',
    height: '100%',
  },
  backdropPlaceholder: {
    backgroundColor: colors.secondary,
  },
  backdropOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  infoCard: {
    padding: spacing.xl,
    paddingBottom: spacing.lg,
  },
  title: {
    fontSize: fontSize['2xl'],
    fontWeight: '800',
    color: colors.foreground,
    letterSpacing: -0.3,
    marginBottom: spacing.xs,
  },
  tagline: {
    fontSize: fontSize.sm,
    color: colors.mutedForeground,
    fontStyle: 'italic',
    marginBottom: spacing.sm,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  meta: {
    fontSize: fontSize.sm,
    color: colors.mutedForeground,
  },
  ratingBadge: {
    fontSize: fontSize.sm,
    color: colors.accent,
    fontWeight: '700',
  },
  favoriteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  favoriteIcon: {
    fontSize: 22,
    color: colors.mutedForeground,
  },
  favoriteActive: {
    color: colors.accent,
  },
  favoriteLabel: {
    fontSize: fontSize.sm,
    color: colors.mutedForeground,
  },
  favoriteLabelActive: {
    color: colors.accent,
    fontWeight: '600',
  },
  section: {
    paddingHorizontal: spacing.xl,
    marginBottom: spacing['2xl'],
  },
  sectionTitle: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.foreground,
    marginBottom: spacing.md,
  },
  overview: {
    fontSize: fontSize.base,
    color: colors.foreground,
    lineHeight: 24,
  },
  castRow: {
    gap: spacing.md,
  },
  trailerRow: {
    gap: spacing.md,
  },
  trailerCard: {
    width: 200,
    gap: spacing.sm,
  },
  trailerThumb: {
    width: 200,
    height: 112,
    borderRadius: radius.md,
    backgroundColor: colors.secondary,
  },
  playOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playIcon: {
    fontSize: 32,
    color: '#ffffff',
    textShadowColor: 'rgba(0,0,0,0.6)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  trailerName: {
    fontSize: fontSize.xs,
    color: colors.mutedForeground,
  },
  recommendRow: {
    gap: spacing.lg,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  reviewForm: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    gap: spacing.md,
  },
  reviewInput: {
    minHeight: 100,
    fontSize: fontSize.base,
    color: colors.foreground,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    backgroundColor: colors.background,
  },
  reviewButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
  },
  reviewCard: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  reviewMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  reviewAuthor: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.accent,
  },
  reviewDate: {
    fontSize: fontSize.xs,
    color: colors.mutedForeground,
  },
  reviewContent: {
    fontSize: fontSize.sm,
    color: colors.foreground,
    lineHeight: 20,
  },
  noReviews: {
    fontSize: fontSize.sm,
    color: colors.mutedForeground,
    textAlign: 'center',
    paddingVertical: spacing.xl,
  },
  bottomPad: {
    height: spacing['2xl'],
  },
});
