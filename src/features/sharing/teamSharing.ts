export interface ShareableTeam {
  idTeam: string;
  strTeam: string;
  strLeague?: string | null;
  strCountry?: string | null;
}

export type PostLoginDestination =
  | '/(app)/(tabs)'
  | {
      pathname: '/(app)/team/[teamId]';
      params: { teamId: string };
    };

const TEAM_ID_PATTERN = /^[1-9]\d{0,19}$/;
const MAX_RETURN_TEAM_ID_LENGTH = 64;

export type TeamLinkScheme = 'exp' | 'exps' | 'sportsphere';

type CreateURL = (
  path: string,
  options?: { scheme?: string },
) => string;

export interface TeamShareLink {
  url: string;
  requiresInstalledApk: boolean;
  generationError: unknown | null;
}

export function isValidTeamId(value: unknown): value is string {
  return typeof value === 'string' && TEAM_ID_PATTERN.test(value);
}

export function getTeamLinkScheme(
  isExpoGo: boolean,
  linkingUri: unknown,
): TeamLinkScheme {
  if (!isExpoGo) {
    return 'sportsphere';
  }

  return typeof linkingUri === 'string' && linkingUri.startsWith('exps://')
    ? 'exps'
    : 'exp';
}

export function getSafeReturnTeamId(value: unknown): string | null {
  if (
    typeof value !== 'string' ||
    value.length === 0 ||
    value.length > MAX_RETURN_TEAM_ID_LENGTH ||
    value === '.' ||
    value === '..' ||
    value.trim() !== value ||
    /[\\/?#\u0000-\u001f]/.test(value)
  ) {
    return null;
  }

  return value;
}

export function getPostLoginDestination(
  returnTeamId: unknown,
): PostLoginDestination {
  const teamId = getSafeReturnTeamId(returnTeamId);

  return teamId
    ? { pathname: '/(app)/team/[teamId]', params: { teamId } }
    : '/(app)/(tabs)';
}

export function createTeamDeepLink(
  teamId: string,
  createURL: CreateURL,
  scheme: TeamLinkScheme,
): string {
  if (!isValidTeamId(teamId)) {
    throw new Error('Cannot create a team link for an invalid team ID.');
  }

  return createURL(`team/${teamId}`, { scheme });
}

export function createTeamShareLink(
  teamId: string,
  createURL: CreateURL,
  scheme: TeamLinkScheme,
): TeamShareLink {
  if (!isValidTeamId(teamId)) {
    throw new Error('Cannot create a team link for an invalid team ID.');
  }

  try {
    const url = createTeamDeepLink(teamId, createURL, scheme);

    if (!url.startsWith(`${scheme}://`)) {
      throw new Error(`Linking returned an unexpected URL for the ${scheme} scheme.`);
    }

    if (scheme === 'exp' || scheme === 'exps') {
      const parsedURL = new URL(url);

      if (
        !parsedURL.hostname ||
        !parsedURL.pathname.includes(`/--/team/${teamId}`)
      ) {
        throw new Error('Linking did not include the active Expo development server route.');
      }
    }

    return {
      url,
      requiresInstalledApk: scheme === 'sportsphere',
      generationError: null,
    };
  } catch (error) {
    return {
      url: `sportsphere://team/${teamId}`,
      requiresInstalledApk: true,
      generationError: error,
    };
  }
}

export function createTeamShareMessage(
  team: ShareableTeam,
  deepLink: string,
  requiresInstalledApk = false,
): string {
  const message = [
    team.strTeam,
    `League: ${team.strLeague || 'Not listed'}`,
    `Country: ${team.strCountry || 'Not listed'}`,
    '',
    deepLink,
  ];

  if (requiresInstalledApk) {
    message.push(
      '',
      'This sportsphere:// link requires the SportSphere Android APK to be installed.',
    );
  }

  return message.join('\n');
}
