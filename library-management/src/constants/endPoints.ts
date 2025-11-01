export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: "/api/auth/login",
    REGISTER: "/api/auth/register",
  },
  ACCOUNT: {
    GET_USER_BY_ID: (id: number | string) => `/api/accounts/${id}`,
    UPDATE_USER_INFO: (id: number | string) => `/api/accounts/${id}`,
  },
  MEMBERS: {
    GET_MEMBERS: "/api/members",
    GET_MEMBER_BY_ID: (id: number | string) => `/api/members/${id}`,
    CREATE_MEMBER: "/api/members",
    UPDATE_MEMBER: (id: number | string) => `/api/members/${id}`,
    DELETE_MEMBER: (id: number | string) => `/api/members/${id}`,
  },
};
