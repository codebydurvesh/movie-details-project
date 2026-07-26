import { Pressable, View, Text, Image, StyleSheet } from 'react-native';
import { colors, radius, spacing, fontSize } from '@/lib/theme';

interface MediaItem {
  _id?: string;
  id?: number;
  title?: string;
  name?: string;
  poster_path?: string;
  mediaPoster?: string;
  mediaTitle?: string;
  mediaType?: string;
  vote_average?: number;
  mediaRate?: number;
  release_date?: string;
  first_air_date?: string;
}

interface MediaCardProps {
  item: MediaItem;
  onPress?: () => void;
}

const IMG_BASE = 'https://image.tmdb.org/t/p/w342';

export function MediaCard({ item, onPress }: MediaCardProps) {
  const title = item.mediaTitle || item.title || item.name || 'Untitled';
  const poster = item.mediaPoster || item.poster_path;
  const rating = item.mediaRate ?? item.vote_average;
  const date = item.release_date || item.first_air_date;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      {poster ? (
        <Image
          source={{ uri: IMG_BASE + poster }}
          style={styles.poster}
          resizeMode="cover"
        />
      ) : (
        <View style={styles.placeholder}>
          <Text style={styles.placeholderText}>{title.charAt(0)}</Text>
        </View>
      )}
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={2}>
          {title}
        </Text>
        {rating != null ? (
          <Text style={styles.rating}>
            {'\u2605'} {Number(rating).toFixed(1)}
          </Text>
        ) : null}
        {date ? (
          <Text style={styles.date}>
            {new Date(date).getFullYear()}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 160,
    borderRadius: radius.lg,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  pressed: {
    opacity: 0.85,
  },
  poster: {
    width: '100%',
    height: 220,
    backgroundColor: colors.muted,
  },
  placeholder: {
    width: '100%',
    height: 220,
    backgroundColor: colors.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    fontSize: fontSize['4xl'],
    fontWeight: '700',
    color: colors.mutedForeground,
  },
  info: {
    padding: spacing.md,
    gap: spacing.xs,
  },
  title: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.foreground,
  },
  rating: {
    fontSize: fontSize.xs,
    color: '#f59e0b',
    fontWeight: '500',
  },
  date: {
    fontSize: fontSize.xs,
    color: colors.mutedForeground,
  },
});