import type { EUserRole, EUserStatus } from "../../../constants/enum";

export type Member = {
  id: number;
  user_id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  date_of_membership: string;
  status: EUserStatus;
};

export type GetMembersResponse = {
  message: string;
  members: Member[];
};

export type GetMemberByIdResponse = {
  message: string;
  member: Member;
};

export type CreateMemberRequest = {
  user_id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  status: EUserStatus;
};

export type CreateMemberResponse = {
  message: string;
  member: Omit<Member, "date_of_membership">;
};

export type UpdateMemberRequest = {
  name?: string;
  phone?: string;
  email?: string;
  address?: string;
  status?: EUserStatus;
};

export type UpdateMemberResponse = {
  message: string;
};

export type DeleteMemberResponse = {
  message: string;
};

export type User = {
  id: number;
  username: string;
  email?: string;
  role: EUserRole;
  created_at: string;
  email_verified: boolean;
  password: string;
  two_factor_enabled: boolean;
  two_factor_method: string | null;
};

export type GetUsersResponse = {
  message: string;
  users?: User[];
};

export type CreateUserByAdminRequest = {
  username: string;
  password: string;
  role: EUserRole;
};

export type CreateUserByAdminResponse = {
  message: string;
  user?: User;
};
