import { Image, StyleSheet, Text, View } from 'react-native';
import { colors, spacing, fontSize, radius } from '@/lib/theme';
import { profileUrl } from '@/lib/tmdb-image';

interface CastCardProps {
  name: string;
  character: string;
  profilePath: string | null;
}

export function CastCard({ name, character, profilePath }: CastCardProps) {
  const imgSrc = profileUrl(profilePath, 'w185');

  return (
    <View style={styles.card}>
      <View style={styles.avatar}>
        {imgSrc ? (
          <Image source={{ uri: imgSrc }} style={styles.image} resizeMode="cover" />
        ) : (
          <Text style={styles.initials}>{name.charAt(0).toUpperCase()}</Text>
        )}
      </View>
      <Text style={styles.name} numberOfLines={1}>{name}</Text>
      <Text style={styles.character} numberOfLines={1}>{character}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 90,
    alignItems: 'center',
    gap: 4,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    overflow: 'hidden',
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  initials: {
    fontSize: fontSize.xl,
    fontWeight: '700',
    color: colors.accent,
  },
  name: {
    fontSize: fontSize.xs,
    fontWeight: '600',
    color: colors.foreground,
    textAlign: 'center',
  },
  character: {
    fontSize: 11,
    color: colors.mutedForeground,
    textAlign: 'center',
  },
});
