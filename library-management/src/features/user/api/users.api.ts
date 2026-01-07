import apiClient from "../../../api/apiClient";
import { API_ENDPOINTS } from "../../../constants/endPoints";
import type { EUserRole } from "../../../constants/enum";
import type {
  CreateMemberRequest,
  CreateMemberResponse,
  CreateUserByAdminResponse,
  CreateUserByAdminRequest,
  DeleteMemberResponse,
  GetMemberByIdResponse,
  GetMembersResponse,
  GetUsersResponse,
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

export const fetchUser = async (): Promise<GetUsersResponse> => {
  const res = await apiClient.get<GetUsersResponse>(API_ENDPOINTS.USERS.GET);
  return res.data;
};

export const changeUserRole = async (
  userId: string | number,
  role: "member" | "librarian" | "admin"
): Promise<{
  message: string;
  userId: string | number;
  newRole: string;
}> => {
  const res = await apiClient.put<{
    message: string;
    userId: string | number;
    newRole: EUserRole;
  }>(API_ENDPOINTS.USERS.CHANGE_ROLE(userId), { role });

  return res.data;
};

export const createUserByAdmin = async (
  data: CreateUserByAdminRequest
): Promise<CreateUserByAdminResponse> => {
  const res = await apiClient.post<CreateUserByAdminResponse>(
    API_ENDPOINTS.USERS.CREATE_USER_BY_ADMIN,
    data
  );
  return res.data;
};

export const deleteUserByAdmin = async (
  userId: string | number
): Promise<{ message: string; userId: string | number }> => {
  const res = await apiClient.delete<{
    message: string;
    userId: string | number;
  }>(API_ENDPOINTS.USERS.DELETE_USER_BY_ADMIN(userId));

  return res.data;
};

export const resetUserPasswordByAdmin = async (
  userId: string | number,
  newPassword: string
): Promise<{ message: string; userId: string | number }> => {
  const res = await apiClient.put<{
    message: string;
    userId: string | number;
  }>(API_ENDPOINTS.USERS.RESET_PASSWORD_BY_ADMIN(userId), { newPassword });

  return res.data;
};
