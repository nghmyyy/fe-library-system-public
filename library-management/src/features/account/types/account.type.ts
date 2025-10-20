import type { EUserRole, EUserStatus } from "../../../constants/enum";

export type Account = {
  id: number;
  user_id: number;
  status: EUserStatus;
  phone: string;
  address: string;
  created_at: string; 
  updated_at: string; 
  username: string;
  email: string;
  role: EUserRole; 
}

export type AccountResponse = {
  message: string;
  account: Account;
}

export type AccountUpdateRequest = {
  status: EUserStatus;
  phone: string;
  address: string;
}