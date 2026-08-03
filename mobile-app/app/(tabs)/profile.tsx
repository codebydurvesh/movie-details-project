import { useEffect, useState, useCallback } from 'react';
import { ScrollView, StyleSheet, Text, View, TextInput, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/lib/auth';
import { apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Avatar } from '@/components/avatar';
import { colors, spacing, fontSize, radius } from '@/lib/theme';

export default function Profile() {
  const { user, isAuthenticated, refreshUser, signOut } = useAuth();

  const [editingProfile, setEditingProfile] = useState(false);
  const [editingPassword, setEditingPassword] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [updatingPassword, setUpdatingPassword] = useState(false);

  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName);
      setBio(user.bio || '');
    }
  }, [user]);

  const handleUpdateProfile = async () => {
    if (!displayName.trim()) {
      setError('Display name is required');
      return;
    }

    setSaving(true);
    setError('');

    try {
      await apiFetch('/api/v1/user/update-profile', {
        method: 'PUT',
        body: JSON.stringify({ displayName: displayName.trim(), bio: bio.trim() }),
      });
      await refreshUser();
      setEditingProfile(false);
      Alert.alert('Updated', 'Profile updated successfully');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdatePassword = async () => {
    if (!currentPassword) {
      setError('Current password is required');
      return;
    }
    if (!newPassword || newPassword.length < 8) {
      setError('New password must be at least 8 characters');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setError('New passwords do not match');
      return;
    }

    setUpdatingPassword(true);
    setError('');

    try {
      await apiFetch('/api/v1/user/update-password', {
        method: 'PUT',
        body: JSON.stringify({
          password: currentPassword,
          newPassword,
          confirmNewPassword,
        }),
      });
      setEditingPassword(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      Alert.alert('Updated', 'Password changed successfully');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Password update failed');
    } finally {
      setUpdatingPassword(false);
    }
  };

  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await signOut();
        },
      },
    ]);
  };

  if (!isAuthenticated || !user) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.centered}>
          <Text style={styles.loginText}>Sign in to view your profile</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <Avatar name={user.displayName} size={80} />
          <Text style={styles.displayName}>{user.displayName}</Text>
          <Text style={styles.userName}>@{user.userName}</Text>
          {user.bio ? <Text style={styles.bio}>{user.bio}</Text> : null}
        </View>

        {error ? <Text style={styles.errorBlock}>{error}</Text> : null}

        {editingProfile ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Edit Profile</Text>

            <View style={styles.field}>
              <Text style={styles.label}>Display Name</Text>
              <TextInput
                style={styles.input}
                value={displayName}
                onChangeText={setDisplayName}
                placeholderTextColor={colors.mutedForeground}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Bio</Text>
              <TextInput
                style={[styles.input, styles.bioInput]}
                value={bio}
                onChangeText={setBio}
                multiline
                numberOfLines={3}
                placeholderTextColor={colors.mutedForeground}
              />
            </View>

            <View style={styles.buttonRow}>
              <Button label="Cancel" variant="ghost" onPress={() => setEditingProfile(false)} />
              <Button
                label={saving ? 'Saving\u2026' : 'Save'}
                onPress={handleUpdateProfile}
                disabled={saving}
              />
            </View>
          </View>
        ) : (
          <Button
            label="Edit Profile"
            variant="outline"
            onPress={() => setEditingProfile(true)}
            style={styles.actionBtn}
          />
        )}

        {editingPassword ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Change Password</Text>

            <View style={styles.field}>
              <Text style={styles.label}>Current Password</Text>
              <TextInput
                style={styles.input}
                value={currentPassword}
                onChangeText={setCurrentPassword}
                secureTextEntry
                placeholderTextColor={colors.mutedForeground}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>New Password</Text>
              <TextInput
                style={styles.input}
                value={newPassword}
                onChangeText={setNewPassword}
                secureTextEntry
                placeholderTextColor={colors.mutedForeground}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Confirm New Password</Text>
              <TextInput
                style={styles.input}
                value={confirmNewPassword}
                onChangeText={setConfirmNewPassword}
                secureTextEntry
                placeholderTextColor={colors.mutedForeground}
              />
            </View>

            <View style={styles.buttonRow}>
              <Button label="Cancel" variant="ghost" onPress={() => setEditingPassword(false)} />
              <Button
                label={updatingPassword ? 'Updating\u2026' : 'Change Password'}
                onPress={handleUpdatePassword}
                disabled={updatingPassword}
              />
            </View>
          </View>
        ) : (
          <Button
            label="Change Password"
            variant="outline"
            onPress={() => setEditingPassword(true)}
            style={styles.actionBtn}
          />
        )}

        <View style={styles.signOutSection}>
          <Button
            label="Sign Out"
            variant="outline"
            onPress={handleSignOut}
            style={styles.signOutBtn}
          />
        </View>

        <Text style={styles.version}>Cineverse v1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    padding: spacing.xl,
    paddingBottom: spacing['3xl'],
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loginText: {
    fontSize: fontSize.base,
    color: colors.mutedForeground,
  },
  header: {
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing['2xl'],
  },
  displayName: {
    fontSize: fontSize['2xl'],
    fontWeight: '700',
    color: colors.foreground,
  },
  userName: {
    fontSize: fontSize.sm,
    color: colors.mutedForeground,
  },
  bio: {
    fontSize: fontSize.base,
    color: colors.foreground,
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: 300,
    marginTop: spacing.sm,
  },
  section: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.xl,
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: fontSize.lg,
    fontWeight: '600',
    color: colors.foreground,
    marginBottom: spacing.xs,
  },
  field: {
    gap: spacing.xs,
  },
  label: {
    fontSize: fontSize.sm,
    fontWeight: '500',
    color: colors.foreground,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    fontSize: fontSize.base,
    color: colors.foreground,
    backgroundColor: colors.background,
  },
  bioInput: {
    height: 80,
    paddingTop: spacing.md,
    textAlignVertical: 'top',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'center',
  },
  actionBtn: {
    marginBottom: spacing.lg,
  },
  signOutSection: {
    marginTop: spacing['2xl'],
  },
  signOutBtn: {
    borderColor: colors.destructive,
  },
  errorBlock: {
    fontSize: fontSize.sm,
    color: colors.destructive,
    backgroundColor: '#3b1212',
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.lg,
    overflow: 'hidden',
  },
  version: {
    fontSize: fontSize.xs,
    color: colors.mutedForeground,
    textAlign: 'center',
    marginTop: spacing['2xl'],
  },
});
