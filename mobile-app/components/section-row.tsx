import { FlatList, StyleSheet, Text, View } from 'react-native';
import { MovieCard } from '@/components/movie-card';
import { colors, spacing, fontSize } from '@/lib/theme';

interface Movie {
  id: number;
  title: string;
  poster_path: string | null;
  vote_average: number;
  release_date?: string;
  first_air_date?: string;
}

interface SectionRowProps {
  title: string;
  data: Movie[];
  loading?: boolean;
}

export function SectionRow({ title, data, loading }: SectionRowProps) {
  if (loading) {
    return (
      <View style={styles.section}>
        <Text style={styles.heading}>{title}</Text>
        <View style={styles.row}>
          {[1, 2, 3, 4].map((i) => (
            <View key={i} style={styles.skelCard}>
              <View style={styles.skelPoster} />
              <View style={styles.skelLine} />
            </View>
          ))}
        </View>
      </View>
    );
  }

  if (!data.length) {
    return (
      <View style={styles.section}>
        <Text style={styles.heading}>{title}</Text>
        <Text style={styles.empty}>Nothing here yet</Text>
      </View>
    );
  }

  return (
    <View style={styles.section}>
      <Text style={styles.heading}>{title}</Text>
      <FlatList
        horizontal
        data={data}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <MovieCard
            id={item.id}
            title={item.title}
            posterPath={item.poster_path}
            rating={item.vote_average}
            year={extractYear(item.release_date || item.first_air_date)}
          />
        )}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
        snapToInterval={140 + spacing.lg}
        decelerationRate="fast"
      />
    </View>
  );
}

function extractYear(dateStr?: string): string | undefined {
  if (!dateStr) return undefined;
  const match = dateStr.match(/^(\d{4})/);
  return match ? match[1] : undefined;
}

const styles = StyleSheet.create({
  section: {
    marginBottom: spacing['2xl'],
  },
  heading: {
    fontSize: fontSize.xl,
    fontWeight: '700',
    color: colors.foreground,
    marginBottom: spacing.md,
    paddingHorizontal: spacing.xl,
  },
  row: {
    paddingLeft: spacing.xl,
    gap: spacing.lg,
  },
  empty: {
    fontSize: fontSize.sm,
    color: colors.mutedForeground,
    paddingHorizontal: spacing.xl,
  },
  skelCard: {
    width: 140,
    gap: spacing.sm,
  },
  skelPoster: {
    width: 140,
    height: 210,
    borderRadius: 8,
    backgroundColor: colors.secondary,
  },
  skelLine: {
    width: 100,
    height: 14,
    borderRadius: 4,
    backgroundColor: colors.secondary,
  },
});
