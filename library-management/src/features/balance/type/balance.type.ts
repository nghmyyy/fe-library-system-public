export interface MemberBalance {
  current: number;
  borrowed_books_count: number;
  actual_active_lendings: number;
  unpaid_fines: number;
  can_borrow: boolean;
}

export interface TopUpRequest {
  member_id: string | number;
  amount: number;
  payment_method?: string;
}

export interface TopUpResponse {
  message: string;
  request_id?: string;
  reference_code?: string;
  amount?: number;
  status?: string;
  balance?: {
    previous: number;
    added: number;
    current: number;
  };
}

export interface PayFineWithBalanceRequest {
  member_id: string | number;
  fine_id: string;
}
