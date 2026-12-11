import { createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit';
import type { ThemeState } from './themeSlice';
import {
  hydrateThemeFailed,
  hydrateThemeRequested,
  hydrateThemeSucceeded,
  retryThemePersistence,
  themeModeChanged,
  themePersistenceFailed,
  themePersistenceSucceeded,
} from './themeSlice';
import type { ThemeMode } from '../types';

interface ThemeRootState {
  theme: ThemeState;
}

export interface ThemeStorageService {
  load(): Promise<ThemeMode>;
  save(mode: ThemeMode): Promise<void>;
}

export function createThemeListenerMiddleware(storage: ThemeStorageService) {
  const listenerMiddleware = createListenerMiddleware<ThemeRootState>();

  listenerMiddleware.startListening({
    actionCreator: hydrateThemeRequested,
    effect: async (action, listenerApi) => {
      try {
        const mode = await storage.load();
        listenerApi.dispatch(
          hydrateThemeSucceeded({ ...action.payload, mode }),
        );
      } catch {
        listenerApi.dispatch(
          hydrateThemeFailed({
            ...action.payload,
            message: 'Appearance preference could not be restored from device storage.',
          }),
        );
      }
    },
  });

  listenerMiddleware.startListening({
    matcher: isAnyOf(themeModeChanged, retryThemePersistence),
    effect: async (_, listenerApi) => {
      const { mode, preferenceRevision } = listenerApi.getState().theme;

      try {
        await storage.save(mode);
        listenerApi.dispatch(
          themePersistenceSucceeded({ revision: preferenceRevision }),
        );
      } catch {
        listenerApi.dispatch(
          themePersistenceFailed({
            revision: preferenceRevision,
            message: 'Appearance changed but could not be saved. Retry to keep it after restarting.',
          }),
        );
      }
    },
  });

  return listenerMiddleware;
}
