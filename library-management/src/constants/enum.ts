export const EUserRole = {
  ADMIN: "admin",
  USER: "user",
  LIBRARIAN: "librarian",
} as const;

export type EUserRole = typeof EUserRole[keyof typeof EUserRole];

export const EUserStatus = {
  ACTIVE: "active",
  INACTIVE: "inactive"
}

export type EUserStatus = typeof EUserStatus[keyof typeof EUserStatus];