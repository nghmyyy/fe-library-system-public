import apiClient from "../../../api/apiClient";
import { API_ENDPOINTS } from "../../../constants/endPoints";
import type {
  PaymentRequest,
  PaymentStatus,
  BankInfo,
} from "../type/payment.type";

export const initiatePayment = async (params: {
  fine_id: string;
}): Promise<{
  message: string;
  payment?: PaymentRequest;
}> => {
  const response = await apiClient.post(
    API_ENDPOINTS.PAYMENT.INITIATE,
    params
  );
  return response.data;
};

export const verifyPayment = async (params: {
  payment_id: string;
}): Promise<{
  message: string;
  status: "pending" | "completed" | "failed";
  verified: boolean;
  transaction?: {
    reference: string;
    amount: string;
    date: string;
  };
}> => {
  const response = await apiClient.post(API_ENDPOINTS.PAYMENT.VERIFY, params);
  return response.data;
};

export const getPaymentStatus = async (
  payment_id: string
): Promise<{
  message: string;
  payment?: PaymentRequest;
}> => {
  const response = await apiClient.get(
    API_ENDPOINTS.PAYMENT.GET_STATUS(payment_id)
  );
  return response.data;
};

export const getBankInfo = async (): Promise<{
  message: string;
  bank_info?: BankInfo;
}> => {
  const response = await apiClient.get(API_ENDPOINTS.PAYMENT.BANK_INFO);
  return response.data;
};
