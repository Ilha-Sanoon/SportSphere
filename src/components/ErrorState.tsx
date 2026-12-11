import { Feather } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from './Button';
import { spacing, typography } from '../theme';
import { useAppTheme } from '../theme/useAppTheme';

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
  const colors = useAppTheme().colors;
  return (
    <View accessibilityLiveRegion="polite" style={styles.container}>
      <Feather
        accessible={false}
        color={colors.error}
        name="alert-circle"
        size={28}
      />
      <Text style={[styles.title, { color: colors.textPrimary }]}>{title}</Text>
      {message ? (
        <Text style={[styles.message, { color: colors.textSecondary }]}>{message}</Text>
      ) : null}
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
    textAlign: 'center',
    ...typography.sectionHeading,
  },
  message: {
    textAlign: 'center',
    ...typography.body,
  },
});
