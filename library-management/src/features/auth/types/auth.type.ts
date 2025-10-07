export type LoginRequest = {
  email: string;
  password: string;
};

export type LoginResponse = {
  message: string;
  token: string;
  user: {
    id: number;
    username: string;
    email: string;
    role: string;
  };
};

export type RegisterRequest = {
  username: string;
  email: string;
  password: string;
  role?: string;
};

export type RegisterResponse = {
  message: string;
  user?: {
    id: number;
    username: string;
    email: string;
    role: string;
  };
};
