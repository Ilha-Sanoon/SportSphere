import { Feather } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button, Card } from '../../../components';
import { radius, spacing, theme, typography } from '../../../theme';
import { logoutUser } from '../store/authSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { AuthLayout, InlineMessage } from './AuthLayout';

export function HomeScreen() {
  const dispatch = useAppDispatch();
  const { user, status, error } = useAppSelector((state) => state.auth);
  const [logoutRequested, setLogoutRequested] = useState(false);

  async function handleLogout() {
    setLogoutRequested(true);
    await dispatch(logoutUser());
    setLogoutRequested(false);
  }

  if (!user) {
    return null;
  }

  return (
    <AuthLayout
      description="Your account is ready. Sports discovery arrives in the next phase."
      eyebrow="You're signed in"
      title={`Welcome, ${user.firstName}`}
    >
      {error ? <InlineMessage message={error} tone="error" /> : null}
      <Card style={styles.profileCard}>
        <View style={styles.profileIcon}>
          <Feather
            accessible={false}
            color={theme.colors.primary}
            name="user"
            size={24}
          />
        </View>
        <View style={styles.profileDetails}>
          <Text style={styles.name}>
            {user.firstName} {user.lastName}
          </Text>
          <Text style={styles.username}>@{user.username}</Text>
          <Text style={styles.email}>{user.email}</Text>
        </View>
        <View style={styles.sessionBadge}>
          <View style={styles.sessionDot} />
          <Text style={styles.sessionText}>ACTIVE</Text>
        </View>
      </Card>
      <View style={styles.nextStep}>
        <Feather
          accessible={false}
          color={theme.colors.secondary}
          name="compass"
          size={19}
        />
        <Text style={styles.nextStepText}>
          You&apos;re all set. Discover, follow and share are coming soon.
        </Text>
      </View>
      <Button
        iconName="log-out"
        label="Sign out"
        loading={logoutRequested || status === 'signingOut'}
        onPress={handleLogout}
        style={styles.logoutButton}
        variant="outline"
      />
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  profileCard: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    padding: spacing.lg,
  },
  profileIcon: {
    alignItems: 'center',
    backgroundColor: theme.colors.accent,
    borderRadius: radius.medium,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  profileDetails: {
    flex: 1,
    gap: spacing.xs,
    minWidth: 160,
  },
  name: {
    color: theme.colors.textPrimary,
    ...typography.sectionHeading,
  },
  username: {
    color: theme.colors.secondary,
    ...typography.caption,
    fontWeight: '600',
  },
  email: {
    color: theme.colors.textSecondary,
    ...typography.caption,
  },
  sessionBadge: {
    alignItems: 'center',
    backgroundColor: theme.colors.background,
    borderRadius: radius.pill,
    flexDirection: 'row',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  sessionDot: {
    backgroundColor: theme.colors.success,
    borderRadius: radius.pill,
    height: 7,
    width: 7,
  },
  sessionText: {
    color: theme.colors.success,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  nextStep: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  nextStepText: {
    color: theme.colors.textSecondary,
    flex: 1,
    ...typography.caption,
  },
  logoutButton: {
    alignSelf: 'stretch',
  },
});
