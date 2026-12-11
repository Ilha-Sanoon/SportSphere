import assert from 'node:assert/strict';
import test from 'node:test';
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
  const calls = [];
  const createURL = (path, options) => {
    calls.push({ path, options });
    return `${options.scheme}://${path}`;
  };

  assert.equal(isValidTeamId(arsenal.idTeam), true);
  const expoGoScheme = getTeamLinkScheme(true, 'exp://dev-host:8081');
  assert.equal(expoGoScheme, 'exp');
  assert.equal(
    createTeamDeepLink(arsenal.idTeam, createURL, expoGoScheme),
    'exp://team/133604',
  );
  assert.deepEqual(calls, [
    { path: 'team/133604', options: { scheme: 'exp' } },
  ]);
  assert.equal(
    getTeamLinkScheme(true, 'exps://dev-host:8081'),
    'exps',
  );
  assert.equal(getTeamLinkScheme(true, undefined), 'exp');

  const apkScheme = getTeamLinkScheme(false, 'sportsphere://');
  assert.equal(apkScheme, 'sportsphere');
  const apkCalls = [];
  assert.equal(
    createTeamDeepLink(
      '133602',
      (path, options) => {
        apkCalls.push({ path, options });
        return `${options.scheme}://${path}`;
      },
      apkScheme,
    ),
    'sportsphere://team/133602',
  );
  assert.deepEqual(apkCalls, [
    { path: 'team/133602', options: { scheme: 'sportsphere' } },
  ]);
  assert.throws(
    () => createTeamDeepLink('not-a-team', createURL, 'exp'),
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

  assert.equal(shareLink.url, 'sportsphere://team/133604');
  assert.equal(shareLink.requiresInstalledApk, true);
  assert.equal(shareLink.generationError, generationError);
  assert.match(
    createTeamShareMessage(arsenal, shareLink.url, shareLink.requiresInstalledApk),
    /requires the SportSphere Android APK to be installed/,
  );
});

test('valid Expo Go development URLs keep their runtime host and route', () => {
  const shareLink = createTeamShareLink(
    arsenal.idTeam,
    (path, options) => `${options.scheme}://dev-host:8081/--/${path}`,
    'exps',
  );

  assert.equal(shareLink.url, 'exps://dev-host:8081/--/team/133604');
  assert.equal(shareLink.requiresInstalledApk, false);
  assert.equal(shareLink.generationError, null);
});

test('team ID validation rejects empty, malformed, zero, and oversized IDs', () => {
  assert.equal(isValidTeamId(''), false);
  assert.equal(isValidTeamId('abc'), false);
  assert.equal(isValidTeamId('0'), false);
  assert.equal(isValidTeamId('0133604'), false);
  assert.equal(isValidTeamId('1'.repeat(21)), false);
});

test('share message includes team identity, league, country, and deep link', () => {
  const message = createTeamShareMessage(
    arsenal,
    'sportsphere://team/133604',
  );

  assert.match(message, /Arsenal/);
  assert.match(message, /League: English Premier League/);
  assert.match(message, /Country: England/);
  assert.match(message, /sportsphere:\/\/team\/133604/);
});

test('post-login routing retains only a bounded team destination', () => {
  assert.deepEqual(getPostLoginDestination('133604'), {
    pathname: '/(app)/team/[teamId]',
    params: { teamId: '133604' },
  });
  assert.deepEqual(getPostLoginDestination('not-a-team-id'), {
    pathname: '/(app)/team/[teamId]',
    params: { teamId: 'not-a-team-id' },
  });
  assert.equal(getPostLoginDestination(['133604']), '/(app)/(tabs)');
  assert.equal(getPostLoginDestination('..'), '/(app)/(tabs)');
  assert.equal(getPostLoginDestination('../auth/login'), '/(app)/(tabs)');
  assert.equal(getPostLoginDestination(undefined), '/(app)/(tabs)');
});

test('missing team metadata is represented in the shared message', () => {
  assert.equal(
    createTeamShareMessage(
      { idTeam: '133604', strTeam: 'Arsenal' },
      'sportsphere://team/133604',
    ),
    'Arsenal\nLeague: Not listed\nCountry: Not listed\n\nsportsphere://team/133604',
  );
});
