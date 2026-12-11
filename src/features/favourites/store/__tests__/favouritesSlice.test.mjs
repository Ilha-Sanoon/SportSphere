import assert from 'node:assert/strict';
import test from 'node:test';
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

function hydratedState(userId, teams = []) {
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

  assert.equal(state.teams.length, 1);
  assert.equal(selectIsFavourite({ favourites: state }, arsenal.idTeam), true);

  state = favouritesReducer(
    state,
    removeFavourite({ userId: 'user-1', teamId: arsenal.idTeam }),
  );

  assert.deepEqual(state.teams, []);
  assert.equal(selectIsFavourite({ favourites: state }, arsenal.idTeam), false);
});

test('toggling adds and removes a favourite by its team ID', () => {
  let state = hydratedState('user-1');
  const toggleAction = toggleFavourite({ userId: 'user-1', team: arsenal });

  state = favouritesReducer(state, toggleAction);
  assert.equal(state.teams.length, 1);

  state = favouritesReducer(state, toggleAction);
  assert.deepEqual(state.teams, []);
});

test('hydrating another account clears old summaries and ignores stale results', () => {
  const stateForFirstUser = hydratedState('user-1', [arsenal]);
  const secondRequest = hydrateFavouritesRequested('user-2');
  let state = favouritesReducer(stateForFirstUser, secondRequest);

  assert.deepEqual(state.teams, []);

  state = favouritesReducer(
    state,
    hydrateFavouritesSucceeded({
      userId: 'user-1',
      requestId: 'stale-request',
      teams: [arsenal],
    }),
  );

  assert.equal(state.userId, 'user-2');
  assert.deepEqual(state.teams, []);
});
