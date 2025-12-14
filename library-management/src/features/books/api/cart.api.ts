import apiClient from "../../../api/apiClient";
import { API_ENDPOINTS } from "../../../constants/endPoints";
import type { Book } from "../types/books.type";

export interface CartResponse {
  items: Book[];
  updated_at: any;
}

export interface CartUpdateResponse {
  message: string;
  items: Book[];
}

// Get current user's cart
export const getCart = async (): Promise<CartResponse> => {
  const response = await apiClient.get(API_ENDPOINTS.CART.GET);
  return response.data;
};

// Update/replace entire cart
export const updateCart = async (items: Book[]): Promise<CartUpdateResponse> => {
  const response = await apiClient.put(API_ENDPOINTS.CART.UPDATE, { items });
  return response.data;
};

// Add a book to cart
export const addToCartApi = async (book: Book): Promise<CartUpdateResponse> => {
  const response = await apiClient.post(API_ENDPOINTS.CART.ADD, { book });
  return response.data;
};

// Remove a book from cart
export const removeFromCartApi = async (bookId: number | string): Promise<CartUpdateResponse> => {
  const response = await apiClient.delete(API_ENDPOINTS.CART.REMOVE(bookId));
  return response.data;
};

// Clear entire cart
export const clearCartApi = async (): Promise<CartUpdateResponse> => {
  const response = await apiClient.delete(API_ENDPOINTS.CART.CLEAR);
  return response.data;
};
