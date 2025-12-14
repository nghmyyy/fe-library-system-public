export interface PaymentRequest {
  id?: string;
  fine_id: string;
  member_id: string | number;
  amount: number;
  reference_code: string;
  status: "pending" | "completed" | "failed";
  created_at?: Date;
  verified_at?: Date;
  bank_account?: string;
  bank_name?: string;
  account_holder?: string;
}

export interface PaymentStatus {
  id: string;
  fine_id: string;
  status: "pending" | "completed" | "failed";
  verified: boolean;
  transaction?: {
    reference: string;
    amount: string;
    date: string;
  };
}

export interface BankInfo {
  bank_name: string;
  account_number: string;
  account_holder: string;
  bank_branch?: string;
}

export interface TransactionInfo {
  id: string;
  reference: string;
  description: string;
  bookingDate: string;
  amount: string;
  currency: string;
  creditDebitIndicator: string;
}
