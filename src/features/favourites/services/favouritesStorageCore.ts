import type { FavouriteTeam } from '../types';

export interface FavouriteStorageAdapter {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
}

const STORAGE_KEY_PREFIX = 'sportsphere:favourites:v1:';

export function getFavouriteStorageKey(userId: string): string {
  return `${STORAGE_KEY_PREFIX}${encodeURIComponent(userId)}`;
}

function isOptionalText(value: unknown): value is string | null | undefined {
  return value === undefined || value === null || typeof value === 'string';
}

function isFavouriteTeam(value: unknown): value is FavouriteTeam {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const team = value as Record<string, unknown>;

  return (
    typeof team.idTeam === 'string' &&
    typeof team.strTeam === 'string' &&
    isOptionalText(team.strBadge) &&
    isOptionalText(team.strLogo) &&
    isOptionalText(team.strCountry) &&
    isOptionalText(team.strLeague)
  );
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

export function createFavouritesStorage(adapter: FavouriteStorageAdapter) {
  let writeQueue: Promise<void> = Promise.resolve();

  return {
    async load(userId: string): Promise<FavouriteTeam[]> {
      await writeQueue;
      const saved = await adapter.getItem(getFavouriteStorageKey(userId));

      if (saved === null) {
        return [];
      }

      const parsed: unknown = JSON.parse(saved);

      if (!Array.isArray(parsed) || !parsed.every(isFavouriteTeam)) {
        throw new Error('Saved favourites have an invalid format.');
      }

      return uniqueTeams(parsed);
    },

    save(userId: string, teams: FavouriteTeam[]): Promise<void> {
      const serialized = JSON.stringify(uniqueTeams(teams));
      const write = writeQueue.then(() =>
        adapter.setItem(getFavouriteStorageKey(userId), serialized),
      );
      writeQueue = write.catch(() => undefined);
      return write;
    },
  };
}
