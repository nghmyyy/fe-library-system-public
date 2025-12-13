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
} from "../types/auth.type";

export const autheticate = async (
  input: LoginRequest
): Promise<LoginResponse> => {
  const res = await apiClient.post(API_ENDPOINTS.AUTH.LOGIN, input);
  toast.success(res.data.message);
  return res.data;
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
  const res = await apiClient.get(
    `${API_ENDPOINTS.AUTH.VERIFY_EMAIL}?token=${input.token}`
  );
  toast.success(res.data.message);
  return res.data;
};
