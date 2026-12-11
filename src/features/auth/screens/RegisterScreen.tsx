import { zodResolver } from '@hookform/resolvers/zod';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Button, Card, Input } from '../../../components';
import { spacing, typography } from '../../../theme';
import type { ThemeColors } from '../../../theme/colors';
import { useAppTheme } from '../../../theme/useAppTheme';
import { useThemeStyles } from '../../../theme/useThemeStyles';
import { authApi, AuthApiError } from '../services/authApi';
import { registrationSchema } from '../validation';
import type { RegistrationFormValues } from '../validation';
import { AuthLayout, InlineMessage } from './AuthLayout';

export function RegisterScreen() {
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);
  const [requestError, setRequestError] = useState<string | null>(null);
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegistrationFormValues>({
    resolver: zodResolver(registrationSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  async function onSubmit(values: RegistrationFormValues) {
    setRequestError(null);
    const details = {
      firstName: values.firstName,
      lastName: values.lastName,
      username: values.username,
      email: values.email,
      password: values.password,
    };

    try {
      await authApi.register(details);
      router.replace({
        pathname: '/(auth)/login',
        params: { registrationSuccess: 'true' },
      });
    } catch (error) {
      setRequestError(
        error instanceof AuthApiError
          ? error.message
          : 'Registration could not be completed. Check your connection and try again.',
      );
    }
  }

  return (
    <AuthLayout
      description="Create your SportSphere profile to join the community."
      eyebrow="Join the community"
      title="Create your account"
    >
      <InlineMessage
        message="Demo registration is simulated only. DummyJSON does not save new accounts, so these details cannot be used to log in."
        tone="info"
      />
      {requestError ? <InlineMessage message={requestError} tone="error" /> : null}

      <Card style={styles.formCard}>
        <Controller
          control={control}
          name="firstName"
          render={({ field: { onBlur, onChange, value } }) => (
            <Input
              autoCapitalize="words"
              autoComplete="given-name"
              errorMessage={errors.firstName?.message}
              label="First name"
              leadingIcon="user"
              onBlur={onBlur}
              onChangeText={onChange}
              placeholder="Your first name"
              returnKeyType="next"
              textContentType="givenName"
              value={value}
            />
          )}
        />
        <Controller
          control={control}
          name="lastName"
          render={({ field: { onBlur, onChange, value } }) => (
            <Input
              autoCapitalize="words"
              autoComplete="family-name"
              errorMessage={errors.lastName?.message}
              label="Last name"
              leadingIcon="user"
              onBlur={onBlur}
              onChangeText={onChange}
              placeholder="Your last name"
              returnKeyType="next"
              textContentType="familyName"
              value={value}
            />
          )}
        />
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
              leadingIcon="at-sign"
              onBlur={onBlur}
              onChangeText={onChange}
              placeholder="Choose a username"
              returnKeyType="next"
              value={value}
            />
          )}
        />
        <Controller
          control={control}
          name="email"
          render={({ field: { onBlur, onChange, value } }) => (
            <Input
              autoCapitalize="none"
              autoComplete="email"
              autoCorrect={false}
              errorMessage={errors.email?.message}
              keyboardType="email-address"
              label="Email address"
              leadingIcon="mail"
              onBlur={onBlur}
              onChangeText={onChange}
              placeholder="you@example.com"
              returnKeyType="next"
              textContentType="emailAddress"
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
              autoComplete="new-password"
              errorMessage={errors.password?.message}
              label="Password"
              leadingIcon="lock"
              onBlur={onBlur}
              onChangeText={onChange}
              placeholder="At least 8 characters"
              returnKeyType="next"
              secureTextEntry
              textContentType="newPassword"
              value={value}
            />
          )}
        />
        <Controller
          control={control}
          name="confirmPassword"
          render={({ field: { onBlur, onChange, value } }) => (
            <Input
              autoCapitalize="none"
              autoComplete="new-password"
              errorMessage={errors.confirmPassword?.message}
              label="Confirm password"
              leadingIcon="check"
              onBlur={onBlur}
              onChangeText={onChange}
              placeholder="Enter your password again"
              returnKeyType="done"
              secureTextEntry
              textContentType="newPassword"
              value={value}
            />
          )}
        />
        <Button
          accessibilityLabel="Submit registration"
          iconName="user-plus"
          label="Register"
          loading={isSubmitting}
          onPress={() => {
            void handleSubmit(onSubmit)();
          }}
          style={styles.submitButton}
        />
      </Card>

      <View style={styles.loginPrompt}>
        <Text style={styles.promptText}>Already have an account?</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/(auth)/login')}
          style={styles.linkButton}
        >
          <Feather
            accessible={false}
            color={theme.colors.primary}
            name="arrow-left"
            size={15}
          />
          <Text style={styles.linkText}>Back to Login</Text>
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
    loginPrompt: {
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
