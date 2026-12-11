import { Feather } from '@expo/vector-icons';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { Button, Card, Screen } from '../../../components';
import { InlineMessage } from '../../auth/screens/AuthLayout';
import { logoutUser } from '../../auth/store/authSlice';
import { useAppDispatch, useAppSelector } from '../../auth/store/hooks';
import {
  hydrateThemeRequested,
  retryThemePersistence,
  selectThemeHydrationError,
  selectThemeHydrationStatus,
  selectThemeMode,
  selectThemePersistenceError,
  themeModeChanged,
} from '../../theme/store/themeSlice';
import { radius, spacing, typography } from '../../../theme';
import type { ThemeColors } from '../../../theme/colors';
import { useAppTheme } from '../../../theme/useAppTheme';
import { useThemeStyles } from '../../../theme/useThemeStyles';

export function AccountScreen() {
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);
  const dispatch = useAppDispatch();
  const { user, status, error } = useAppSelector((state) => state.auth);
  const themeMode = useAppSelector(selectThemeMode);
  const themeHydrationStatus = useAppSelector(selectThemeHydrationStatus);
  const themeHydrationError = useAppSelector(selectThemeHydrationError);
  const themePersistenceError = useAppSelector(selectThemePersistenceError);
  const themeStorageError = themeHydrationError || themePersistenceError;
  const isDarkMode = themeMode === 'dark';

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

      <Card style={styles.appearanceCard}>
        <View style={styles.appearanceHeading}>
          <View style={styles.appearanceIcon}>
            <Feather
              accessible={false}
              color={theme.colors.primary}
              name={isDarkMode ? 'moon' : 'sun'}
              size={18}
            />
          </View>
          <View style={styles.appearanceHeadingText}>
            <Text style={styles.appearanceTitle}>Appearance</Text>
            <Text style={styles.appearanceDescription}>
              Choose a comfortable look for SportSphere.
            </Text>
          </View>
        </View>

        <View style={styles.appearanceRow}>
          <View style={styles.appearanceChoice}>
            <Text style={styles.appearanceChoiceTitle}>Dark mode</Text>
            <Text style={styles.appearanceChoiceDescription}>
              {isDarkMode ? 'Dark green theme is on' : 'Use the dark green theme'}
            </Text>
          </View>
          <Switch
            accessibilityLabel="Dark mode"
            accessibilityHint={
              isDarkMode
                ? 'Turn off dark mode and use the light theme'
                : 'Turn on the dark green theme'
            }
            accessibilityRole="switch"
            onValueChange={(enabled) => {
              dispatch(themeModeChanged(enabled ? 'dark' : 'light'));
            }}
            ios_backgroundColor={theme.colors.border}
            thumbColor={
              isDarkMode ? theme.colors.primary : theme.colors.surface
            }
            trackColor={{
              false: theme.colors.border,
              true: theme.colors.secondary,
            }}
            value={isDarkMode}
          />
        </View>

        {themeStorageError ? (
          <View style={styles.themeStorageError}>
            <Text style={styles.themeStorageErrorText}>
              {themeStorageError}
            </Text>
            <Pressable
              accessibilityLabel="Retry saving appearance preference"
              accessibilityRole="button"
              onPress={() => {
                if (themeHydrationStatus === 'error') {
                  dispatch(hydrateThemeRequested());
                } else {
                  dispatch(retryThemePersistence());
                }
              }}
              style={styles.themeRetryButton}
            >
              <Text style={styles.themeRetryText}>Retry</Text>
            </Pressable>
          </View>
        ) : null}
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

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    content: {
      alignItems: 'stretch',
      gap: spacing.xl,
      paddingTop: spacing.xxl,
    },
    header: {
      gap: spacing.sm,
    },
    eyebrow: {
      color: colors.secondary,
      fontSize: 11,
      fontWeight: '700',
      letterSpacing: 1.1,
    },
    title: {
      color: colors.textPrimary,
      ...typography.largeHeading,
    },
    description: {
      color: colors.textSecondary,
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
      backgroundColor: colors.accent,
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
      color: colors.textPrimary,
      ...typography.sectionHeading,
    },
    username: {
      color: colors.secondary,
      ...typography.caption,
      fontWeight: '600',
    },
    email: {
      color: colors.textSecondary,
      ...typography.caption,
    },
    sessionBadge: {
      alignItems: 'center',
      backgroundColor: colors.background,
      borderRadius: radius.pill,
      flexDirection: 'row',
      gap: spacing.xs,
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xs,
    },
    sessionDot: {
      backgroundColor: colors.success,
      borderRadius: radius.pill,
      height: 7,
      width: 7,
    },
    sessionText: {
      color: colors.success,
      fontSize: 10,
      fontWeight: '700',
      letterSpacing: 0.5,
    },
    appearanceCard: {
      gap: spacing.lg,
    },
    appearanceHeading: {
      alignItems: 'center',
      flexDirection: 'row',
      gap: spacing.md,
    },
    appearanceIcon: {
      alignItems: 'center',
      backgroundColor: colors.accent,
      borderRadius: radius.medium,
      height: 42,
      justifyContent: 'center',
      width: 42,
    },
    appearanceHeadingText: {
      flex: 1,
      gap: spacing.xs,
    },
    appearanceTitle: {
      color: colors.textPrimary,
      ...typography.sectionHeading,
    },
    appearanceDescription: {
      color: colors.textSecondary,
      ...typography.caption,
    },
    appearanceRow: {
      alignItems: 'center',
      borderTopColor: colors.border,
      borderTopWidth: StyleSheet.hairlineWidth,
      flexDirection: 'row',
      gap: spacing.md,
      justifyContent: 'space-between',
      paddingTop: spacing.md,
    },
    appearanceChoice: {
      flex: 1,
      gap: spacing.xs,
    },
    appearanceChoiceTitle: {
      color: colors.textPrimary,
      ...typography.body,
      fontWeight: '600',
    },
    appearanceChoiceDescription: {
      color: colors.textSecondary,
      ...typography.caption,
    },
    themeStorageError: {
      alignItems: 'center',
      backgroundColor: colors.inputBackground,
      borderColor: colors.border,
      borderRadius: radius.medium,
      borderWidth: 1,
      flexDirection: 'row',
      gap: spacing.sm,
      paddingHorizontal: spacing.md,
    },
    themeStorageErrorText: {
      color: colors.error,
      flex: 1,
      ...typography.caption,
    },
    themeRetryButton: {
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 44,
      paddingHorizontal: spacing.xs,
    },
    themeRetryText: {
      color: colors.primary,
      fontSize: 12,
      fontWeight: '700',
    },
    logoutButton: {
      alignSelf: 'stretch',
    },
  });
}
