export type LoginRequest = {
  username: string;
  password: string;
  expiresInMins: number;
};

export type LoginResponse = {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  gender: string;
  img: string;
  accessToken: string;
  refreshToken: string;
};
