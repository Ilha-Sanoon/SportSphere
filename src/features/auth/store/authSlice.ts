import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { AuthApiError, authApi } from '../services/authApi';
import { secureStorage } from '../services/secureStorage';
import type { AuthTokens, AuthUser, LoginCredentials } from '../types';
import type { AppDispatch } from './store';

type AuthStatus =
  | 'checking'
  | 'unauthenticated'
  | 'authenticating'
  | 'authenticated'
  | 'signingOut';

interface AuthState {
  status: AuthStatus;
  user: AuthUser | null;
  error: string | null;
}

const initialState: AuthState = {
  status: 'checking',
  user: null,
  error: null,
};

function isUnauthorized(error: unknown): boolean {
  return (
    error instanceof AuthApiError &&
    (error.status === 401 || error.status === 403)
  );
}

async function restoreUserFromSession(): Promise<AuthUser | null> {
  const tokens = await secureStorage.getTokens();

  if (tokens === null) {
    return null;
  }

  try {
    return await authApi.getCurrentUser(tokens.accessToken);
  } catch (error) {
    if (!isUnauthorized(error)) {
      throw error;
    }
  }

  if (tokens.refreshToken.length === 0) {
    await secureStorage.deleteTokens();
    return null;
  }

  try {
    const refreshedTokens: AuthTokens = await authApi.refreshTokens(
      tokens.refreshToken,
    );
    await secureStorage.saveTokens(refreshedTokens);
    return await authApi.getCurrentUser(refreshedTokens.accessToken);
  } catch (error) {
    if (isUnauthorized(error)) {
      await secureStorage.deleteTokens();
      return null;
    }
    throw error;
  }
}

export const restoreSession = createAsyncThunk<
  AuthUser | null,
  void,
  { rejectValue: string }
>('auth/restoreSession', async (_, { rejectWithValue }) => {
  try {
    return await restoreUserFromSession();
  } catch (error) {
    return rejectWithValue(
      error instanceof AuthApiError
        ? error.message
        : 'Your saved session could not be restored. Sign in again to continue.',
    );
  }
});

export const logoutUser = createAsyncThunk<
  void,
  void,
  { rejectValue: string }
>('auth/logout', async (_, { rejectWithValue }) => {
  try {
    await secureStorage.deleteTokens();
  } catch {
    return rejectWithValue('Your session could not be cleared securely. Please try again.');
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginStarted: (state) => {
      state.status = 'authenticating';
      state.error = null;
    },
    loginSucceeded: (state, action: PayloadAction<AuthUser>) => {
      state.user = action.payload;
      state.status = 'authenticated';
      state.error = null;
    },
    loginFailed: (state, action: PayloadAction<string>) => {
      state.status = 'unauthenticated';
      state.error = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(restoreSession.pending, (state) => {
        state.status = 'checking';
        state.error = null;
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.user = action.payload;
        state.status = action.payload ? 'authenticated' : 'unauthenticated';
      })
      .addCase(restoreSession.rejected, (state, action) => {
        state.user = null;
        state.status = 'unauthenticated';
        state.error =
          action.payload ??
          'Your saved session could not be restored. Sign in again to continue.';
      })
      .addCase(logoutUser.pending, (state) => {
        state.status = 'signingOut';
        state.error = null;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.status = 'unauthenticated';
        state.error = null;
      })
      .addCase(logoutUser.rejected, (state, action) => {
        state.status = 'authenticated';
        state.error = action.payload ?? 'Sign out failed. Please try again.';
      });
  },
});

export const loginUser =
  (credentials: LoginCredentials) => async (dispatch: AppDispatch) => {
    dispatch(authSlice.actions.loginStarted());

    try {
      const result = await authApi.login(credentials);
      await secureStorage.saveTokens(result.tokens);
      dispatch(authSlice.actions.loginSucceeded(result.user));
    } catch (error) {
      dispatch(
        authSlice.actions.loginFailed(
          error instanceof AuthApiError
            ? error.message
            : 'Your session could not be saved securely. Please try again.',
        ),
      );
    }
  };

export default authSlice.reducer;
