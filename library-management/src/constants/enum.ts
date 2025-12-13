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
  EDIT: "edit",
};

export type EDialogMode = (typeof EDialogMode)[keyof typeof EDialogMode];

export const EBookStatus = {
  AVAILABLE: "Available",
  NO_COPIES: "No Copies",
  ALL_CHECKED_OUT: "All Checked Out",
};

export type EBookStatus = (typeof EBookStatus)[keyof typeof EBookStatus];

export const ELendingStatus = {
  ACTIVE: "active",
  RETURNED: "returned",
  PENDING: "pending",
  REJECTED: "rejected",
};
export type ELendingStatus =
  (typeof ELendingStatus)[keyof typeof ELendingStatus];
