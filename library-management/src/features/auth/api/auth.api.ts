import { toast } from "react-toastify";
import apiClient from "../../../api/apiClient";
import { API_ENDPOINTS } from "../../../constants/endPoints";
import type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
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
