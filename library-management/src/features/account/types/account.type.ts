import type { EUserRole, EUserStatus } from "../../../constants/enum";

export type Account = {
  id: string;
  username: string;
  email: string;
  role: EUserRole;
  created_at: string;

  // Chỉ có khi role === 'member'
  member_id?: string;
  name?: string;
  phone?: string;
  address?: string;
  status?: EUserStatus;
  date_of_membership?: string;
};

export type AccountResponse = {
  message: string;
  account: Account;
};

export type AccountUpdateRequest = {
  status: EUserStatus;
  phone: string;
  address: string;
};
