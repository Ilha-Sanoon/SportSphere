import { createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit';
import type { FavouritesState } from './favouritesSlice.ts';
import {
  addFavourite,
  favouritePersistenceFailed,
  favouritePersistenceSucceeded,
  hydrateFavouritesFailed,
  hydrateFavouritesRequested,
  hydrateFavouritesSucceeded,
  removeFavourite,
  retryFavouritePersistence,
  toggleFavourite,
} from './favouritesSlice.ts';

type FavouriteTeam = FavouritesState['teams'][number];

interface FavouritesListenerState {
  favourites: FavouritesState;
}

export interface FavouritesStorageService {
  load(userId: string): Promise<FavouriteTeam[]>;
  save(userId: string, teams: FavouriteTeam[]): Promise<void>;
}

export function createFavouritesListenerMiddleware(
  storage: FavouritesStorageService,
) {
  const listenerMiddleware =
    createListenerMiddleware<FavouritesListenerState>();

  listenerMiddleware.startListening({
    actionCreator: hydrateFavouritesRequested,
    effect: async (action, listenerApi) => {
      const { userId, requestId } = action.payload;

      try {
        const teams = await storage.load(userId);
        listenerApi.dispatch(
          hydrateFavouritesSucceeded({ userId, requestId, teams }),
        );
      } catch {
        listenerApi.dispatch(
          hydrateFavouritesFailed({
            userId,
            requestId,
            message: 'Saved favourites could not be loaded. Check device storage and retry.',
          }),
        );
      }
    },
  });

  listenerMiddleware.startListening({
    matcher: isAnyOf(
      addFavourite,
      removeFavourite,
      retryFavouritePersistence,
      toggleFavourite,
    ),
    effect: async (_, listenerApi) => {
      const { userId, teams, hydrationStatus } =
        listenerApi.getState().favourites;

      if (!userId || hydrationStatus !== 'ready') {
        return;
      }

      try {
        await storage.save(userId, teams);
        listenerApi.dispatch(favouritePersistenceSucceeded({ userId }));
      } catch {
        listenerApi.dispatch(
          favouritePersistenceFailed({
            userId,
            message: 'Favourites changed on this device but could not be saved. Retry to keep them after restarting.',
          }),
        );
      }
    },
  });

  return listenerMiddleware;
}

