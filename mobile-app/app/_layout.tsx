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
            name="detail/[mediaId]"
            options={{ headerShown: true, title: 'Details' }}
          />
          <Stack.Screen
            name="update-password"
            options={{ headerShown: true, title: 'Change Password' }}
          />
          <Stack.Screen
            name="update-profile"
            options={{ headerShown: true, title: 'Edit Profile' }}
          />
        </Stack>
      </AuthProvider>
    </SafeAreaProvider>
  );
}