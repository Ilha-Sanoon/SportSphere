import { Feather } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from './Button';
import { spacing, theme, typography } from '../theme';

export interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
}

export function ErrorState({
  title = 'Something went wrong',
  message,
  onRetry,
  retryLabel = 'Try again',
}: ErrorStateProps) {
  return (
    <View accessibilityLiveRegion="polite" style={styles.container}>
      <Feather
        accessible={false}
        color={theme.colors.error}
        name="alert-circle"
        size={28}
      />
      <Text style={styles.title}>{title}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {onRetry ? (
        <Button
          iconName="refresh-cw"
          label={retryLabel}
          onPress={onRetry}
          variant="outline"
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: spacing.md,
    justifyContent: 'center',
    padding: spacing.xl,
  },
  title: {
    color: theme.colors.textPrimary,
    textAlign: 'center',
    ...typography.sectionHeading,
  },
  message: {
    color: theme.colors.textSecondary,
    textAlign: 'center',
    ...typography.body,
  },
});
