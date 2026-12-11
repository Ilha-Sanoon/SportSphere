import { Feather } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from './Button';
import { spacing, typography } from '../theme';
import { useAppTheme } from '../theme/useAppTheme';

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
  const colors = useAppTheme().colors;
  return (
    <View style={styles.container}>
      <Feather
        accessible={false}
        color={colors.secondary}
        name={iconName}
        size={28}
      />
      <Text style={[styles.title, { color: colors.textPrimary }]}>{title}</Text>
      <Text style={[styles.description, { color: colors.textSecondary }]}>{description}</Text>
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
    textAlign: 'center',
    ...typography.sectionHeading,
  },
  description: {
    textAlign: 'center',
    ...typography.body,
  },
});
