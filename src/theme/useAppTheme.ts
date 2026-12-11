import { useAppSelector } from '../features/auth/store/hooks';
import { selectThemeMode } from '../features/theme/store/themeSlice';
import { darkTheme, lightTheme } from './index';

export function useAppTheme() {
  const mode = useAppSelector(selectThemeMode);
  return mode === 'dark' ? darkTheme : lightTheme;
}
