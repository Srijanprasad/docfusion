export interface User {
  id: string;
  username: string;
  email: string;
  displayName: string;
  avatarPath?: string;
  emailVerified?: boolean;
  twoFactorEnabled?: boolean;
  roleType?: string;
  roles: string[];
  createdAt?: string;
  lastLoginAt?: string;
}

export interface AuthCredentials {
  username: string;
  password: string;
}

export interface AuthResponse {
  userId: string;
  username: string;
  email: string;
  displayName: string;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  roles: string[];
  twoFactorRequired: boolean;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  displayName?: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}
