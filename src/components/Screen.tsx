import type { ReactElement, ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { spacing } from '../theme';
import { useAppTheme } from '../theme/useAppTheme';

export interface ScreenProps {
  children: ReactNode;
  scrollable?: boolean;
  keyboardAvoiding?: boolean;
  horizontalPadding?: number;
  contentContainerStyle?: StyleProp<ViewStyle>;
  refreshControl?: ReactElement;
  style?: StyleProp<ViewStyle>;
}

export function Screen({
  children,
  scrollable = false,
  keyboardAvoiding = true,
  horizontalPadding,
  contentContainerStyle,
  refreshControl,
  style,
}: ScreenProps) {
  const colors = useAppTheme().colors;
  const { width } = useWindowDimensions();
  const responsivePadding =
    horizontalPadding ??
    (width < 360 ? spacing.lg : width >= 600 ? spacing.xxxl : spacing.xl);

  const content = scrollable ? (
    <ScrollView
      contentContainerStyle={[
        styles.content,
        { paddingHorizontal: responsivePadding },
        contentContainerStyle,
      ]}
      refreshControl={refreshControl}
      keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
      keyboardShouldPersistTaps="handled"
      style={styles.flex}
    >
      {children}
    </ScrollView>
  ) : (
    <View
      style={[
        styles.content,
        { paddingHorizontal: responsivePadding },
        contentContainerStyle,
      ]}
    >
      {children}
    </View>
  );

  return (
    <SafeAreaView
      edges={['top', 'right', 'bottom', 'left']}
      style={[styles.screen, { backgroundColor: colors.background }, style]}
    >
      {keyboardAvoiding ? (
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.flex}
        >
          {content}
        </KeyboardAvoidingView>
      ) : (
        content
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingVertical: spacing.lg,
  },
});
