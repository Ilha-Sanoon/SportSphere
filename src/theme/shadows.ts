import type { ViewStyle } from 'react-native';

export const shadows = {
  card: {
    shadowColor: '#18251D',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 2,
  } satisfies ViewStyle,
  raised: {
    shadowColor: '#18251D',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.12,
    shadowRadius: 14,
    elevation: 4,
  } satisfies ViewStyle,
} as const;
