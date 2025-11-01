import apiClient from "../../../api/apiClient";
import { API_ENDPOINTS } from "../../../constants/endPoints";
import type {
  CreateMemberRequest,
  CreateMemberResponse,
  DeleteMemberResponse,
  GetMemberByIdResponse,
  GetMembersResponse,
  UpdateMemberRequest,
  UpdateMemberResponse,
} from "../type/user.type";

export const fetchAllMembers = async () => {
  const response = await apiClient.get<GetMembersResponse>(
    API_ENDPOINTS.MEMBERS.GET_MEMBERS
  );
  return response.data;
};

export const fetchMemberById = async (
  memberId: number | string
): Promise<GetMemberByIdResponse> => {
  const response = await apiClient.get<GetMemberByIdResponse>(
    API_ENDPOINTS.MEMBERS.GET_MEMBER_BY_ID(memberId)
  );
  return response.data;
};

export const createMember = async (
  user: CreateMemberRequest
): Promise<CreateMemberResponse> => {
  const res = await apiClient.post<CreateMemberResponse>(
    API_ENDPOINTS.MEMBERS.CREATE_MEMBER,
    user
  );
  return res.data;
};

export const updateMember = async (
  memberId: number | string,
  user: UpdateMemberRequest
): Promise<UpdateMemberResponse> => {
  const res = await apiClient.patch<UpdateMemberResponse>(
    API_ENDPOINTS.MEMBERS.UPDATE_MEMBER(memberId),
    user
  );
  return res.data;
};

export const deleteMember = async (
  memberId: number | string
): Promise<DeleteMemberResponse> => {
  const res = await apiClient.delete<DeleteMemberResponse>(
    API_ENDPOINTS.MEMBERS.DELETE_MEMBER(memberId)
  );
  return res.data;
};
