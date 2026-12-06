import { Feather } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from './Button';
import { spacing, theme, typography } from '../theme';

type FeatherName = ComponentProps<typeof Feather>['name'];

export interface EmptyStateProps {
  iconName?: FeatherName;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  iconName = 'search',
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <Feather
        accessible={false}
        color={theme.colors.secondary}
        name={iconName}
        size={28}
      />
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
      {actionLabel && onAction ? (
        <Button label={actionLabel} onPress={onAction} variant="outline" />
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
  description: {
    color: theme.colors.textSecondary,
    textAlign: 'center',
    ...typography.body,
  },
});
