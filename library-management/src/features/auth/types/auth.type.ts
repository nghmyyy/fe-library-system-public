export type LoginRequest = {
  email: string;
  password: string;
};

export type LoginResponse = {
  message: string;
  token: string;
  refreshToken: string;
  user: {
    id: number | string;
    username: string;
    email: string;
    role: string;
    avatar_url?: string | null;
  };
};

export type RegisterRequest = {
  username: string;
  email: string;
  password: string;
  role?: string;
};

export type RegisterResponse = {
  message: string;
  user?: {
    id: number | string;
    username: string;
    email: string;
    role: string;
  };
};

export type RefreshTokenRequest = {
  refreshToken: string;
};

export type RefreshTokenResponse = {
  message: string;
  token: string;
};

export type ResetPasswordRequest = {
  email: string;
  newPassword: string;
};

export type UserProfileResponse = {
  user: {
    id: number | string;
    username: string;
    email: string;
    role: string;
    avatar_url: string | null;
    created_at: any;
  };
};

export type VerifyEmailRequest = {
  token: string;
};

export type VerifyEmailResponse = {
  message: string;
};
