import apiClient from "../../../api/apiClient";
import { API_ENDPOINTS } from "../../../constants/endPoints";
import type {
  BookAvailabilityResponse,
  BookDetailResponse,
  BookFilters,
  BooksListResponse,
  BooksRequestBody,
  BooksResponse,
  PaginatedBooksResponse,
  RecommendationResponse,
  UpdateBookRequestBody,
} from "../types/books.type";

export const fetchAllBooks = async (filters?: BookFilters): Promise<PaginatedBooksResponse> => {
  const response = await apiClient.get<PaginatedBooksResponse>(API_ENDPOINTS.BOOKS.GET_BOOKS(filters));
  return response.data;
};

export const createNewBook = async (
  book: BooksRequestBody | FormData
): Promise<BooksResponse> => {
  const isFormData = book instanceof FormData;

  const response = await apiClient.post<BooksResponse>(
    API_ENDPOINTS.BOOKS.CREATE_BOOK,
    book,
    isFormData
      ? {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      : undefined
  );
  return response.data;
};

export const fetchBookById = async (
  id: number | string
): Promise<BookDetailResponse> => {
  const response = await apiClient.get<BookDetailResponse>(
    API_ENDPOINTS.BOOKS.GET_BOOK_BY_ID(id)
  );
  return response.data;
};

export const patchBookById = async (
  id: number | string,
  data: UpdateBookRequestBody | FormData
): Promise<{ message: string }> => {
  const isFormData = data instanceof FormData;

  const response = await apiClient.patch<{ message: string }>(
    API_ENDPOINTS.BOOKS.UPDATE_BOOK(id),
    data,
    isFormData
      ? {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      : undefined
  );
  return response.data;
};

export const deleteBookById = async (
  id: number | string
): Promise<{ message: string }> => {
  const response = await apiClient.delete<{ message: string }>(
    API_ENDPOINTS.BOOKS.DELETE_BOOK(id)
  );
  return response.data;
};

export const fetchAvailableBooks = async () => {
  const response = await apiClient.get(
    API_ENDPOINTS.BOOKS.GET_AVAILABILITY_SUMMARY
  );
  return response.data;
};

export const fetchBookAvailabilityById = async (
  id: number | string
): Promise<BookAvailabilityResponse> => {
  const response = await apiClient.get<BookAvailabilityResponse>(
    API_ENDPOINTS.BOOKS.GET_BOOK_AVAILABILITY(id)
  );
  return response.data;
};

export const fetchPdfByBookId = async (
  id: number | string
): Promise<{ message: string; pdf_url: string }> => {
  const response = await apiClient.get<{ message: string; pdf_url: string }>(
    API_ENDPOINTS.BOOKS.GET_BOOK_PDF_BY_ID(id)
  );
  return response.data;
};

export const fetchCoverByBookId = async (
  id: number | string
): Promise<{ message: string; cover_url: string }> => {
  const response = await apiClient.get<{ message: string; cover_url: string }>(
    API_ENDPOINTS.BOOKS.GET_BOOK_COVER_BY_ID(id)
  );
  return response.data;
};

export const fetchBookPreviewByIdByPage = async (
  id: number | string,
  page: number | string
): Promise<{ page: number; pdfUrl: string }> => {
  const endpoint = API_ENDPOINTS.BOOKS.GET_BOOK_PREVIEW_BY_ID_BY_PAGE(id, page);

  return {
    page: Number(page),
    pdfUrl: endpoint,
  };
};

export const fetchRecommendations = async (
  k?: number
): Promise<RecommendationResponse> => {
  const response = await apiClient.get<RecommendationResponse>(
    API_ENDPOINTS.BOOKS.RECOMMENDATIONS(k)
  );
  return response.data;
};
export const askBookAI = async (
  id: number | string,
  question: string
): Promise<{ answer: string }> => {
  const response = await apiClient.post<{ answer: string }>(
    API_ENDPOINTS.BOOKS.ASK_AI(id),
    { question }
  );
  return response.data;
};

export const translateBookPage = async (
  id: number | string,
  page: number | string,
  targetLanguage: string
): Promise<{ translatedText: string }> => {
  const response = await apiClient.post<{ translatedText: string }>(
    API_ENDPOINTS.BOOKS.TRANSLATE_PAGE(id, page),
    { targetLanguage }
  );
  return response.data;
};

// Stats API functions
export const fetchNewBooks = async (limit?: number): Promise<BooksListResponse> => {
  const response = await apiClient.get<BooksListResponse>(
    API_ENDPOINTS.BOOKS.GET_NEW_BOOKS(limit)
  );
  return response.data;
};

export const fetchPopularBooks = async (
  type?: "views" | "borrows",
  limit?: number
): Promise<BooksListResponse> => {
  const response = await apiClient.get<BooksListResponse>(
    API_ENDPOINTS.BOOKS.GET_POPULAR_BOOKS(type, limit)
  );
  return response.data;
};

export const recordBookView = async (
  id: number | string
): Promise<{ message: string }> => {
  const response = await apiClient.post<{ message: string }>(
    API_ENDPOINTS.BOOKS.RECORD_VIEW(id)
  );
  return response.data;
};
