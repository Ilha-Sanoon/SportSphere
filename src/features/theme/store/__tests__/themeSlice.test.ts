import { expect, test } from '@jest/globals';
import themeReducer, {
  hydrateThemeRequested,
  hydrateThemeSucceeded,
  themeModeChanged,
} from '../themeSlice';

test('restores a saved dark preference from hydration', () => {
  const request = hydrateThemeRequested();
  let state = themeReducer(undefined, request);

  expect(state.mode).toBe('light');
  expect(state.hydrationStatus).toBe('loading');

  state = themeReducer(
    state,
    hydrateThemeSucceeded({ ...request.payload, mode: 'dark' }),
  );

  expect(state.mode).toBe('dark');
  expect(state.hydrationStatus).toBe('ready');
});

test('a user selection made during hydration is not overwritten by stale storage', () => {
  const request = hydrateThemeRequested();
  let state = themeReducer(undefined, request);
  state = themeReducer(state, themeModeChanged('dark'));

  state = themeReducer(
    state,
    hydrateThemeSucceeded({ ...request.payload, mode: 'light' }),
  );

  expect(state.mode).toBe('dark');
  expect(state.hydrationStatus).toBe('ready');
});
