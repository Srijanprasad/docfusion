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
