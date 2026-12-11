import { createSelector, createSlice, nanoid } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { FavouriteTeam } from '../types';

export type FavouritesHydrationStatus = 'idle' | 'loading' | 'ready' | 'error';

export interface FavouritesState {
  userId: string | null;
  teams: FavouriteTeam[];
  hydrationStatus: FavouritesHydrationStatus;
  hydrationRequestId: string | null;
  hydrationError: string | null;
  persistenceError: string | null;
}

interface FavouritePayload {
  userId: string;
  team: FavouriteTeam;
}

interface HydrationPayload {
  userId: string;
  requestId: string;
}

const initialState: FavouritesState = {
  userId: null,
  teams: [],
  hydrationStatus: 'idle',
  hydrationRequestId: null,
  hydrationError: null,
  persistenceError: null,
};

interface FavouritesRootState {
  favourites: FavouritesState;
}

function uniqueTeams(teams: FavouriteTeam[]): FavouriteTeam[] {
  const seen = new Set<string>();

  return teams.filter((team) => {
    if (seen.has(team.idTeam)) {
      return false;
    }

    seen.add(team.idTeam);
    return true;
  });
}

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    hydrateFavouritesRequested: {
      prepare(userId: string) {
        return { payload: { userId, requestId: nanoid() } };
      },
      reducer(state, action: PayloadAction<HydrationPayload>) {
        state.userId = action.payload.userId;
        state.teams = [];
        state.hydrationStatus = 'loading';
        state.hydrationRequestId = action.payload.requestId;
        state.hydrationError = null;
        state.persistenceError = null;
      },
    },
    hydrateFavouritesSucceeded(
      state,
      action: PayloadAction<HydrationPayload & { teams: FavouriteTeam[] }>,
    ) {
      if (
        state.userId !== action.payload.userId ||
        state.hydrationRequestId !== action.payload.requestId
      ) {
        return;
      }

      state.teams = uniqueTeams(action.payload.teams);
      state.hydrationStatus = 'ready';
      state.hydrationRequestId = null;
      state.hydrationError = null;
    },
    hydrateFavouritesFailed(
      state,
      action: PayloadAction<HydrationPayload & { message: string }>,
    ) {
      if (
        state.userId !== action.payload.userId ||
        state.hydrationRequestId !== action.payload.requestId
      ) {
        return;
      }

      state.teams = [];
      state.hydrationStatus = 'error';
      state.hydrationRequestId = null;
      state.hydrationError = action.payload.message;
    },
    addFavourite(state, action: PayloadAction<FavouritePayload>) {
      if (
        state.userId !== action.payload.userId ||
        state.hydrationStatus !== 'ready' ||
        state.teams.some((team) => team.idTeam === action.payload.team.idTeam)
      ) {
        return;
      }

      state.teams.unshift(action.payload.team);
      state.persistenceError = null;
    },
    removeFavourite(
      state,
      action: PayloadAction<{ userId: string; teamId: string }>,
    ) {
      if (
        state.userId !== action.payload.userId ||
        state.hydrationStatus !== 'ready'
      ) {
        return;
      }

      state.teams = state.teams.filter(
        (team) => team.idTeam !== action.payload.teamId,
      );
      state.persistenceError = null;
    },
    toggleFavourite(state, action: PayloadAction<FavouritePayload>) {
      if (
        state.userId !== action.payload.userId ||
        state.hydrationStatus !== 'ready'
      ) {
        return;
      }

      const existingIndex = state.teams.findIndex(
        (team) => team.idTeam === action.payload.team.idTeam,
      );

      if (existingIndex >= 0) {
        state.teams.splice(existingIndex, 1);
      } else {
        state.teams.unshift(action.payload.team);
      }

      state.persistenceError = null;
    },
    retryFavouritePersistence(state) {
      state.persistenceError = null;
    },
    favouritePersistenceSucceeded(
      state,
      action: PayloadAction<{ userId: string }>,
    ) {
      if (state.userId === action.payload.userId) {
        state.persistenceError = null;
      }
    },
    favouritePersistenceFailed(
      state,
      action: PayloadAction<{ userId: string; message: string }>,
    ) {
      if (state.userId === action.payload.userId) {
        state.persistenceError = action.payload.message;
      }
    },
    resetFavourites() {
      return initialState;
    },
  },
});

export const {
  addFavourite,
  favouritePersistenceFailed,
  favouritePersistenceSucceeded,
  hydrateFavouritesFailed,
  hydrateFavouritesRequested,
  hydrateFavouritesSucceeded,
  removeFavourite,
  resetFavourites,
  retryFavouritePersistence,
  toggleFavourite,
} = favouritesSlice.actions;

const selectFavouritesState = (state: FavouritesRootState) =>
  state.favourites;

export const selectFavouriteTeams = createSelector(
  [selectFavouritesState],
  (favourites) => favourites.teams,
);

export const selectFavouriteIds = createSelector(
  [selectFavouriteTeams],
  (teams) => new Set(teams.map((team) => team.idTeam)),
);

export const selectIsFavourite = (
  state: FavouritesRootState,
  teamId: string,
) =>
  selectFavouriteIds(state).has(teamId);

export const selectFavouritesHydrationStatus = (state: FavouritesRootState) =>
  state.favourites.hydrationStatus;

export const selectFavouritesHydrationError = (state: FavouritesRootState) =>
  state.favourites.hydrationError;

export const selectFavouritesPersistenceError = (state: FavouritesRootState) =>
  state.favourites.persistenceError;

export default favouritesSlice.reducer;
