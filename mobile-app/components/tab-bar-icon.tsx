import { View, Text } from 'react-native';
import { colors } from '@/lib/theme';

type IconName = 'home' | 'search' | 'film' | 'heart' | 'user';

const symbols: Record<IconName, string> = {
  home: '\u2302',
  search: '\u2315',
  film: '\u25A0',
  heart: '\u2661',
  user: '\u2B24',
};

const filledSymbols: Record<IconName, string> = {
  home: '\u2302',
  search: '\u2315',
  film: '\u25A0',
  heart: '\u2665',
  user: '\u25CF',
};

interface TabBarIconProps {
  color: string;
  size: number;
  focused: boolean;
  name: IconName;
}

export function TabBarIcon({ color, size, name, focused }: TabBarIconProps) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontSize: size - 4, color, lineHeight: size }}>
        {focused ? filledSymbols[name] : symbols[name]}
      </Text>
    </View>
  );
}