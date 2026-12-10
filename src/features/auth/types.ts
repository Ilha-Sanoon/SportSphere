export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthUser {
  id: number;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  image?: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface RegistrationDetails {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  password: string;
}
