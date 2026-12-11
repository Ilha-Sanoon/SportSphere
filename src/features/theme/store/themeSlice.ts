import { createSlice, nanoid } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { ThemeMode } from '../types';

export type ThemeHydrationStatus = 'idle' | 'loading' | 'ready' | 'error';

export interface ThemeState {
  mode: ThemeMode;
  hydrationStatus: ThemeHydrationStatus;
  hydrationRequestId: string | null;
  preferenceRevision: number;
  hasUserSelected: boolean;
  hydrationError: string | null;
  persistenceError: string | null;
}

interface ThemeRootState {
  theme: ThemeState;
}

interface HydrationPayload {
  requestId: string;
}

const initialState: ThemeState = {
  mode: 'light',
  hydrationStatus: 'idle',
  hydrationRequestId: null,
  preferenceRevision: 0,
  hasUserSelected: false,
  hydrationError: null,
  persistenceError: null,
};

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    hydrateThemeRequested: {
      prepare() {
        return { payload: { requestId: nanoid() } };
      },
      reducer(state, action: PayloadAction<HydrationPayload>) {
        state.hydrationStatus = 'loading';
        state.hydrationRequestId = action.payload.requestId;
        state.hydrationError = null;
      },
    },
    hydrateThemeSucceeded(
      state,
      action: PayloadAction<HydrationPayload & { mode: ThemeMode }>,
    ) {
      if (state.hydrationRequestId !== action.payload.requestId) {
        return;
      }

      if (!state.hasUserSelected) {
        state.mode = action.payload.mode;
      }

      state.hydrationStatus = 'ready';
      state.hydrationRequestId = null;
      state.hydrationError = null;
    },
    hydrateThemeFailed(
      state,
      action: PayloadAction<HydrationPayload & { message: string }>,
    ) {
      if (state.hydrationRequestId !== action.payload.requestId) {
        return;
      }

      state.hydrationStatus = 'error';
      state.hydrationRequestId = null;
      state.hydrationError = action.payload.message;
    },
    themeModeChanged(state, action: PayloadAction<ThemeMode>) {
      state.hasUserSelected = true;
      state.hydrationStatus = 'ready';
      state.hydrationRequestId = null;
      state.hydrationError = null;
      if (state.mode !== action.payload) {
        state.mode = action.payload;
        state.preferenceRevision += 1;
      }
      state.persistenceError = null;
    },
    retryThemePersistence(state) {
      state.persistenceError = null;
    },
    themePersistenceSucceeded(
      state,
      action: PayloadAction<{ revision: number }>,
    ) {
      if (state.preferenceRevision === action.payload.revision) {
        state.persistenceError = null;
      }
    },
    themePersistenceFailed(
      state,
      action: PayloadAction<{ revision: number; message: string }>,
    ) {
      if (state.preferenceRevision === action.payload.revision) {
        state.persistenceError = action.payload.message;
      }
    },
  },
});

export const {
  hydrateThemeFailed,
  hydrateThemeRequested,
  hydrateThemeSucceeded,
  retryThemePersistence,
  themeModeChanged,
  themePersistenceFailed,
  themePersistenceSucceeded,
} = themeSlice.actions;

const selectThemeState = (state: ThemeRootState) => state.theme;

export const selectThemeMode = (state: ThemeRootState) =>
  selectThemeState(state).mode;

export const selectThemeHydrationStatus = (state: ThemeRootState) =>
  selectThemeState(state).hydrationStatus;

export const selectThemeHydrationError = (state: ThemeRootState) =>
  selectThemeState(state).hydrationError;

export const selectThemePersistenceError = (state: ThemeRootState) =>
  selectThemeState(state).persistenceError;

export default themeSlice.reducer;
