import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createFavouritesStorage,
  getFavouriteStorageKey,
} from '../favouritesStorageCore.ts';

const arsenal = {
  idTeam: '133604',
  strTeam: 'Arsenal',
  strBadge: null,
  strCountry: 'England',
  strLeague: 'English Premier League',
};

function createMemoryAdapter() {
  const values = new Map();

  return {
    values,
    async getItem(key) {
      return values.get(key) ?? null;
    },
    async setItem(key, value) {
      values.set(key, value);
    },
  };
}

test('favourite summaries persist and hydrate independently per account', async () => {
  const adapter = createMemoryAdapter();
  const storage = createFavouritesStorage(adapter);

  await storage.save('user-1', [arsenal, arsenal]);

  assert.deepEqual(await storage.load('user-1'), [arsenal]);
  assert.deepEqual(await storage.load('user-2'), []);
  assert.notEqual(
    getFavouriteStorageKey('user-1'),
    getFavouriteStorageKey('user-2'),
  );
});

test('invalid saved JSON rejects instead of silently restoring an empty list', async () => {
  const adapter = createMemoryAdapter();
  adapter.values.set(getFavouriteStorageKey('user-1'), '{invalid');
  const storage = createFavouritesStorage(adapter);

  await assert.rejects(storage.load('user-1'), SyntaxError);
});

test('a failed storage write is reported and does not block later writes', async () => {
  const adapter = createMemoryAdapter();
  let shouldFail = true;
  const flakyAdapter = {
    ...adapter,
    async setItem(key, value) {
      if (shouldFail) {
        shouldFail = false;
        throw new Error('Storage unavailable');
      }

      await adapter.setItem(key, value);
    },
  };
  const storage = createFavouritesStorage(flakyAdapter);

  await assert.rejects(storage.save('user-1', [arsenal]), /Storage unavailable/);
  await storage.save('user-1', [arsenal]);

  assert.deepEqual(await storage.load('user-1'), [arsenal]);
});
