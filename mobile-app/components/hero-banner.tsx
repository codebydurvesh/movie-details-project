import { Image, StyleSheet, Text, View } from 'react-native';
import { Link } from 'expo-router';
import { Button } from '@/components/ui/button';
import { colors, spacing, fontSize, radius } from '@/lib/theme';
import { backdropUrl } from '@/lib/tmdb-image';

interface HeroBannerProps {
  id: number;
  title: string;
  backdropPath: string | null;
  overview: string;
  rating: number;
}

export function HeroBanner({ id, title, backdropPath, overview, rating }: HeroBannerProps) {
  const imgSrc = backdropUrl(backdropPath, 'w780');

  return (
    <View style={styles.hero}>
      {imgSrc ? (
        <Image source={{ uri: imgSrc }} style={styles.backdrop} resizeMode="cover" />
      ) : (
        <View style={[styles.backdrop, styles.placeholder]} />
      )}
      <View style={styles.gradient} />
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>{title}</Text>
        <Text style={styles.rating}>{'\u2605'} {rating.toFixed(1)}</Text>
        <Text style={styles.overview} numberOfLines={3}>{overview}</Text>
        <Link href={`/movie/${id}`} asChild>
          <View style={styles.buttonWrap}>
            <Button label="View Details" />
          </View>
        </Link>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    height: 440,
    position: 'relative',
    marginBottom: spacing['2xl'],
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  placeholder: {
    backgroundColor: colors.secondary,
  },
  gradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'transparent',
    // We use a bottom overlay view instead of a linear gradient since we can't use expo-linear-gradient
  },
  content: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: spacing.xl,
    paddingBottom: spacing['2xl'],
    // Simulate gradient overlay with a dark View behind content
    backgroundColor: 'rgba(0,0,0,0)',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  title: {
    fontSize: fontSize['3xl'],
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: -0.5,
    marginBottom: spacing.xs,
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
  rating: {
    fontSize: fontSize.base,
    color: colors.accent,
    fontWeight: '700',
    marginBottom: spacing.sm,
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  overview: {
    fontSize: fontSize.sm,
    color: '#d4d0c8',
    lineHeight: 20,
    marginBottom: spacing.md,
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  buttonWrap: {
    alignSelf: 'flex-start',
  },
});
