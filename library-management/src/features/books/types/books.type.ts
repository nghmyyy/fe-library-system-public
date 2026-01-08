import type { EBookStatus } from "../../../constants/enum";

export type BooksRequestBody = {
  title: string;
  author: string;
  isbn?: string;
  subject?: string;
  publisher?: string;
  genre?: string;
  description?: string;
  format?: string;
  catalog_status?: EBookStatus;
  status?: EBookStatus;
  is_available_online?: boolean;
  pdf_url?: string;
  cover_url?: string;
  available_copies?: number;
  total_copies?: number;
  created_at?: string;
};

export type Book = {
  id: string;
  title: string;
  author: string;
  isbn: string | null;
  subject: string | null;
  publisher: string | null;
  genre: string;
  description: string;
  format: string;
  status: EBookStatus;
  pdf_url?: string | null;
  cover_url?: string | null;
  is_available_online: boolean;
  available_copies: number;
  total_copies: number;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  created_at?: any; // Firestore Timestamp
  scores?: number;
};

export type BooksResponse = {
  message: string;
  book: Book;
};

export type BooksListResponse = {
  message: string;
  books: Book[];
};

export type PaginatedBooksResponse = {
  message: string;
  books: Book[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  genres: string[];
};

export type BookFilters = {
  page?: number;
  limit?: number;
  search?: string;
  genre?: string;
  status?: string;
};

export type BookDetailResponse = {
  message: string;
  book: Book;
};

export interface UpdateBookRequestBody {
  title?: string;
  author?: string;
  isbn?: string | null;
  subject?: string | null;
  publisher?: string | null;
  genre?: string;
  description?: string;
  format?: string;
  status?: string;
  available_copies?: number;
  total_copies?: number;
  is_available_online?: boolean;
  pdf_url?: string | null;
  cover_url?: string | null;
}

export type BookAvailabilityResponse = {
  message: string;
  book: {
    id: string;
    title: string;
    author: string;
    genre: string;
    available_copies: number;
    total_copies: number;
    catalog_status: string | null;
    is_available_online: boolean;
    availability_status: string;
    availability_percentage: number;
  };
};

export type BookAvailabilitySummaryResponse = {
  message: string;
  total_books: number;
  available_count: number;
  books: Array<{
    id: string;
    title: string;
    author: string;
    genre: string;
    available_copies: number;
    total_copies: number;
    catalog_status: string | null;
    is_available_online: boolean;
    availability_status: string;
    availability_percentage: number;
  }>;
};

export type BookPdfResponse = {
  pdf_url: string;
};

export type BookCoverResponse = {
  cover_url: string;
};

export type BookPreviewResponse = {
  page: number;
  file: string;
};

export type RecommendationResponse = {
  strategy: string;
  note: string;
  used_events: number;
  books: Book[];
};
