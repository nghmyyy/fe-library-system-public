import { toast } from "react-toastify";
import apiClient from "../../../api/apiClient";
import { API_ENDPOINTS } from "../../../constants/endPoints";
import type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  RefreshTokenRequest,
  RefreshTokenResponse,
  ResetPasswordRequest,
  UserProfileResponse,
  VerifyEmailRequest,
  VerifyEmailResponse,
  SetupTOTPRequest,
  SetupTOTPResponse,
  VerifyTOTPSetupRequest,
  VerifyTOTPSetupResponse,
  Verify2FARequest,
  Verify2FAResponse,
  Enable2FARequest,
  Enable2FAResponse,
  Disable2FARequest,
  Disable2FAResponse,
  BackupCodesStatusResponse,
  RegenerateBackupCodesRequest,
  RegenerateBackupCodesResponse,
  SetupEmailRequest,
  SetupEmailResponse,
} from "../types/auth.type";

export const autheticate = async (
  input: LoginRequest
): Promise<LoginResponse> => {
  try {
    const res = await apiClient.post(API_ENDPOINTS.AUTH.LOGIN, input);
    toast.success(res.data.message);
    return res.data;
  } catch (error: any) {
    if (error.response?.data) {
      throw error.response.data;
    }
    throw error;
  }
};

export const register = async (
  input: RegisterRequest
): Promise<RegisterResponse> => {
  const res = await apiClient.post(API_ENDPOINTS.AUTH.REGISTER, input);
  toast.success(res.data.message);
  return res.data;
};

export const logout = async (): Promise<void> => {
  const res = await apiClient.post(API_ENDPOINTS.AUTH.LOGOUT);
  toast.success(res.data.message);
};

export const refreshToken = async (
  input: RefreshTokenRequest
): Promise<RefreshTokenResponse> => {
  const res = await apiClient.post(API_ENDPOINTS.AUTH.REFRESH, input);
  return res.data;
};

export const resetPassword = async (
  input: ResetPasswordRequest
): Promise<{ message: string }> => {
  const res = await apiClient.post(API_ENDPOINTS.AUTH.RESET_PASSWORD, input);
  toast.success(res.data.message);
  return res.data;
};

export const uploadAvatar = async (
  file: File
): Promise<{ message: string; avatar_url: string }> => {
  const formData = new FormData();
  formData.append("avatar", file);

  const res = await apiClient.post(API_ENDPOINTS.AUTH.AVATAR, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  toast.success(res.data.message);
  return res.data;
};

export const getUserProfile = async (): Promise<UserProfileResponse> => {
  const res = await apiClient.get(API_ENDPOINTS.AUTH.ME);
  return res.data;
};

export const verifyEmail = async (
  input: VerifyEmailRequest
): Promise<VerifyEmailResponse> => {
  const res = await apiClient.post(API_ENDPOINTS.AUTH.VERIFY_EMAIL, {
    token: input.token,
  });
  toast.success(res.data.message);
  return res.data;
};

// 2FA API Functions
export const setupTOTP = async (
  input: SetupTOTPRequest
): Promise<SetupTOTPResponse> => {
  const res = await apiClient.post(
    API_ENDPOINTS.AUTH.TWO_FACTOR_SETUP_TOTP,
    input
  );
  return res.data;
};

export const verifyTOTPSetup = async (
  input: VerifyTOTPSetupRequest
): Promise<VerifyTOTPSetupResponse> => {
  const res = await apiClient.post(
    API_ENDPOINTS.AUTH.TWO_FACTOR_VERIFY_SETUP,
    input
  );
  toast.success(res.data.message);
  return res.data;
};

export const verify2FACode = async (
  input: Verify2FARequest
): Promise<Verify2FAResponse> => {
  const res = await apiClient.post(API_ENDPOINTS.AUTH.TWO_FACTOR_VERIFY, input);
  toast.success(res.data.message);
  return res.data;
};

export const enable2FA = async (
  input: Enable2FARequest
): Promise<Enable2FAResponse> => {
  const res = await apiClient.post(API_ENDPOINTS.AUTH.TWO_FACTOR_ENABLE, input);
  toast.success(res.data.message);
  return res.data;
};

export const disable2FA = async (
  input: Disable2FARequest
): Promise<Disable2FAResponse> => {
  const res = await apiClient.post(
    API_ENDPOINTS.AUTH.TWO_FACTOR_DISABLE,
    input
  );
  toast.success(res.data.message);
  return res.data;
};

export const getBackupCodesStatus =
  async (): Promise<BackupCodesStatusResponse> => {
    const res = await apiClient.get(API_ENDPOINTS.AUTH.TWO_FACTOR_BACKUP_CODES);
    return res.data;
  };

export const regenerateBackupCodes = async (
  input: RegenerateBackupCodesRequest
): Promise<RegenerateBackupCodesResponse> => {
  const res = await apiClient.post(
    API_ENDPOINTS.AUTH.TWO_FACTOR_REGENERATE_BACKUP_CODES,
    input
  );
  toast.success(res.data.message);
  return res.data;
};

export const setupEmail = async (
  input: SetupEmailRequest
): Promise<SetupEmailResponse> => {
  const res = await apiClient.post(API_ENDPOINTS.AUTH.SETUP_EMAIL, input);
  toast.success(res.data.message);
  return res.data;
};
// Self-deactivation API
export const deactivateSelf = async (input: {
  password: string;
}): Promise<{ message: string }> => {
  const res = await apiClient.post(API_ENDPOINTS.AUTH.DEACTIVATE_SELF, input);
  toast.success(res.data.message);
  return res.data;
};

// Reactivation API
export const requestReactivation = async (input: {
  username?: string;
  email?: string;
}): Promise<{ message: string }> => {
  const res = await apiClient.post(
    API_ENDPOINTS.AUTH.REACTIVATE_REQUEST,
    input
  );
  toast.success(res.data.message);
  return res.data;
};

export const confirmReactivation = async (input: {
  token: string;
}): Promise<{ message: string }> => {
  const res = await apiClient.post(
    API_ENDPOINTS.AUTH.REACTIVATE_CONFIRM,
    input
  );
  toast.success(res.data.message);
  return res.data;
};
