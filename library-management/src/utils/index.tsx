import { EUserRole } from "../constants/enum";
import type { Book } from "../features/books/types/books.type";

export const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString("vi-VN", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const getRoleColor = (
  role: string
): "primary" | "secondary" | "error" => {
  switch (role) {
    case EUserRole.ADMIN:
      return "error";
    case EUserRole.LIBRARIAN:
      return "primary";
    default:
      return "secondary";
  }
};

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

// Helper function giống BookItems
export const getPdfUrl = (url: string | null | undefined) => {
  if (!url) return "";
  if (url.startsWith("http")) return url;
  return `${BASE_URL}${url}`;
};

export const getAvailabilityStatus = (
  selectedBook: Book
): {
  text: string;
  color: "error" | "success" | "warning";
} => {
  const available = selectedBook.available_copies || 0;
  const total = selectedBook.total_copies || 0;

  if (total === 0) return { text: "NO COPIES", color: "error" };
  if (available > 0) return { text: "AVAILABLE", color: "success" };
  return { text: "ALL CHECKED OUT", color: "warning" };
};
