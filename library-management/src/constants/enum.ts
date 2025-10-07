export const EUserRole = {
  ADMIN: "admin",
  USER: "user",
  LIBRARIAN: "librarian",
} as const;

export type EUserRole = typeof EUserRole[keyof typeof EUserRole];