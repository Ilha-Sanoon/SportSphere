import { Feather } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import type { PressableProps, StyleProp, TextStyle, ViewStyle } from 'react-native';
import { radius, spacing, typography } from '../theme';
import { useAppTheme } from '../theme/useAppTheme';

type FeatherName = ComponentProps<typeof Feather>['name'];
export type ButtonVariant = 'primary' | 'secondary' | 'outline';

export interface ButtonProps {
  label: string;
  onPress: NonNullable<PressableProps['onPress']>;
  variant?: ButtonVariant;
  iconName?: FeatherName;
  loading?: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  iconName,
  loading = false,
  disabled = false,
  accessibilityLabel,
  style,
  textStyle,
}: ButtonProps) {
  const colors = useAppTheme().colors;
  const isDisabled = disabled || loading;
  const buttonColors: Record<
    ButtonVariant,
    { container: ViewStyle; textColor: string }
  > = {
    primary: {
      container: {
        backgroundColor: colors.primary,
        borderColor: colors.primary,
      },
      textColor: colors.textOnPrimary,
    },
    secondary: {
      container: {
        backgroundColor: colors.secondary,
        borderColor: colors.secondary,
      },
      textColor: colors.surface,
    },
    outline: {
      container: {
        backgroundColor: 'transparent',
        borderColor: colors.primary,
      },
      textColor: colors.primary,
    },
  };
  const contentColor = isDisabled ? colors.disabledText : buttonColors[variant].textColor;

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        buttonColors[variant].container,
        isDisabled && {
          backgroundColor: colors.disabledBackground,
          borderColor: colors.border,
        },
        pressed && !isDisabled && styles.pressed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={contentColor} />
      ) : (
        <>
          {iconName ? (
            <Feather
              accessible={false}
              color={contentColor}
              name={iconName}
              size={18}
            />
          ) : null}
          <Text style={[styles.label, { color: contentColor }, textStyle]}>
            {label}
          </Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: radius.medium,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
  },
  label: {
    ...typography.buttonLabel,
  },
  pressed: {
    opacity: 0.82,
  },
});
