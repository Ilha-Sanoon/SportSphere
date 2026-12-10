import * as SecureStore from 'expo-secure-store';
import type { AuthTokens } from '../types';

const AUTH_TOKENS_KEY = 'sportsphere.auth.tokens';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export const secureStorage = {
  async saveTokens(tokens: AuthTokens): Promise<void> {
    await SecureStore.setItemAsync(AUTH_TOKENS_KEY, JSON.stringify(tokens));
  },

  async getTokens(): Promise<AuthTokens | null> {
    const storedValue = await SecureStore.getItemAsync(AUTH_TOKENS_KEY);

    if (storedValue === null) {
      return null;
    }

    let parsedValue: unknown;
    try {
      parsedValue = JSON.parse(storedValue);
    } catch {
      throw new Error('Stored authentication tokens could not be read.');
    }

    if (
      !isRecord(parsedValue) ||
      typeof parsedValue.accessToken !== 'string' ||
      parsedValue.accessToken.length === 0 ||
      typeof parsedValue.refreshToken !== 'string' ||
      parsedValue.refreshToken.length === 0
    ) {
      throw new Error('Stored authentication tokens are invalid.');
    }

    return {
      accessToken: parsedValue.accessToken,
      refreshToken: parsedValue.refreshToken,
    };
  },

  async deleteTokens(): Promise<void> {
    await SecureStore.deleteItemAsync(AUTH_TOKENS_KEY);
  },
};
