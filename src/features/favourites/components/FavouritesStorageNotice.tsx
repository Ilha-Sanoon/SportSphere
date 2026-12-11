import { Feather } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { radius, spacing, typography } from '../../../theme';
import { useAppTheme } from '../../../theme/useAppTheme';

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
  const colors = useAppTheme().colors;
  return (
    <View
      accessibilityLiveRegion="polite"
      style={[
        styles.container,
        { backgroundColor: colors.surface, borderColor: colors.error },
      ]}
    >
      <Feather
        accessible={false}
        color={colors.error}
        name="alert-circle"
        size={18}
      />
      <Text style={[styles.message, { color: colors.textPrimary }]}>{message}</Text>
      <Pressable
        accessibilityLabel={actionLabel}
        accessibilityRole="button"
        onPress={onAction}
        style={styles.action}
      >
        <Text style={[styles.actionText, { color: colors.error }]}>{actionLabel}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    borderRadius: radius.medium,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  message: {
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
    fontSize: 12,
    fontWeight: '700',
  },
});
