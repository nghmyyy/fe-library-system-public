import apiClient from "../../../api/apiClient";
import { API_ENDPOINTS } from "../../../constants/endPoints";
import type { ELendingStatus } from "../../../constants/enum";
import type {
  LendingRecord,
  LendingItem,
  LendingRequest,
} from "../type/lending.type";

export const fetchAllLendings = async (): Promise<{
  message: string;
  lendings?: LendingRecord[];
}> => {
  const response = await apiClient.get(API_ENDPOINTS.LENDING.GET_ALL_LENDINGS);
  return response.data;
};

export const fetchAllLendingRequests = async (): Promise<{
  message: string;
  requests?: LendingRequest[];
}> => {
  const response = await apiClient.get(
    API_ENDPOINTS.LENDING.GET_ALL_LENDING_REQUESTS
  );
  return response.data;
};

export const fetchLendingRequestsByMemberId = async (
  member_id: number | string
): Promise<{
  message: string;
  member_id: string | number;
  member_name: string;
  requests?: LendingRequest[];
}> => {
  const response = await apiClient.get(
    API_ENDPOINTS.LENDING.GET_LENDING_REQUESTS_BY_MEMBER_ID(member_id)
  );
  return response.data;
};

export const createLendingRequest = async (params: {
  member_id: string | number;
  book_ids: string[];
}): Promise<{
  message: string;
  request_id?: string;
  status?: ELendingStatus;
  items_count?: number;
}> => {
  const response = await apiClient.post(
    API_ENDPOINTS.LENDING.CREATE_LENDING_REQUEST,
    params
  );
  return response.data;
};

export const getLendingRequestById = async (
  id: number | string
): Promise<{
  message: string;
  request_id?: string;
  member_id?: string | number;
  items?: LendingItem[];
  status?: ELendingStatus;
}> => {
  const response = await apiClient.get(
    API_ENDPOINTS.LENDING.GET_LENDING_REQUEST_BY_ID(id)
  );
  return response.data;
};

export const updateLendingStatus = async (
  id: number | string
): Promise<{
  message: string;
}> => {
  const response = await apiClient.post(
    API_ENDPOINTS.LENDING.CONFIRM_LENDING_REQUEST(id)
  );
  return response.data;
};

export const checkinBook = async (params: {
  book_item_barcode: string;
}): Promise<{
  message: string;
  fine_created: boolean;
}> => {
  const response = await apiClient.post(
    API_ENDPOINTS.LENDING.CHECKIN_BOOK,
    params
  );
  return response.data;
};

export const rejectLendingRequest = async (
  id: number | string,
  reason?: string
): Promise<{ message: string; request_id?: string | number }> => {
  const response = await apiClient.post(
    API_ENDPOINTS.LENDING.REJECT_LENDING_REQUEST(id),
    { reason }
  );
  return response.data;
};

export const cancelLendingRequest = async (
  id: number | string,
  member_id: number | string
): Promise<{ message: string; request_id?: string | number }> => {
  const response = await apiClient.post(
    API_ENDPOINTS.LENDING.CANCEL_LENDING_REQUEST(id),
    { member_id }
  );
  return response.data;
};

export const fetchOverdueLendings = async (): Promise<{
  message: string;
  overdue_lendings: Array<LendingRecord & { days_overdue: number }>;
  total_count: number;
}> => {
  const response = await apiClient.get(
    API_ENDPOINTS.LENDING.GET_OVERDUE_LENDINGS
  );
  return response.data;
};

export const sendOverdueReminder = async (
  id: number | string
): Promise<{
  message: string;
  lending_id: string;
  member_id: string;
  days_overdue: number;
}> => {
  const response = await apiClient.post(
    API_ENDPOINTS.LENDING.SEND_OVERDUE_REMINDER(id)
  );
  return response.data;
};
