import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  RefreshTokenRequest,
  RefreshTokenResponse,
  ResetPasswordRequest,
  UserProfileResponse,
} from "../types/auth.type";
import {
  autheticate,
  register,
  logout as logoutApi,
  refreshToken as refreshTokenApi,
  resetPassword as resetPasswordApi,
  uploadAvatar as uploadAvatarApi,
  getUserProfile as getUserProfileApi,
} from "../api/auth.api";

export type AuthState = {
  user: {
    id: number | string;
    username: string;
    email: string;
    role: string;
    avatar_url?: string | null;
  } | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  isRestoring: boolean;
  avatarUploading: boolean;
};

const initialState: AuthState = {
  user: null,
  token: null,
  refreshToken: null,
  isAuthenticated: false,
  loading: false,
  isRestoring: true,
  avatarUploading: false,
};

export const login = createAsyncThunk<LoginResponse, LoginRequest>(
  "auth/login",
  async (data) => {
    const res = await autheticate(data);
    return res;
  }
);

export const registerUser = createAsyncThunk<RegisterResponse, RegisterRequest>(
  "auth/register",
  async (data) => {
    const res = await register(data);
    return res;
  }
);

export const logoutUser = createAsyncThunk<void, void>(
  "auth/logout",
  async () => {
    await logoutApi();
  }
);

export const refreshUserToken = createAsyncThunk<
  RefreshTokenResponse,
  RefreshTokenRequest
>("auth/refreshToken", async (data) => {
  const res = await refreshTokenApi(data);
  return res;
});

export const resetUserPassword = createAsyncThunk<
  { message: string },
  ResetPasswordRequest
>("auth/resetPassword", async (data) => {
  const res = await resetPasswordApi(data);
  return res;
});

export const uploadUserAvatar = createAsyncThunk<
  { message: string; avatar_url: string },
  File
>("auth/uploadAvatar", async (file) => {
  const res = await uploadAvatarApi(file);
  return res;
});

export const fetchUserProfile = createAsyncThunk<UserProfileResponse, void>(
  "auth/fetchProfile",
  async () => {
    const res = await getUserProfileApi();
    return res;
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout(state) {
      state.user = null;
      state.token = null;
      state.refreshToken = null;
      state.isAuthenticated = false;
      // Xóa localStorage nếu cần
      if (typeof window !== "undefined") {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        localStorage.removeItem("user");
      }
    },
    restoreAuth(state) {
      if (typeof window !== "undefined") {
        const token = localStorage.getItem("accessToken");
        const refreshToken = localStorage.getItem("refreshToken");
        const userStr = localStorage.getItem("user");
        if (token && userStr) {
          state.token = token;
          state.refreshToken = refreshToken;
          state.user = JSON.parse(userStr);
          state.isAuthenticated = true;
        }
      }
      state.isRestoring = false;
    },
    updateUserAvatar(state, action) {
      if (state.user) {
        state.user.avatar_url = action.payload;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Login
      .addCase(login.pending, (state) => {
        state.loading = true;
      })
      .addCase(login.fulfilled, (state, action) => {
        const data = action.payload;

        state.token = data.token;
        state.refreshToken = data.refreshToken;
        state.user = data.user;
        state.isAuthenticated = true;
        state.loading = false;

        if (typeof window !== "undefined") {
          localStorage.setItem("accessToken", data.token);
          localStorage.setItem("refreshToken", data.refreshToken);
          localStorage.setItem("user", JSON.stringify(data.user));
        }
      })
      .addCase(login.rejected, (state) => {
        state.loading = false;
        state.isAuthenticated = false;
      })
      // Register
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(registerUser.fulfilled, (state) => {
        state.loading = false;
        state.isAuthenticated = false;
      })
      .addCase(registerUser.rejected, (state) => {
        state.loading = false;
        state.isAuthenticated = false;
      })
      // Logout
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.token = null;
        state.refreshToken = null;
        state.isAuthenticated = false;
        if (typeof window !== "undefined") {
          localStorage.removeItem("accessToken");
          localStorage.removeItem("refreshToken");
          localStorage.removeItem("user");
        }
      })
      // Refresh Token
      .addCase(refreshUserToken.fulfilled, (state, action) => {
        state.token = action.payload.token;
        if (typeof window !== "undefined") {
          localStorage.setItem("accessToken", action.payload.token);
        }
      })
      .addCase(refreshUserToken.rejected, (state) => {
        state.user = null;
        state.token = null;
        state.refreshToken = null;
        state.isAuthenticated = false;
        if (typeof window !== "undefined") {
          localStorage.removeItem("accessToken");
          localStorage.removeItem("refreshToken");
          localStorage.removeItem("user");
        }
      })
      // Upload Avatar
      .addCase(uploadUserAvatar.pending, (state) => {
        state.avatarUploading = true;
      })
      .addCase(uploadUserAvatar.fulfilled, (state, action) => {
        state.avatarUploading = false;
        if (state.user) {
          state.user.avatar_url = action.payload.avatar_url;
          // Update localStorage
          if (typeof window !== "undefined") {
            localStorage.setItem("user", JSON.stringify(state.user));
          }
        }
      })
      .addCase(uploadUserAvatar.rejected, (state) => {
        state.avatarUploading = false;
      })
      // Fetch User Profile
      .addCase(fetchUserProfile.fulfilled, (state, action) => {
        state.user = action.payload.user;
        if (typeof window !== "undefined") {
          localStorage.setItem("user", JSON.stringify(action.payload.user));
        }
      });
  },
});

export const { logout, restoreAuth, updateUserAvatar } = authSlice.actions;
export default authSlice.reducer;
