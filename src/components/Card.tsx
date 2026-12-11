import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { PressableProps, StyleProp, ViewStyle } from 'react-native';
import { radius, shadows, spacing } from '../theme';
import { useAppTheme } from '../theme/useAppTheme';

export interface CardProps {
  children: ReactNode;
  onPress?: NonNullable<PressableProps['onPress']>;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

export function Card({ children, onPress, accessibilityLabel, style }: CardProps) {
  const colors = useAppTheme().colors;
  const cardStyle = [
    styles.card,
    { backgroundColor: colors.surface, borderColor: colors.border },
    style,
  ];

  if (onPress) {
    return (
      <Pressable
        accessibilityLabel={accessibilityLabel}
        accessibilityRole="button"
        onPress={onPress}
        style={({ pressed }) => [cardStyle, pressed && styles.pressed]}
      >
        {children}
      </Pressable>
    );
  }

  return <View style={cardStyle}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.large,
    borderWidth: StyleSheet.hairlineWidth,
    padding: spacing.xl,
    ...shadows.card,
  },
  pressed: {
    opacity: 0.88,
  },
});
