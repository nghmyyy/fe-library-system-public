import { EUserRole } from "../constants/enum";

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
