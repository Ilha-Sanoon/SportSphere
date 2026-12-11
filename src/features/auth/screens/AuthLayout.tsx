import type { ReactNode } from 'react';
import { Feather } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { Screen } from '../../../components';
import { radius, spacing, typography } from '../../../theme';
import type { ThemeColors } from '../../../theme/colors';
import { useAppTheme } from '../../../theme/useAppTheme';
import { useThemeStyles } from '../../../theme/useThemeStyles';

interface AuthLayoutProps {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}

type MessageTone = 'error' | 'info' | 'success';

interface InlineMessageProps {
  message: string;
  tone: MessageTone;
}

const messageIcons: Record<MessageTone, 'alert-circle' | 'info' | 'check-circle'> = {
  error: 'alert-circle',
  info: 'info',
  success: 'check-circle',
};

export function InlineMessage({ message, tone }: InlineMessageProps) {
  const colors = useAppTheme().colors;
  const styles = useThemeStyles(createStyles);
  const color =
    tone === 'error'
      ? colors.error
      : tone === 'info'
        ? colors.secondary
        : colors.success;

  return (
    <View
      accessibilityLiveRegion="polite"
      accessibilityRole={tone === 'error' ? 'alert' : undefined}
      style={[
        styles.message,
        { backgroundColor: colors.surface, borderColor: color },
      ]}
    >
      <Feather accessible={false} color={color} name={messageIcons[tone]} size={18} />
      <Text style={[styles.messageText, { color }]}>{message}</Text>
    </View>
  );
}

export function AuthLayout({
  eyebrow,
  title,
  description,
  children,
}: AuthLayoutProps) {
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);

  return (
    <Screen
      contentContainerStyle={styles.screenContent}
      keyboardAvoiding
      scrollable
    >
      <View style={styles.header}>
        <View pointerEvents="none" style={styles.headerRing} />
        <View pointerEvents="none" style={styles.headerInnerRing} />
        <View style={styles.brandRow}>
          <View style={styles.brandIcon}>
            <Feather
              accessible={false}
              color={theme.colors.primary}
              name="activity"
              size={23}
            />
          </View>
          <View>
            <Text style={styles.brandName}>SportSphere</Text>
            <Text style={styles.tagline}>Discover. Follow. Share.</Text>
          </View>
        </View>
        <View style={styles.headerLabel}>
          <View style={styles.headerLabelDot} />
          <Text style={styles.headerLabelText}>YOUR NEXT GAME STARTS HERE</Text>
        </View>
      </View>

      <View style={styles.content}>
        <View style={styles.intro}>
          <Text style={styles.eyebrow}>{eyebrow}</Text>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.description}>{description}</Text>
        </View>
        {children}
      </View>
    </Screen>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    screenContent: {
      alignItems: 'stretch',
      paddingHorizontal: 0,
      paddingVertical: 0,
    },
    header: {
      backgroundColor: colors.primary,
      borderBottomLeftRadius: radius.extraLarge,
      borderBottomRightRadius: radius.extraLarge,
      gap: spacing.xl,
      overflow: 'hidden',
      paddingHorizontal: spacing.xl,
      paddingTop: spacing.xl,
      paddingBottom: spacing.xxl,
    },
    headerRing: {
      borderColor: colors.brandRing,
      borderRadius: 100,
      borderWidth: 1,
      height: 170,
      position: 'absolute',
      right: -38,
      top: -75,
      width: 170,
    },
    headerInnerRing: {
      borderColor: colors.brandRingSubtle,
      borderRadius: 100,
      borderWidth: 1,
      height: 122,
      position: 'absolute',
      right: -14,
      top: -51,
      width: 122,
    },
    brandRow: {
      alignItems: 'center',
      flexDirection: 'row',
      gap: spacing.md,
    },
    brandIcon: {
      alignItems: 'center',
      backgroundColor: colors.accent,
      borderRadius: radius.medium,
      height: 46,
      justifyContent: 'center',
      width: 46,
    },
    brandName: {
      color: colors.textOnPrimary,
      fontSize: 20,
      fontWeight: '700',
      lineHeight: 26,
    },
    tagline: {
      color: colors.accent,
      ...typography.caption,
      fontWeight: '600',
    },
    headerLabel: {
      alignItems: 'center',
      alignSelf: 'flex-start',
      flexDirection: 'row',
      gap: spacing.sm,
    },
    headerLabelDot: {
      backgroundColor: colors.accent,
      borderRadius: radius.pill,
      height: 7,
      width: 7,
    },
    headerLabelText: {
      color: colors.textOnPrimary,
      fontSize: 11,
      fontWeight: '700',
      letterSpacing: 0.8,
    },
    content: {
      alignSelf: 'center',
      gap: spacing.xl,
      maxWidth: 520,
      paddingBottom: spacing.giant,
      paddingHorizontal: spacing.xl,
      paddingTop: spacing.xxl,
      width: '100%',
    },
    intro: {
      gap: spacing.sm,
    },
    eyebrow: {
      color: colors.secondary,
      fontSize: 12,
      fontWeight: '700',
      letterSpacing: 1,
      textTransform: 'uppercase',
    },
    title: {
      color: colors.textPrimary,
      ...typography.largeHeading,
    },
    description: {
      color: colors.textSecondary,
      ...typography.body,
    },
    message: {
      alignItems: 'flex-start',
      borderRadius: radius.medium,
      borderWidth: 1,
      flexDirection: 'row',
      gap: spacing.sm,
      padding: spacing.md,
    },
    messageText: {
      flex: 1,
      ...typography.caption,
      fontWeight: '500',
    },
  });
}
