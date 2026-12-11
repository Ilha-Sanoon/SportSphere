import { zodResolver } from '@hookform/resolvers/zod';
import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Button, Card, Input } from '../../../components';
import { radius, spacing, typography } from '../../../theme';
import type { ThemeColors } from '../../../theme/colors';
import { useAppTheme } from '../../../theme/useAppTheme';
import { useThemeStyles } from '../../../theme/useThemeStyles';
import { AuthLayout, InlineMessage } from './AuthLayout';
import { loginUser } from '../store/authSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { loginSchema } from '../validation';
import type { LoginFormValues } from '../validation';

export function LoginScreen() {
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);
  const { registrationSuccess } =
    useLocalSearchParams<'/(auth)/login'>();
  const dispatch = useAppDispatch();
  const authStatus = useAppSelector((state) => state.auth.status);
  const authError = useAppSelector((state) => state.auth.error);
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
  });

  async function onSubmit(values: LoginFormValues) {
    await dispatch(loginUser(values));
  }

  return (
    <AuthLayout
      description="Your next match is only a tap away. Sign in to pick up where you left off."
      eyebrow="Welcome back"
      title="Welcome back"
    >
      {registrationSuccess === 'true' ? (
        <InlineMessage
          message="Registration request submitted. DummyJSON does not save new accounts, so use the demo account below to sign in."
          tone="success"
        />
      ) : null}
      {authError ? <InlineMessage message={authError} tone="error" /> : null}

      <Card style={styles.formCard}>
        <Controller
          control={control}
          name="username"
          render={({ field: { onBlur, onChange, value } }) => (
            <Input
              autoCapitalize="none"
              autoComplete="username"
              autoCorrect={false}
              errorMessage={errors.username?.message}
              label="Username"
              leadingIcon="user"
              onBlur={onBlur}
              onChangeText={onChange}
              placeholder="Enter your username"
              returnKeyType="next"
              value={value}
            />
          )}
        />
        <Controller
          control={control}
          name="password"
          render={({ field: { onBlur, onChange, value } }) => (
            <Input
              autoCapitalize="none"
              autoComplete="current-password"
              errorMessage={errors.password?.message}
              label="Password"
              leadingIcon="lock"
              onBlur={onBlur}
              onChangeText={onChange}
              placeholder="Enter your password"
              returnKeyType="done"
              secureTextEntry
              textContentType="password"
              value={value}
            />
          )}
        />
        <Button
          accessibilityLabel="Log in to SportSphere"
          iconName="arrow-right"
          label="Log in"
          loading={isSubmitting || authStatus === 'authenticating'}
          onPress={() => {
            void handleSubmit(onSubmit)();
          }}
          style={styles.submitButton}
        />
      </Card>

      <Card style={styles.demoCard}>
        <View style={styles.demoHeading}>
          <View style={styles.demoIcon}>
            <Feather
              accessible={false}
              color={theme.colors.primary}
              name="key"
              size={17}
            />
          </View>
          <Text style={styles.demoTitle}>Try the demo account</Text>
        </View>
        <Text style={styles.demoText}>
          Username: <Text style={styles.demoValue}>emilys</Text>
        </Text>
        <Text style={styles.demoText}>
          Password: <Text style={styles.demoValue}>emilyspass</Text>
        </Text>
      </Card>

      <View style={styles.registerPrompt}>
        <Text style={styles.promptText}>New to SportSphere?</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/(auth)/register')}
          style={styles.linkButton}
        >
          <Text style={styles.linkText}>Create an account</Text>
          <Feather
            accessible={false}
            color={theme.colors.primary}
            name="arrow-up-right"
            size={15}
          />
        </Pressable>
      </View>
    </AuthLayout>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    formCard: {
      gap: spacing.lg,
    },
    submitButton: {
      alignSelf: 'stretch',
      marginTop: spacing.xs,
    },
    demoCard: {
      gap: spacing.sm,
      padding: spacing.lg,
    },
    demoHeading: {
      alignItems: 'center',
      flexDirection: 'row',
      gap: spacing.sm,
      marginBottom: spacing.xs,
    },
    demoIcon: {
      alignItems: 'center',
      backgroundColor: colors.accent,
      borderRadius: radius.small,
      height: 32,
      justifyContent: 'center',
      width: 32,
    },
    demoTitle: {
      color: colors.textPrimary,
      ...typography.sectionHeading,
      fontSize: 16,
    },
    demoText: {
      color: colors.textSecondary,
      ...typography.caption,
    },
    demoValue: {
      color: colors.textPrimary,
      fontWeight: '700',
    },
    registerPrompt: {
      alignItems: 'center',
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.xs,
      justifyContent: 'center',
    },
    promptText: {
      color: colors.textSecondary,
      ...typography.caption,
    },
    linkButton: {
      alignItems: 'center',
      flexDirection: 'row',
      gap: spacing.xs,
      minHeight: 44,
      paddingHorizontal: spacing.xs,
    },
    linkText: {
      color: colors.primary,
      ...typography.caption,
      fontWeight: '700',
    },
  });
}
