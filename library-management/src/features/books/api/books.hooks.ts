import { useQuery } from "@tanstack/react-query";
import {
  fetchAllBooks,
  fetchNewBooks,
  fetchPopularBooks,
  fetchBookById,
} from "./books.api";
import type { BookFilters } from "../types/books.type";

// Hook to fetch all books with filters and pagination
export const useBooks = (filters?: BookFilters) => {
  return useQuery({
    queryKey: ["books", filters],
    queryFn: () => fetchAllBooks(filters),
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
