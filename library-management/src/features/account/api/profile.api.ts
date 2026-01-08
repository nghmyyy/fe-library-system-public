import apiClient from "../../../api/apiClient";
import { API_ENDPOINTS } from "../../../constants/endPoints";
import type { Book } from "../../books/types/books.type";

export interface RecentlyViewedBook extends Book {
  viewed_at: string;
}

export interface RecentlyViewedResponse {
  message: string;
  books: RecentlyViewedBook[];
}

export interface FavoritesResponse {
  message: string;
  books: (Book & { date_added?: string })[];
}

export interface AddFavoriteResponse {
  message: string;
  favorite: {
    id: string;
    book_id: string;
    title: string;
    author: string;
    genre: string;
    cover_url?: string;
  };
}

/**
 * Get recently viewed books for the current user
 */
export const getRecentlyViewedBooks = async (
  limit = 10
): Promise<RecentlyViewedResponse> => {
  const response = await apiClient.get(
    API_ENDPOINTS.BOOKS.GET_RECENTLY_VIEWED(limit)
  );
  return response.data;
};

/**
 * Get favorite books for the current user
 */
export const getFavoriteBooks = async (): Promise<FavoritesResponse> => {
  const response = await apiClient.get(API_ENDPOINTS.BOOKS.GET_FAVORITES);
  return response.data;
};

/**
 * Add a book to favorites
 */
export const addToFavorites = async (
  bookId: string
): Promise<AddFavoriteResponse> => {
  const response = await apiClient.post(API_ENDPOINTS.BOOKS.ADD_FAVORITE, {
    bookId,
  });
  return response.data;
};

/**
 * Remove a book from favorites
 */
export const removeFromFavorites = async (
  bookId: string
): Promise<{ message: string }> => {
  const response = await apiClient.delete(
    API_ENDPOINTS.BOOKS.REMOVE_FAVORITE(bookId)
  );
  return response.data;
};
