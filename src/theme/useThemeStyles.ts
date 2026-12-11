import { useMemo } from 'react';
import type { ThemeColors } from './colors';
import { useAppTheme } from './useAppTheme';

export function useThemeStyles<T>(
  createStyles: (colors: ThemeColors) => T,
): T {
  const { colors } = useAppTheme();
  return useMemo(
    () => createStyles(colors),
    [colors, createStyles],
  );
}
