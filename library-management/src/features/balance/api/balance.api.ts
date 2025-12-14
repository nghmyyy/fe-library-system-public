import apiClient from "../../../api/apiClient";
import { API_ENDPOINTS } from "../../../constants/endPoints";
import type {
  MemberBalance,
  TopUpRequest,
  TopUpResponse,
  PayFineWithBalanceRequest,
} from "../type/balance.type";

export const getMemberBalance = async (
  member_id: string | number
): Promise<{
  message: string;
  balance?: MemberBalance;
}> => {
  const response = await apiClient.get(
    API_ENDPOINTS.BALANCE.GET_BALANCE(member_id)
  );
  return response.data;
};

export const topUpBalance = async (
  params: TopUpRequest
): Promise<TopUpResponse> => {
  const response = await apiClient.post(API_ENDPOINTS.BALANCE.TOP_UP, params);
  return response.data;
};

export const payFineWithBalance = async (
  params: PayFineWithBalanceRequest
): Promise<{
  message: string;
  balance?: {
    previous: number;
    deducted: number;
    current: number;
  };
}> => {
  const response = await apiClient.post(API_ENDPOINTS.BALANCE.PAY_FINE, params);
  return response.data;
};

export const getTopUpStatus = async (
  request_id: string
): Promise<{
  message: string;
  request?: {
    id: string;
    status: string;
    amount: number;
    reference_code: string;
    created_at: any;
    completed_at: any;
  };
}> => {
  const response = await apiClient.get(
    API_ENDPOINTS.BALANCE.TOP_UP_STATUS(request_id)
  );
  return response.data;
};
