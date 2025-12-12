import { API_ENDPOINTS } from "../../../constants/endPoints";
import type {
  AccountResponse,
  AccountUpdateRequest,
} from "../types/account.type";
import apiClient from "../../../api/apiClient";

export const fetchAccountById = async (
  id: string | number
): Promise<AccountResponse> => {
  const url = API_ENDPOINTS.ACCOUNT.GET_USER_BY_ID(id);
  const response = await apiClient.get<AccountResponse>(url);

  return response.data;
};

export const updateAccountById = async (
  id: string | number,
  data: AccountUpdateRequest
): Promise<{ message: string }> => {
  const url = API_ENDPOINTS.ACCOUNT.UPDATE_USER_INFO(id);
  const response = await apiClient.patch<{ message: string }>(url, data);
  return response.data;
};
