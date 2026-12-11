import { expect, test } from '@jest/globals';
import { configureStore } from '@reduxjs/toolkit';
import favouritesReducer, {
  addFavourite,
  hydrateFavouritesRequested,
} from '../favouritesSlice.ts';
import { createFavouritesListenerMiddleware } from '../favouritesListener.ts';

const arsenal = {
  idTeam: '133604',
  strTeam: 'Arsenal',
  strBadge: null,
  strCountry: 'England',
  strLeague: 'English Premier League',
};

async function waitFor(predicate: () => boolean): Promise<void> {
  for (let attempt = 0; attempt < 30; attempt += 1) {
    if (predicate()) {
      return;
    }

    await new Promise((resolve) => setTimeout(resolve, 0));
  }

  throw new Error('Timed out waiting for the favourites listener.');
}

test('hydration reads saved teams without persisting an initial empty list', async () => {
  const savedTeams = [arsenal];
  const writes: { userId: string; teams: typeof savedTeams }[] = [];
  const storage = {
    async load() {
      return savedTeams;
    },
    async save(userId: string, teams: typeof savedTeams) {
      writes.push({ userId, teams });
    },
  };
  const listenerMiddleware = createFavouritesListenerMiddleware(storage);
  const store = configureStore({
    reducer: { favourites: favouritesReducer },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().prepend(listenerMiddleware.middleware),
  });

  store.dispatch(hydrateFavouritesRequested('user-1'));
  await waitFor(
    () => store.getState().favourites.hydrationStatus === 'ready',
  );

  expect(store.getState().favourites.teams).toEqual(savedTeams);
  expect(writes).toEqual([]);

  store.dispatch(
    addFavourite({
      userId: 'user-1',
      team: {
        idTeam: '133602',
        strTeam: 'Chelsea',
        strCountry: 'England',
        strLeague: 'English Premier League',
      },
    }),
  );
  await waitFor(() => writes.length === 1);

  expect(writes[0].userId).toBe('user-1');
  expect(writes[0].teams).toHaveLength(2);
});
