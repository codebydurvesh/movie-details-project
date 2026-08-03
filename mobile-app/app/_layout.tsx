import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from '@/lib/auth';
import { colors } from '@/lib/theme';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: colors.background },
            headerTintColor: colors.foreground,
            headerTitleStyle: { fontWeight: '600' },
            contentStyle: { backgroundColor: colors.background },
          }}
        >
          <Stack.Screen name="(auth)" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="movie/[id]"
            options={{
              headerShown: true,
              title: 'Details',
              headerStyle: { backgroundColor: colors.background },
              headerTintColor: colors.foreground,
            }}
          />
          <Stack.Screen
            name="genre/[id]"
            options={{
              headerShown: true,
              title: 'Genre',
              headerStyle: { backgroundColor: colors.background },
              headerTintColor: colors.foreground,
            }}
          />
        </Stack>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
