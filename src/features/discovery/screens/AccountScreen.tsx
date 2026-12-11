import { Feather } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { Button, Card, Screen } from '../../../components';
import { InlineMessage } from '../../auth/screens/AuthLayout';
import { logoutUser } from '../../auth/store/authSlice';
import { useAppDispatch, useAppSelector } from '../../auth/store/hooks';
import { radius, spacing, theme, typography } from '../../../theme';

export function AccountScreen() {
  const dispatch = useAppDispatch();
  const { user, status, error } = useAppSelector((state) => state.auth);

  if (!user) {
    return null;
  }

  return (
    <Screen
      contentContainerStyle={styles.content}
      keyboardAvoiding={false}
      scrollable
    >
      <View style={styles.header}>
        <Text style={styles.eyebrow}>YOUR SPORTSPHERE</Text>
        <Text style={styles.title}>Account</Text>
        <Text style={styles.description}>
          Your profile and secure sign-in details.
        </Text>
      </View>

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

      <Button
        iconName="log-out"
        label="Sign out"
        loading={status === 'signingOut'}
        onPress={() => {
          void dispatch(logoutUser());
        }}
        style={styles.logoutButton}
        variant="outline"
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    alignItems: 'stretch',
    gap: spacing.xl,
    paddingTop: spacing.xxl,
  },
  header: {
    gap: spacing.sm,
  },
  eyebrow: {
    color: theme.colors.secondary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.1,
  },
  title: {
    color: theme.colors.textPrimary,
    ...typography.largeHeading,
  },
  description: {
    color: theme.colors.textSecondary,
    ...typography.body,
  },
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
  logoutButton: {
    alignSelf: 'stretch',
  },
});
