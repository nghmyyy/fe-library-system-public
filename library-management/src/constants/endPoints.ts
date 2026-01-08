export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: "api/auth/login",
    REGISTER: "api/auth/register",
    LOGOUT: "api/auth/logout",
    REFRESH: "api/auth/refresh",
    RESET_PASSWORD: "api/auth/reset-password",
    AVATAR: "api/auth/avatar",
    ME: "api/auth/me",
    SETUP_EMAIL: "api/auth/setup-email",
    VERIFY_EMAIL: "api/auth/verify-email",
    TWO_FACTOR_SETUP_TOTP: "api/auth/2fa/setup-totp",
    TWO_FACTOR_VERIFY_SETUP: "api/auth/2fa/verify-totp-setup",
    TWO_FACTOR_VERIFY: "api/auth/2fa/verify",
    TWO_FACTOR_ENABLE: "api/auth/2fa/enable",
    TWO_FACTOR_DISABLE: "api/auth/2fa/disable",
    TWO_FACTOR_BACKUP_CODES: "api/auth/2fa/backup-codes",
    TWO_FACTOR_REGENERATE_BACKUP_CODES: "api/auth/2fa/regenerate-backup-codes",
    DEACTIVATE_SELF: "api/auth/deactivate-self",
    REACTIVATE_REQUEST: "api/auth/reactivate-request",
    REACTIVATE_CONFIRM: "api/auth/reactivate-confirm",
  },
  ACCOUNT: {
    GET_USER_BY_ID: (id: number | string) => `/api/accounts/${id}`,
    UPDATE_USER_INFO: (id: number | string) => `/api/accounts/${id}`,
  },
  MEMBERS: {
    GET_MEMBERS: "/api/members",
    GET_MEMBER_BY_ID: (id: number | string) => `/api/members/${id}`,
    GET_PUBLIC_PROFILE: (id: string) => `/api/members/${id}/public_profile`,
    CREATE_MEMBER: "/api/members",
    UPDATE_MEMBER: (id: number | string) => `/api/members/${id}`,
    DELETE_MEMBER: (id: number | string) => `/api/members/${id}`,
  },
  BOOKS: {
    GET_BOOKS: (params?: {
      limit?: number;
      cursor?: string;
      search?: string;
      genre?: string;
    }) => {
      const queryParams = new URLSearchParams();
      if (params?.limit) queryParams.append("limit", params.limit.toString());
      if (params?.cursor) queryParams.append("cursor", params.cursor);
      if (params?.search) queryParams.append("search", params.search);
      if (params?.genre && params.genre !== "ALL") queryParams.append("genre", params.genre);
      const qs = queryParams.toString();
      return `/api/books${qs ? `?${qs}` : ""}`;
    },

    CREATE_BOOK: "/api/books",
    UPDATE_BOOK: (id: number | string) => `/api/books/${id}`,
    DELETE_BOOK: (id: number | string) => `/api/books/${id}`,
    GET_BOOK_BY_ID: (id: number | string) => `/api/books/${id}`,

    // availability
    GET_AVAILABILITY_SUMMARY: "/api/books/availability/summary",
    GET_BOOK_AVAILABILITY: (id: number | string) =>
      `/api/books/${id}/availability`,

    // PDF / cover / preview
    GET_BOOK_PDF_BY_ID: (id: number | string) => `/api/books/${id}/pdf`,
    GET_BOOK_COVER_BY_ID: (id: number | string) => `/api/books/${id}/cover`,
    GET_BOOK_PREVIEW_BY_ID_BY_PAGE: (
      id: number | string,
      page: number | string
    ) => `/api/books/${id}/preview/${page}`,
    RECOMMENDATIONS: (k?: number) =>
      `/api/books/recommendations${k ? `?k=${k}` : ""}`,

    // Ask AI
    ASK_AI: (id: number | string) => `/api/books/${id}/ask`,

    // Translate Page
    TRANSLATE_PAGE: (id: number | string, page: number | string) =>
      `/api/books/${id}/preview/${page}/translate`,

    // Stats endpoints (public)
    GET_NEW_BOOKS: (limit?: number) =>
      `/api/books/stats/new${limit ? `?limit=${limit}` : ""}`,
    GET_POPULAR_BOOKS: (type?: "views" | "borrows", limit?: number) => {
      const params = new URLSearchParams();
      if (type) params.append("type", type);
      if (limit) params.append("limit", limit.toString());
      return `/api/books/stats/popular${params.toString() ? `?${params.toString()}` : ""}`;
    },
    RECORD_VIEW: (id: number | string) => `/api/books/${id}/view`,

    // User profile related
    GET_RECENTLY_VIEWED: (limit?: number) =>
      `/api/books/recently-viewed${limit ? `?limit=${limit}` : ""}`,
    GET_FAVORITES: "/api/books/favorites",
    ADD_FAVORITE: "/api/books/favorites",
    REMOVE_FAVORITE: (bookId: string) => `/api/books/favorites/${bookId}`,
  },
  USERS: {
    GET: "/api/users",
    CHANGE_ROLE: (id: number | string) => `api/users/${id}/role`,
    CREATE_USER_BY_ADMIN: "/api/users/admin-create",
    DELETE_USER_BY_ADMIN: (id: number | string) => `/api/users/${id}`,
    RESET_PASSWORD_BY_ADMIN: (id: number | string) => `/api/users/${id}/password`,
  },
  LENDING: {
    GET_ALL_LENDINGS: "/api/lendings",
    GET_ALL_LENDING_REQUESTS: "/api/lendings/requests",
    GET_LENDING_REQUESTS_BY_MEMBER_ID: (member_id: number | string) =>
      `/api/lendings/requests/member/${member_id}`,
    CREATE_LENDING_REQUEST: "/api/lendings/request",
    GET_LENDING_BY_ID: (id: number | string) => `/api/lendings/${id}`,
    GET_LENDING_REQUEST_BY_ID: (id: number | string) =>
      `/api/lendings/request/${id}`,
    CONFIRM_LENDING_REQUEST: (id: number | string) =>
      `/api/lendings/confirm/${id}`,
    REJECT_LENDING_REQUEST: (id: number | string) =>
      `/api/lendings/reject/${id}`,
    CANCEL_LENDING_REQUEST: (id: number | string) =>
      `/api/lendings/cancel/${id}`,
    CHECKIN_BOOK: "/api/lendings/checkin",
    GET_OVERDUE_LENDINGS: "/api/lendings/overdue",
    SEND_OVERDUE_REMINDER: (id: number | string) =>
      `/api/lendings/${id}/send-reminder`,
  },
  PAYMENT: {
    INITIATE: "/api/payment/initiate",
    VERIFY: "/api/payment/verify",
    GET_STATUS: (id: number | string) => `/api/payment/status/${id}`,
    BANK_INFO: "/api/payment/bank-info",
  },
  BALANCE: {
    TOP_UP: "/api/balance/top-up",
    GET_BALANCE: (member_id: number | string) => `/api/balance/${member_id}`,
    PAY_FINE: "/api/balance/pay-fine",
    TOP_UP_STATUS: (request_id: string) =>
      `/api/balance/top-up-status/${request_id}`,
  },
  CART: {
    GET: "/api/cart",
    UPDATE: "/api/cart",
    ADD: "/api/cart/add",
    REMOVE: (bookId: number | string) => `/api/cart/${bookId}`,
    CLEAR: "/api/cart",
  },
  NOTIFICATIONS: {
    GET_ALL: "/api/notifications",
    GET_UNREAD_COUNT: "/api/notifications/unread-count",
    GET_BY_ID: (id: number | string) => `/api/notifications/${id}`,
    MARK_AS_READ: (id: number | string) => `/api/notifications/${id}/read`,
    MARK_ALL_AS_READ: "/api/notifications/mark-all-read",
  },
  RACKS: {
    GET_ALL: "/api/racks",
    CREATE_RACK: "/api/racks",
    GET_RACK_BY_ID: (id: string) => `/api/racks/${id}`,
    UPDATE_RACK: (id: string) => `/api/racks/${id}`,
    DELETE_RACK: (id: string) => `/api/racks/${id}`,
  },
  BOOK_ITEMS: {
    GET_ALL: "/api/book-items",
    GET_BY_BOOK_ID: (bookId: string) => `/api/book-items/book/${bookId}`,
    GET_BY_BARCODE: (barcode: string) => `/api/book-items/${barcode}`,
    CREATE: "/api/book-items",
    UPDATE: (barcode: string) => `/api/book-items/${barcode}`,
    DELETE: (barcode: string) => `/api/book-items/${barcode}`,
  },
  REVIEWS: {
    GET_BY_BOOK: (bookId: string) => `/api/reviews/book/${bookId}`,
    GET_USER_REVIEWS: "/api/reviews/user",
    CHECK_USER_REVIEW: (bookId: string) => `/api/reviews/book/${bookId}/user`,
    CREATE: "/api/reviews",
    UPDATE: (id: string) => `/api/reviews/${id}`,
    DELETE: (id: string) => `/api/reviews/${id}`,
  },
};
