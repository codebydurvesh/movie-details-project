import { View, Text, ScrollView, Pressable, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/lib/auth';
import { colors, spacing, fontSize, radius } from '@/lib/theme';

export default function ProfileScreen() {
  const { user, signOut } = useAuth();
  const router = useRouter();

  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: () => signOut(),
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {(user?.displayName || user?.username || '?').charAt(0).toUpperCase()}
            </Text>
          </View>
          <Text style={styles.displayName}>
            {user?.displayName || user?.username}
          </Text>
          <Text style={styles.email}>{user?.email}</Text>
        </View>

        <Card>
          <CardContent style={styles.menuContent}>
            <Pressable
              style={({ pressed }) => [styles.menuItem, pressed && styles.menuItemPressed]}
              accessibilityRole="button"
              onPress={() => router.push('/update-profile')}
            >
              <Text style={styles.menuText}>Edit Profile</Text>
              <Text style={styles.menuArrow}>{'\u203A'}</Text>
            </Pressable>

            <View style={styles.divider} />

            <Pressable
              style={({ pressed }) => [styles.menuItem, pressed && styles.menuItemPressed]}
              accessibilityRole="button"
              onPress={() => router.push('/update-password')}
            >
              <Text style={styles.menuText}>Change Password</Text>
              <Text style={styles.menuArrow}>{'\u203A'}</Text>
            </Pressable>

            <View style={styles.divider} />

            <Pressable
              style={({ pressed }) => [styles.menuItem, pressed && styles.menuItemPressed]}
              accessibilityRole="button"
              onPress={() => router.push('/(tabs)/favorites')}
            >
              <Text style={styles.menuText}>My Favorites</Text>
              <Text style={styles.menuArrow}>{'\u203A'}</Text>
            </Pressable>
          </CardContent>
        </Card>

        <Button
          label="Sign Out"
          variant="outline"
          onPress={handleSignOut}
          style={styles.signOutBtn}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    padding: spacing.xl,
    gap: spacing.xl,
  },
  avatarContainer: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.lg,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.foreground,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: fontSize['3xl'],
    fontWeight: '700',
    color: colors.background,
  },
  displayName: {
    fontSize: fontSize.xl,
    fontWeight: '600',
    color: colors.foreground,
  },
  email: {
    fontSize: fontSize.base,
    color: colors.mutedForeground,
  },
  menuContent: {
    gap: 0,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.lg,
  },
  menuItemPressed: {
    opacity: 0.6,
  },
  menuText: {
    fontSize: fontSize.base,
    fontWeight: '500',
    color: colors.foreground,
  },
  menuArrow: {
    fontSize: fontSize['2xl'],
    color: colors.mutedForeground,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  signOutBtn: {
    marginTop: spacing.md,
  },
});