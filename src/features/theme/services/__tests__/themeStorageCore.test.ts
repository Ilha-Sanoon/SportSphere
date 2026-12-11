import { expect, test } from '@jest/globals';
import {
  createThemeStorage,
  THEME_STORAGE_KEY,
} from '../themeStorageCore';

function createMemoryAdapter() {
  const values = new Map<string, string>();

  return {
    values,
    async getItem(key: string) {
      return values.get(key) ?? null;
    },
    async setItem(key: string, value: string) {
      values.set(key, value);
    },
  };
}

test('a saved theme is restored by a new storage instance after restart', async () => {
  const adapter = createMemoryAdapter();
  const firstRun = createThemeStorage(adapter);

  await firstRun.save('dark');

  const afterRestart = createThemeStorage(adapter);
  expect(await afterRestart.load()).toBe('dark');
  expect(adapter.values.get(THEME_STORAGE_KEY)).toBe('dark');
});

test('invalid saved theme values are reported instead of silently accepted', async () => {
  const adapter = createMemoryAdapter();
  adapter.values.set(THEME_STORAGE_KEY, 'system');
  const storage = createThemeStorage(adapter);

  await expect(storage.load()).rejects.toThrow('invalid value');
});
