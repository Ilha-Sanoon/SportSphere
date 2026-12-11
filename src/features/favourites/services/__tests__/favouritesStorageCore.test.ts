import { expect, test } from '@jest/globals';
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
  const values = new Map<string, string>();

  return {
    values,
    async getItem(key: string) {
      return values.get(key) ?? null;
    },
    async setItem(key: string, value: string) {
      values.set(key, value);
    },
  };
}

test('favourite summaries persist and hydrate independently per account', async () => {
  const adapter = createMemoryAdapter();
  const storage = createFavouritesStorage(adapter);

  await storage.save('user-1', [arsenal, arsenal]);

  expect(await storage.load('user-1')).toEqual([arsenal]);
  expect(await storage.load('user-2')).toEqual([]);
  expect(getFavouriteStorageKey('user-1')).not.toBe(
    getFavouriteStorageKey('user-2'),
  );
});

test('invalid saved JSON rejects instead of silently restoring an empty list', async () => {
  const adapter = createMemoryAdapter();
  adapter.values.set(getFavouriteStorageKey('user-1'), '{invalid');
  const storage = createFavouritesStorage(adapter);

  await expect(storage.load('user-1')).rejects.toThrow(SyntaxError);
});

test('a failed storage write is reported and does not block later writes', async () => {
  const adapter = createMemoryAdapter();
  let shouldFail = true;
  const flakyAdapter = {
    ...adapter,
    async setItem(key: string, value: string) {
      if (shouldFail) {
        shouldFail = false;
        throw new Error('Storage unavailable');
      }

      await adapter.setItem(key, value);
    },
  };
  const storage = createFavouritesStorage(flakyAdapter);

  await expect(storage.save('user-1', [arsenal])).rejects.toThrow(
    'Storage unavailable',
  );
  await storage.save('user-1', [arsenal]);

  expect(await storage.load('user-1')).toEqual([arsenal]);
});
