import { Feather } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { TextInputProps } from 'react-native';
import { radius, spacing, theme, typography } from '../theme';

type FeatherName = ComponentProps<typeof Feather>['name'];

export interface InputProps extends Omit<
  TextInputProps,
  'onChangeText' | 'placeholder' | 'secureTextEntry' | 'value'
> {
  label: string;
  placeholder: string;
  value: string;
  onChangeText: (value: string) => void;
  errorMessage?: string;
  leadingIcon?: FeatherName;
  trailingIcon?: FeatherName;
  onTrailingIconPress?: () => void;
  trailingIconAccessibilityLabel?: string;
  secureTextEntry?: boolean;
  disabled?: boolean;
}

export function Input({
  label,
  placeholder,
  value,
  onChangeText,
  errorMessage,
  leadingIcon,
  trailingIcon,
  onTrailingIconPress,
  trailingIconAccessibilityLabel,
  secureTextEntry = false,
  disabled = false,
  editable = true,
  accessibilityLabel,
  onFocus,
  onBlur,
  style,
  ...textInputProps
}: InputProps) {
  const [focused, setFocused] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const isDisabled = disabled || !editable;
  const isSecure = secureTextEntry && !passwordVisible;
  const visibleTrailingIcon = secureTextEntry
    ? passwordVisible
      ? 'eye-off'
      : 'eye'
    : trailingIcon;
  const borderColor = errorMessage
    ? theme.colors.error
    : focused
      ? theme.colors.primary
      : theme.colors.border;

  function handleFocus(event: Parameters<NonNullable<TextInputProps['onFocus']>>[0]) {
    setFocused(true);
    onFocus?.(event);
  }

  function handleBlur(event: Parameters<NonNullable<TextInputProps['onBlur']>>[0]) {
    setFocused(false);
    onBlur?.(event);
  }

  function handleTrailingPress() {
    if (secureTextEntry) {
      setPasswordVisible((visible) => !visible);
      return;
    }
    onTrailingIconPress?.();
  }

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <View
        style={[
          styles.field,
          { borderColor },
          focused && styles.fieldFocused,
          isDisabled && styles.fieldDisabled,
        ]}
      >
        {leadingIcon ? (
          <Feather
            accessible={false}
            color={theme.colors.textSecondary}
            name={leadingIcon}
            size={18}
          />
        ) : null}
        <TextInput
          {...textInputProps}
          accessibilityLabel={accessibilityLabel ?? label}
          accessibilityState={{ disabled: isDisabled }}
          editable={!isDisabled}
          onBlur={handleBlur}
          onChangeText={onChangeText}
          onFocus={handleFocus}
          placeholder={placeholder}
          placeholderTextColor={theme.colors.textSecondary}
          secureTextEntry={isSecure}
          style={[styles.textInput, style]}
          value={value}
        />
        {visibleTrailingIcon ? (
          <Pressable
            accessibilityLabel={
              secureTextEntry
                ? passwordVisible
                  ? 'Hide password'
                  : 'Show password'
                : trailingIconAccessibilityLabel ?? `${label} action`
            }
            accessibilityRole={onTrailingIconPress || secureTextEntry ? 'button' : undefined}
            disabled={!secureTextEntry && !onTrailingIconPress}
            onPress={handleTrailingPress}
            style={styles.trailingButton}
          >
            <Feather
              accessible={false}
              color={theme.colors.textSecondary}
              name={visibleTrailingIcon}
              size={18}
            />
          </Pressable>
        ) : null}
      </View>
      {errorMessage ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {errorMessage}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: spacing.sm,
  },
  label: {
    color: theme.colors.textPrimary,
    ...typography.caption,
    fontWeight: '600',
  },
  field: {
    alignItems: 'center',
    backgroundColor: theme.colors.inputBackground,
    borderColor: theme.colors.border,
    borderRadius: radius.medium,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.md,
    minHeight: 56,
    paddingHorizontal: spacing.lg,
  },
  fieldFocused: {
    borderWidth: 2,
  },
  fieldDisabled: {
    backgroundColor: theme.colors.disabledBackground,
  },
  textInput: {
    color: theme.colors.textPrimary,
    flex: 1,
    minHeight: 48,
    paddingVertical: spacing.sm,
    ...typography.body,
  },
  trailingButton: {
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -spacing.sm,
    minHeight: 48,
    minWidth: 48,
  },
  error: {
    color: theme.colors.error,
    ...typography.caption,
  },
});
