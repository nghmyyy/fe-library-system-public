import { useQuery } from "@tanstack/react-query";
import {
  fetchAllBooks,
  fetchNewBooks,
  fetchPopularBooks,
  fetchBookById,
} from "./books.api";

// Hook to fetch all books with filters
export const useBooks = (filters?: any) => {
  return useQuery({
    queryKey: ["books", filters],
    queryFn: () => fetchAllBooks(),
  });
};


// Hook to fetch new books
export const useNewBooks = (limit: number = 10) => {
  return useQuery({
    queryKey: ["books", "new", limit],
    queryFn: () => fetchNewBooks(limit),
  });
};

// Hook to fetch popular books
export const usePopularBooks = (type: "views" | "borrows", limit: number = 10) => {
  return useQuery({
    queryKey: ["books", "popular", type, limit],
    queryFn: () => fetchPopularBooks(type, limit),
  });
};

// Hook to fetch a single book
export const useBook = (id: string) => {
  return useQuery({
    queryKey: ["books", id],
    queryFn: () => fetchBookById(id),
    enabled: !!id,
  });
};
