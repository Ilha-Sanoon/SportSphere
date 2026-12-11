import type { ThemeMode } from '../types';

export interface ThemeStorageAdapter {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
}

export const THEME_STORAGE_KEY = 'sportsphere:theme:v1';

export function createThemeStorage(adapter: ThemeStorageAdapter) {
  let writeQueue: Promise<void> = Promise.resolve();

  return {
    async load(): Promise<ThemeMode> {
      await writeQueue;
      const saved = await adapter.getItem(THEME_STORAGE_KEY);

      if (saved === null) {
        return 'light';
      }

      if (saved === 'light' || saved === 'dark') {
        return saved;
      }

      throw new Error('Saved appearance setting has an invalid value.');
    },

    save(mode: ThemeMode): Promise<void> {
      const write = writeQueue.then(() =>
        adapter.setItem(THEME_STORAGE_KEY, mode),
      );
      writeQueue = write.catch(() => undefined);
      return write;
    },
  };
}
