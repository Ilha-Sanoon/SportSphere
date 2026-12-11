import { expect, test } from '@jest/globals';
import { configureStore } from '@reduxjs/toolkit';
import themeReducer, {
  hydrateThemeRequested,
  themeModeChanged,
} from '../themeSlice';
import { createThemeListenerMiddleware } from '../themeListener';
import type { ThemeMode } from '../../types';

async function waitFor(predicate: () => boolean): Promise<void> {
  for (let attempt = 0; attempt < 30; attempt += 1) {
    if (predicate()) {
      return;
    }

    await new Promise((resolve) => setTimeout(resolve, 0));
  }

  throw new Error('Timed out waiting for the theme listener.');
}

test('hydration restores storage without persisting the initial default', async () => {
  const savedMode: ThemeMode = 'dark';
  const writes: ThemeMode[] = [];
  const storage = {
    async load() {
      return savedMode;
    },
    async save(mode: ThemeMode) {
      writes.push(mode);
    },
  };
  const themeListener = createThemeListenerMiddleware(storage);
  const store = configureStore({
    reducer: { theme: themeReducer },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().prepend(themeListener.middleware),
  });

  store.dispatch(hydrateThemeRequested());
  await waitFor(() => store.getState().theme.hydrationStatus === 'ready');

  expect(store.getState().theme.mode).toBe('dark');
  expect(writes).toEqual([]);

  store.dispatch(themeModeChanged('light'));
  expect(store.getState().theme.mode).toBe('light');
  await waitFor(() => writes.length === 1);

  expect(writes).toEqual(['light']);
});
