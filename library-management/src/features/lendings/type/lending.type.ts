import { ELendingStatus } from "../../../constants/enum";

export type LendingRecord = {
  id: number | string;
  member_id: number | string;
  member_name: string;
  member_email?: string;
  book_item_barcode: string;
  book_id: number | string;
  book_title: string;
  book_author: string;
  borrowed_date: Date;
  due_date: Date;
  return_date?: Date;
  status: ELendingStatus;
  requested_id: number | string;
};

export interface LendingItem {
  barcode: string;
  title: string;
  author: string;
  location: string;
  call_number: string;
}

export interface LendingRequest {
  id: string;
  member_id: string;
  member_name?: string;
  member_email?: string;
  items: string[];
  items_details?: Array<{
    barcode: string;
    book_id: string;
    title: string;
    author: string;
  }>;
  status: "pending" | "completed" | "expired" | "cancelled";
  created_at: Date;
  expires_at: Date;
  completed_at?: Date;
}

export interface LendingRequestDetail {
  request_id: string;
  member_id: string;
  member_name?: string;
  member_email?: string;
  items: LendingItem[];
  status: ELendingStatus;
  created_at?: Date;
  expires_at?: Date;
  completed_at?: Date;
}
