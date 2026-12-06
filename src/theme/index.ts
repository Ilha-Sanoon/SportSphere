import { darkColors, lightColors } from './colors';

export { darkColors, lightColors, palette } from './colors';
export type { ThemeColors } from './colors';
export { radius } from './radius';
export { shadows } from './shadows';
export { spacing } from './spacing';
export { typography } from './typography';

export const lightTheme = { colors: lightColors } as const;
export const darkTheme = { colors: darkColors } as const;
export const theme = lightTheme;
