export type LoginRequest = {
  identifier: string; // Can be email or username
  password: string;
};

export type LoginResponse = {
  message: string;
  token?: string;
  refreshToken?: string;
  requires_2fa?: boolean;
  method?: "email" | "totp";
  temp_token?: string;
  user?: {
    id: number | string;
    username: string;
    email: string;
    role: string;
    avatar_url?: string | null;
    two_factor_enabled?: boolean;
    two_factor_method?: "email" | "totp" | null;
  };
  email_verified?: boolean;
  email_required?: boolean;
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
    email_verified: boolean;
    two_factor_enabled: boolean;
    two_factor_method: "email" | "totp" | null;
    backup_codes_remaining?: number;
    created_at: any;
  };
};

export type VerifyEmailRequest = {
  token: string;
};

export type VerifyEmailResponse = {
  message: string;
};

// 2FA Types
export type TwoFactorMethod = "email" | "totp";

export type SetupTOTPRequest = {
  password: string;
};

export type SetupTOTPResponse = {
  message: string;
  qr_code: string; // Data URL for QR code image
  secret: string; // Manual entry key (base32)
  setup_uri?: string; // otpauth:// URI
};

export type VerifyTOTPSetupRequest = {
  code: string;
};

export type VerifyTOTPSetupResponse = {
  message: string;
  backup_codes: string[];
  two_factor_enabled: boolean;
  two_factor_method: "totp";
};

export type Verify2FARequest = {
  temp_token: string;
  code: string;
  is_backup_code?: boolean;
};

export type Verify2FAResponse = LoginResponse;

export type Enable2FARequest = {
  method: TwoFactorMethod;
};

export type Enable2FAResponse = {
  message: string;
  two_factor_enabled: boolean;
  two_factor_method: TwoFactorMethod;
  redirect?: string;
};

export type Disable2FARequest = {
  password: string;
};

export type Disable2FAResponse = {
  message: string;
  two_factor_enabled: boolean;
};

export type BackupCodesStatusResponse = {
  total: number;
  used: number;
  remaining: number;
};

export type RegenerateBackupCodesRequest = {
  password: string;
};

export type RegenerateBackupCodesResponse = {
  message: string;
  backup_codes: string[];
};

export type SetupEmailRequest = {
  username: string;
  password: string;
  email: string;
};

export type SetupEmailResponse = {
  message: string;
  verification_email_sent: boolean;
};
