import { Feather } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { radius, spacing, theme, typography } from '../../../theme';

interface FavouritesStorageNoticeProps {
  message: string;
  actionLabel: string;
  onAction: () => void;
}

export function FavouritesStorageNotice({
  message,
  actionLabel,
  onAction,
}: FavouritesStorageNoticeProps) {
  return (
    <View accessibilityLiveRegion="polite" style={styles.container}>
      <Feather
        accessible={false}
        color={theme.colors.error}
        name="alert-circle"
        size={18}
      />
      <Text style={styles.message}>{message}</Text>
      <Pressable
        accessibilityLabel={actionLabel}
        accessibilityRole="button"
        onPress={onAction}
        style={styles.action}
      >
        <Text style={styles.actionText}>{actionLabel}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.error,
    borderRadius: radius.medium,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  message: {
    color: theme.colors.textPrimary,
    flex: 1,
    ...typography.caption,
  },
  action: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: spacing.xs,
  },
  actionText: {
    color: theme.colors.error,
    fontSize: 12,
    fontWeight: '700',
  },
});
