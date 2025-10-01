import apiClient from "../../../api/apiClient";
import { API_ENDPOINTS } from "../../../constants/endPoints";
import type { LoginRequest, LoginResponse } from "../types/auth.type";

export const autheticate = async (
  input: LoginRequest
): Promise<LoginResponse> => {
  const res = await apiClient.post(API_ENDPOINTS.AUTH.LOGIN, input);
  return res.data;
};
