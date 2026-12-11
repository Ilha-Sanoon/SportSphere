import { expect, test } from '@jest/globals';
import {
  createTeamDeepLink,
  createTeamShareLink,
  createTeamShareMessage,
  getPostLoginDestination,
  getTeamLinkScheme,
  isValidTeamId,
} from '../teamSharing.ts';

const arsenal = {
  idTeam: '133604',
  strTeam: 'Arsenal',
  strLeague: 'English Premier League',
  strCountry: 'England',
};

test('team links use the selected ID and the active runtime URL format', () => {
  const calls: {
    path: string;
    options?: { scheme?: string };
  }[] = [];
  const createURL = (
    path: string,
    options?: { scheme?: string },
  ) => {
    calls.push({ path, options });
    return `${options?.scheme}://${path}`;
  };

  expect(isValidTeamId(arsenal.idTeam)).toBe(true);
  const expoGoScheme = getTeamLinkScheme(true, 'exp://dev-host:8081');
  expect(expoGoScheme).toBe('exp');
  expect(createTeamDeepLink(arsenal.idTeam, createURL, expoGoScheme)).toBe(
    'exp://team/133604',
  );
  expect(calls).toEqual([
    { path: 'team/133604', options: { scheme: 'exp' } },
  ]);
  expect(getTeamLinkScheme(true, 'exps://dev-host:8081')).toBe('exps');
  expect(getTeamLinkScheme(true, undefined)).toBe('exp');

  const apkScheme = getTeamLinkScheme(false, 'sportsphere://');
  expect(apkScheme).toBe('sportsphere');
  const apkCalls: typeof calls = [];
  expect(
    createTeamDeepLink(
      '133602',
      (path, options) => {
        apkCalls.push({ path, options });
        return `${options?.scheme}://${path}`;
      },
      apkScheme,
    ),
  ).toBe('sportsphere://team/133602');
  expect(apkCalls).toEqual([
    { path: 'team/133602', options: { scheme: 'sportsphere' } },
  ]);
  expect(() => createTeamDeepLink('not-a-team', createURL, 'exp')).toThrow(
    /invalid team ID/,
  );
});

test('URL generation failure falls back to a clearly APK-only team link', () => {
  const generationError = new Error('Expo Go URL creation failed');
  const shareLink = createTeamShareLink(
    arsenal.idTeam,
    () => {
      throw generationError;
    },
    'exp',
  );

  expect(shareLink.url).toBe('sportsphere://team/133604');
  expect(shareLink.requiresInstalledApk).toBe(true);
  expect(shareLink.generationError).toBe(generationError);
  expect(
    createTeamShareMessage(
      arsenal,
      shareLink.url,
      shareLink.requiresInstalledApk,
    ),
  ).toMatch(/requires the SportSphere Android APK to be installed/);
});

test('valid Expo Go development URLs keep their runtime host and route', () => {
  const shareLink = createTeamShareLink(
    arsenal.idTeam,
    (path, options) => `${options?.scheme}://dev-host:8081/--/${path}`,
    'exps',
  );

  expect(shareLink.url).toBe('exps://dev-host:8081/--/team/133604');
  expect(shareLink.requiresInstalledApk).toBe(false);
  expect(shareLink.generationError).toBeNull();
});

test('team ID validation rejects empty, malformed, zero, and oversized IDs', () => {
  expect(isValidTeamId('')).toBe(false);
  expect(isValidTeamId('abc')).toBe(false);
  expect(isValidTeamId('0')).toBe(false);
  expect(isValidTeamId('0133604')).toBe(false);
  expect(isValidTeamId('1'.repeat(21))).toBe(false);
});

test('share message includes team identity, league, country, and deep link', () => {
  const message = createTeamShareMessage(
    arsenal,
    'sportsphere://team/133604',
  );

  expect(message).toContain('Arsenal');
  expect(message).toContain('League: English Premier League');
  expect(message).toContain('Country: England');
  expect(message).toContain('sportsphere://team/133604');
});

test('post-login routing retains only a bounded team destination', () => {
  expect(getPostLoginDestination('133604')).toEqual({
    pathname: '/(app)/team/[teamId]',
    params: { teamId: '133604' },
  });
  expect(getPostLoginDestination('not-a-team-id')).toEqual({
    pathname: '/(app)/team/[teamId]',
    params: { teamId: 'not-a-team-id' },
  });
  expect(getPostLoginDestination(['133604'])).toBe('/(app)/(tabs)');
  expect(getPostLoginDestination('..')).toBe('/(app)/(tabs)');
  expect(getPostLoginDestination('../auth/login')).toBe('/(app)/(tabs)');
  expect(getPostLoginDestination(undefined)).toBe('/(app)/(tabs)');
});

test('missing team metadata is represented in the shared message', () => {
  expect(
    createTeamShareMessage(
      { idTeam: '133604', strTeam: 'Arsenal' },
      'sportsphere://team/133604',
    ),
  ).toBe(
    'Arsenal\nLeague: Not listed\nCountry: Not listed\n\nsportsphere://team/133604',
  );
});
