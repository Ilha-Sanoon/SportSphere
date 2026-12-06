import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { spacing, theme, typography } from '../theme';

export interface LoadingStateProps {
  message?: string;
}

export function LoadingState({ message = 'Loading...' }: LoadingStateProps) {
  return (
    <View accessibilityLiveRegion="polite" style={styles.container}>
      <ActivityIndicator color={theme.colors.primary} size="large" />
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: spacing.md,
    justifyContent: 'center',
    minHeight: 112,
    padding: spacing.xl,
  },
  message: {
    color: theme.colors.textSecondary,
    textAlign: 'center',
    ...typography.body,
  },
});
