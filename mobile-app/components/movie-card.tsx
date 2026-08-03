import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Link } from 'expo-router';
import { colors, spacing, fontSize, radius } from '@/lib/theme';
import { posterUrl } from '@/lib/tmdb-image';
import { useAuth } from '@/lib/auth';

interface MovieCardProps {
  id: number;
  title: string;
  posterPath: string | null;
  rating?: number;
  year?: string;
  isFavorite?: boolean;
  onToggleFavorite?: (id: number) => void;
}

export function MovieCard({ id, title, posterPath, rating, year, isFavorite, onToggleFavorite }: MovieCardProps) {
  const { isAuthenticated } = useAuth();
  const imgSrc = posterUrl(posterPath, 'w342');

  const content = (
    <View style={styles.card}>
      <View style={styles.posterWrap}>
        {imgSrc ? (
          <Image source={{ uri: imgSrc }} style={styles.poster} resizeMode="cover" />
        ) : (
          <View style={styles.placeholder}>
            <Text style={styles.placeholderText}>{'🎬'}</Text>
          </View>
        )}
        {isAuthenticated && isFavorite && (
          <View style={styles.favoriteBadge}>
            <Text style={styles.favoriteBadgeText}>{'\u2665'}</Text>
          </View>
        )}
      </View>
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={1}>{title}</Text>
        <View style={styles.meta}>
          {year ? <Text style={styles.year}>{year}</Text> : null}
          {rating ? (
            <Text style={styles.rating}>{'\u2605'} {rating.toFixed(1)}</Text>
          ) : null}
        </View>
      </View>
    </View>
  );

  return (
    <Link href={`/movie/${id}`} asChild>
      <Pressable style={styles.pressable}>
        {content}
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 140,
    gap: spacing.sm,
  },
  pressable: {
    // Pressable wrapper for the link
  },
  posterWrap: {
    width: 140,
    height: 210,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: colors.secondary,
  },
  poster: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.secondary,
  },
  placeholderText: {
    fontSize: 32,
  },
  favoriteBadge: {
    position: 'absolute',
    top: spacing.xs,
    right: spacing.xs,
    backgroundColor: colors.accent,
    borderRadius: radius.full,
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  favoriteBadgeText: {
    fontSize: 14,
    color: colors.accentForeground,
  },
  info: {
    gap: 2,
  },
  title: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.foreground,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  year: {
    fontSize: fontSize.xs,
    color: colors.mutedForeground,
  },
  rating: {
    fontSize: fontSize.xs,
    color: colors.accent,
    fontWeight: '600',
  },
});

export function MovieCardGrid({ id, title, posterPath, rating, year, isFavorite, onToggleFavorite }: MovieCardProps) {
  const { isAuthenticated } = useAuth();
  const imgSrc = posterUrl(posterPath, 'w342');

  return (
    <Link href={`/movie/${id}`} asChild>
      <Pressable style={gridStyles.pressable}>
        <View style={gridStyles.card}>
          <View style={gridStyles.posterWrap}>
            {imgSrc ? (
              <Image source={{ uri: imgSrc }} style={gridStyles.poster} resizeMode="cover" />
            ) : (
              <View style={gridStyles.placeholder}>
                <Text style={gridStyles.placeholderText}>{'🎬'}</Text>
              </View>
            )}
            {isAuthenticated && isFavorite && (
              <View style={gridStyles.favoriteBadge}>
                <Text style={gridStyles.favoriteBadgeText}>{'\u2665'}</Text>
              </View>
            )}
          </View>
          <Text style={gridStyles.title} numberOfLines={1}>{title}</Text>
          {rating ? (
            <Text style={gridStyles.rating}>{'\u2605'} {rating.toFixed(1)}</Text>
          ) : null}
        </View>
      </Pressable>
    </Link>
  );
}

const gridStyles = StyleSheet.create({
  pressable: {
    flex: 1,
  },
  card: {
    flex: 1,
    gap: spacing.sm,
  },
  posterWrap: {
    width: '100%',
    aspectRatio: 2 / 3,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: colors.secondary,
  },
  poster: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.secondary,
  },
  placeholderText: {
    fontSize: 32,
  },
  favoriteBadge: {
    position: 'absolute',
    top: spacing.xs,
    right: spacing.xs,
    backgroundColor: colors.accent,
    borderRadius: radius.full,
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  favoriteBadgeText: {
    fontSize: 14,
    color: colors.accentForeground,
  },
  title: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.foreground,
  },
  rating: {
    fontSize: fontSize.xs,
    color: colors.accent,
    fontWeight: '600',
  },
});
