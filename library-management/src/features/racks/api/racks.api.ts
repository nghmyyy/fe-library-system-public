import apiClient from "../../../api/apiClient";
import { API_ENDPOINTS } from "../../../constants/endPoints";
import {
  type CreateRackRequest,
  type CreateRackResponse,
  type GetRackByIdResponse,
  type GetRacksResponse,
  type UpdateRackRequest,
} from "../type/racks.type";

export const getAllRacks = async (): Promise<GetRacksResponse> => {
  const res = await apiClient.get<GetRacksResponse>(
    API_ENDPOINTS.RACKS.GET_ALL
  );
  return res.data;
};

export const createRack = async (
  data: CreateRackRequest
): Promise<CreateRackResponse> => {
  const res = await apiClient.post<CreateRackResponse>(
    API_ENDPOINTS.RACKS.CREATE_RACK,
    data
  );
  return res.data;
};

export const getRackById = async (
  rackId: string
): Promise<GetRackByIdResponse> => {
  const res = await apiClient.get<GetRackByIdResponse>(
    API_ENDPOINTS.RACKS.GET_RACK_BY_ID(rackId)
  );
  return res.data;
};

export const updateRackById = async (
  rackId: string,
  data: UpdateRackRequest
): Promise<{ message: string }> => {
  const res = await apiClient.put<{ message: string }>(
    API_ENDPOINTS.RACKS.UPDATE_RACK(rackId),
    data
  );
  return res.data;
};

export const deleteRackById = async (
  rackId: string
): Promise<{ message: string }> => {
  const res = await apiClient.delete<{ message: string }>(
    API_ENDPOINTS.RACKS.DELETE_RACK(rackId)
  );
  return res.data;
};
