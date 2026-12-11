export const palette = {
  primaryDarkGreen: '#12372A',
  secondaryGreen: '#436850',
  accentLimeGreen: '#B5E550',
  cream: '#FBFADA',
  white: '#FFFFFF',
  primaryText: '#18251D',
  secondaryText: '#64748B',
} as const;

export interface ThemeColors {
  background: string;
  surface: string;
  primary: string;
  secondary: string;
  accent: string;
  textPrimary: string;
  textSecondary: string;
  textOnPrimary: string;
  border: string;
  inputBackground: string;
  disabledBackground: string;
  disabledText: string;
  success: string;
  error: string;
  warning: string;
  favourite: string;
  heroImageOverlay: string;
  brandRing: string;
  brandRingSubtle: string;
  heroMarkOverlay: string;
  heroText: string;
  heroAccent: string;
}

export const lightColors: ThemeColors = {
  background: palette.cream,
  surface: palette.white,
  primary: palette.primaryDarkGreen,
  secondary: palette.secondaryGreen,
  accent: palette.accentLimeGreen,
  textPrimary: palette.primaryText,
  // This slightly darker slate keeps small text readable on the cream background.
  textSecondary: '#52606D',
  textOnPrimary: palette.white,
  border: '#CBD5D1',
  inputBackground: palette.white,
  disabledBackground: '#E7ECE9',
  disabledText: '#52606D',
  success: '#25613D',
  error: '#B42318',
  warning: '#805600',
  favourite: '#C92A50',
  heroImageOverlay: 'rgba(18,55,42,0.38)',
  brandRing: 'rgba(181,229,80,0.15)',
  brandRingSubtle: 'rgba(181,229,80,0.12)',
  heroMarkOverlay: 'rgba(255,255,255,0.12)',
  heroText: '#FFFFFF',
  heroAccent: '#B5E550',
};

export const darkColors: ThemeColors = {
  background: '#101A15',
  surface: '#1C2A22',
  primary: '#B5E550',
  secondary: '#8EBA9B',
  accent: '#304A37',
  textPrimary: '#F3F5EE',
  textSecondary: '#C1CCC4',
  textOnPrimary: '#12372A',
  border: '#3A4B40',
  inputBackground: '#24352B',
  disabledBackground: '#2A382F',
  disabledText: '#A0ADA4',
  success: '#77C98D',
  error: '#FF8A80',
  warning: '#FFD166',
  favourite: '#FF7A99',
  heroImageOverlay: 'rgba(5,12,8,0.58)',
  brandRing: 'rgba(18,55,42,0.16)',
  brandRingSubtle: 'rgba(18,55,42,0.12)',
  heroMarkOverlay: 'rgba(255,255,255,0.1)',
  heroText: '#FFFFFF',
  heroAccent: '#D5F28E',
};
