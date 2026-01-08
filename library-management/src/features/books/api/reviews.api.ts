import apiClient from "../../../api/apiClient";
import { API_ENDPOINTS } from "../../../constants/endPoints";
import type {
  ReviewsResponse,
  UserReviewsResponse,
  UserReviewCheckResponse,
  CreateReviewRequest,
  UpdateReviewRequest,
  ReviewMutationResponse,
  DeleteReviewResponse,
} from "../types/reviews.type";

/**
 * Get reviews for a specific book
 */
export const getBookReviews = async (
  bookId: string,
  limit = 10,
  offset = 0
): Promise<ReviewsResponse> => {
  const response = await apiClient.get(
    `${API_ENDPOINTS.REVIEWS.GET_BY_BOOK(bookId)}?limit=${limit}&offset=${offset}`
  );
  return response.data;
};

/**
 * Get all reviews by the current user
 */
export const getUserReviews = async (): Promise<UserReviewsResponse> => {
  const response = await apiClient.get(API_ENDPOINTS.REVIEWS.GET_USER_REVIEWS);
  return response.data;
};

/**
 * Check if the current user has reviewed a specific book
 */
export const checkUserReview = async (
  bookId: string
): Promise<UserReviewCheckResponse> => {
  const response = await apiClient.get(
    API_ENDPOINTS.REVIEWS.CHECK_USER_REVIEW(bookId)
  );
  return response.data;
};

/**
 * Create a new review
 */
export const createReview = async (
  data: CreateReviewRequest
): Promise<ReviewMutationResponse> => {
  const response = await apiClient.post(API_ENDPOINTS.REVIEWS.CREATE, data);
  return response.data;
};

/**
 * Update an existing review
 */
export const updateReview = async (
  id: string,
  data: UpdateReviewRequest
): Promise<ReviewMutationResponse> => {
  const response = await apiClient.put(API_ENDPOINTS.REVIEWS.UPDATE(id), data);
  return response.data;
};

/**
 * Delete a review
 */
export const deleteReview = async (id: string): Promise<DeleteReviewResponse> => {
  const response = await apiClient.delete(API_ENDPOINTS.REVIEWS.DELETE(id));
  return response.data;
};
