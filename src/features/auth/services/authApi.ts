import type {
  AuthTokens,
  AuthUser,
  LoginCredentials,
  RegistrationDetails,
} from '../types';

const API_BASE_URL = 'https://dummyjson.com';
const REQUEST_TIMEOUT_MS = 15_000;

export class AuthApiError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = 'AuthApiError';
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function parseUser(value: unknown): AuthUser {
  if (
    !isRecord(value) ||
    typeof value.id !== 'number' ||
    typeof value.username !== 'string' ||
    typeof value.firstName !== 'string' ||
    typeof value.lastName !== 'string' ||
    typeof value.email !== 'string'
  ) {
    throw new AuthApiError('The server returned an unexpected user profile.');
  }

  return {
    id: value.id,
    username: value.username,
    firstName: value.firstName,
    lastName: value.lastName,
    email: value.email,
    ...(typeof value.image === 'string' ? { image: value.image } : {}),
  };
}

function parseTokens(value: unknown): AuthTokens {
  if (
    !isRecord(value) ||
    typeof value.accessToken !== 'string' ||
    value.accessToken.length === 0 ||
    typeof value.refreshToken !== 'string' ||
    value.refreshToken.length === 0
  ) {
    throw new AuthApiError('The server did not return valid authentication tokens.');
  }

  return {
    accessToken: value.accessToken,
    refreshToken: value.refreshToken,
  };
}

async function request(path: string, options: RequestInit = {}): Promise<unknown> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      signal: controller.signal,
    });
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw new AuthApiError('The request timed out. Please try again.');
    }
    throw new AuthApiError(
      'Could not connect to the authentication service. Check your connection and try again.',
    );
  } finally {
    clearTimeout(timeoutId);
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    if (!response.ok) {
      throw new AuthApiError(
        `The authentication service returned an error (${response.status}).`,
        response.status,
      );
    }
    throw new AuthApiError('The authentication service returned an unexpected response.');
  }

  if (!response.ok) {
    const message =
      isRecord(body) && typeof body.message === 'string'
        ? body.message
        : response.status === 401
          ? 'Invalid username or password.'
          : `The request failed (${response.status}).`;

    throw new AuthApiError(message, response.status);
  }

  return body;
}

export const authApi = {
  async login(
    credentials: LoginCredentials,
  ): Promise<{ user: AuthUser; tokens: AuthTokens }> {
    const response = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });

    return {
      user: parseUser(response),
      tokens: parseTokens(response),
    };
  },

  async register(details: RegistrationDetails): Promise<void> {
    const response = await request('/users/add', {
      method: 'POST',
      body: JSON.stringify(details),
    });

    if (
      !isRecord(response) ||
      typeof response.id !== 'number' ||
      response.firstName !== details.firstName ||
      response.lastName !== details.lastName ||
      response.username !== details.username ||
      response.email !== details.email
    ) {
      throw new AuthApiError('The server returned an unexpected registration response.');
    }
  },

  async getCurrentUser(accessToken: string): Promise<AuthUser> {
    const response = await request('/auth/me', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    return parseUser(response);
  },

  async refreshTokens(refreshToken: string): Promise<AuthTokens> {
    const response = await request('/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    });

    return parseTokens(response);
  },
};
