export interface Review {
  id: string;
  book_id: string;
  user_id: string;
  member_id: string;
  member_name?: string;
  member_avatar?: string | null;
  rating: number;
  comment: string;
  created_at: string;
  updated_at: string;
}

export interface ReviewStats {
  average_rating: number;
  review_count: number;
  rating_distribution: { [key: number]: number };
}

export interface ReviewsResponse {
  message: string;
  reviews: Review[];
  stats: ReviewStats;
  pagination: {
    limit: number;
    offset: number;
    total: number;
  };
}

export interface UserReviewsResponse {
  message: string;
  reviews: (Review & {
    book?: {
      title: string;
      author: string;
      cover_url?: string;
    };
  })[];
}

export interface UserReviewCheckResponse {
  message: string;
  hasReviewed: boolean;
  review: Review | null;
}

export interface CreateReviewRequest {
  book_id: string;
  rating: number;
  comment?: string;
}

export interface UpdateReviewRequest {
  rating?: number;
  comment?: string;
}

export interface ReviewMutationResponse {
  message: string;
  review: Review;
  stats: ReviewStats;
}

export interface DeleteReviewResponse {
  message: string;
  stats: ReviewStats;
}
