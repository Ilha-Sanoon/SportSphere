import { expect, test } from '@jest/globals';
import favouritesReducer, {
  addFavourite,
  hydrateFavouritesRequested,
  hydrateFavouritesSucceeded,
  removeFavourite,
  selectIsFavourite,
  toggleFavourite,
} from '../favouritesSlice.ts';

const arsenal = {
  idTeam: '133604',
  strTeam: 'Arsenal',
  strBadge: null,
  strCountry: 'England',
  strLeague: 'English Premier League',
};

function hydratedState(userId: string, teams: typeof arsenal[] = []) {
  const request = hydrateFavouritesRequested(userId);
  let state = favouritesReducer(undefined, request);

  state = favouritesReducer(
    state,
    hydrateFavouritesSucceeded({
      ...request.payload,
      teams,
    }),
  );

  return state;
}

test('adding a favourite prevents duplicate team IDs and removing clears it', () => {
  let state = hydratedState('user-1');
  const addAction = addFavourite({ userId: 'user-1', team: arsenal });

  state = favouritesReducer(state, addAction);
  state = favouritesReducer(state, addAction);

  expect(state.teams).toHaveLength(1);
  expect(selectIsFavourite({ favourites: state }, arsenal.idTeam)).toBe(true);

  state = favouritesReducer(
    state,
    removeFavourite({ userId: 'user-1', teamId: arsenal.idTeam }),
  );

  expect(state.teams).toEqual([]);
  expect(selectIsFavourite({ favourites: state }, arsenal.idTeam)).toBe(false);
});

test('toggling adds and removes a favourite by its team ID', () => {
  let state = hydratedState('user-1');
  const toggleAction = toggleFavourite({ userId: 'user-1', team: arsenal });

  state = favouritesReducer(state, toggleAction);
  expect(state.teams).toHaveLength(1);

  state = favouritesReducer(state, toggleAction);
  expect(state.teams).toEqual([]);
});

test('hydrating another account clears old summaries and ignores stale results', () => {
  const stateForFirstUser = hydratedState('user-1', [arsenal]);
  const secondRequest = hydrateFavouritesRequested('user-2');
  let state = favouritesReducer(stateForFirstUser, secondRequest);

  expect(state.teams).toEqual([]);

  state = favouritesReducer(
    state,
    hydrateFavouritesSucceeded({
      userId: 'user-1',
      requestId: 'stale-request',
      teams: [arsenal],
    }),
  );

  expect(state.userId).toBe('user-2');
  expect(state.teams).toEqual([]);
});
