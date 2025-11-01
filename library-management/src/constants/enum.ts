export const EUserRole = {
  ADMIN: "admin",
  MEMBER: "member",
  LIBRARIAN: "librarian",
} as const;

export type EUserRole = (typeof EUserRole)[keyof typeof EUserRole];

export const EUserStatus = {
  ACTIVE: "active",
  INACTIVE: "inactive",
};

export type EUserStatus = (typeof EUserStatus)[keyof typeof EUserStatus];

export const EDialogMode = {
  ADD: "add",
  VIEW: "view",
};

export type EDialogMode = (typeof EDialogMode)[keyof typeof EDialogMode];
