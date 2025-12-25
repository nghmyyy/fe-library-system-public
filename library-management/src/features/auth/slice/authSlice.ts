import { createAsyncThunk, createSlice, isAnyOf } from "@reduxjs/toolkit";
import {
  type LoginRequest,
  type LoginResponse,
  type RegisterRequest,
  type RegisterResponse,
  type RefreshTokenRequest,
  type RefreshTokenResponse,
  type ResetPasswordRequest,
  type UserProfileResponse,
  type SetupEmailResponse,
  type SetupEmailRequest,
} from "../types/auth.type";
import {
  autheticate,
  register,
  logout as logoutApi,
  refreshToken as refreshTokenApi,
  resetPassword as resetPasswordApi,
  uploadAvatar as uploadAvatarApi,
  getUserProfile as getUserProfileApi,
  setupEmail as setupEmailApi,
} from "../api/auth.api";

export type AuthState = {
  user: {
    id: number | string;
    username: string;
    email: string;
    role: string;
    avatar_url?: string | undefined;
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
  async (data, { rejectWithValue }) => {
    try {
      const res = await autheticate(data);
      return res;
    } catch (error) {
      return rejectWithValue(error);
    }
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

export const setupUserEmail = createAsyncThunk<
  SetupEmailResponse,
  SetupEmailRequest
>("auth/setupEmail", async (data) => {
  const res = await setupEmailApi(data);
  return res;
});

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout(state) {
      state.user = null;
      state.token = null;
      state.refreshToken = null;
      state.isAuthenticated = false;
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
      .addCase(login.fulfilled, (state, action) => {
        const data = action.payload;

        // Only update auth state if login is complete (not 2FA pending)
        // When 2FA is required, token and user will be undefined
        if (data.token && data.user) {
          state.token = data.token;
          state.refreshToken = data.refreshToken ?? null;
          state.user = {
            id: data.user.id,
            username: data.user.username,
            email: data.user.email,
            role: data.user.role,
            avatar_url: data.user.avatar_url ?? undefined,
          };

          state.isAuthenticated = true;

          if (typeof window !== "undefined") {
            localStorage.setItem("accessToken", data.token);
            if (data.refreshToken) {
              localStorage.setItem("refreshToken", data.refreshToken);
            }
            localStorage.setItem("user", JSON.stringify(data.user));
          }
        }
        // If requires_2fa is true, don't update auth state
        // The Login component will handle the 2FA flow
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
      .addCase(uploadUserAvatar.fulfilled, (state, action) => {
        if (state.user) {
          state.user.avatar_url = action.payload.avatar_url;
          if (typeof window !== "undefined") {
            localStorage.setItem("user", JSON.stringify(state.user));
          }
        }
      })
      // Fetch User Profile
      .addCase(fetchUserProfile.fulfilled, (state, action) => {
        state.user = {
          ...action.payload.user,
          avatar_url: action.payload.user.avatar_url ?? undefined,
        };

        if (typeof window !== "undefined") {
          localStorage.setItem("user", JSON.stringify(action.payload.user));
        }
      });

    // ========== LOADING STATES ==========
    builder
      .addMatcher(
        isAnyOf(login.pending, registerUser.pending, setupUserEmail.pending),
        (state) => {
          state.loading = true;
        }
      )
      .addMatcher(
        isAnyOf(
          login.fulfilled,
          login.rejected,
          registerUser.fulfilled,
          registerUser.rejected,
          setupUserEmail.fulfilled,
          setupUserEmail.rejected
        ),
        (state) => {
          state.loading = false;
        }
      )
      .addMatcher(isAnyOf(uploadUserAvatar.pending), (state) => {
        state.avatarUploading = true;
      })
      .addMatcher(
        isAnyOf(uploadUserAvatar.fulfilled, uploadUserAvatar.rejected),
        (state) => {
          state.avatarUploading = false;
        }
      );
  },
});

export const { logout, restoreAuth, updateUserAvatar } = authSlice.actions;
export default authSlice.reducer;
