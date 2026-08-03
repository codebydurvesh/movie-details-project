import { StyleSheet, Text, View } from 'react-native';
import { colors, fontSize } from '@/lib/theme';

interface AvatarProps {
  name: string;
  size?: number;
}

export function Avatar({ name, size = 64 }: AvatarProps) {
  const initial = name.trim().charAt(0).toUpperCase();
  const fontSizeVal = Math.round(size * 0.4);

  return (
    <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }]}>
      <Text style={[styles.initial, { fontSize: fontSizeVal }]}>{initial}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initial: {
    fontWeight: '700',
    color: colors.accentForeground,
  },
});
