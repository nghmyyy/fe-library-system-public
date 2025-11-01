import { configureStore } from "@reduxjs/toolkit";
import authSlice from "../features/auth/slice/authSlice";
import accountSlice from "../features/account/slice/accountSlice";
import userSlice from "../features/user/slice/users.slice";
export const store = configureStore({
  reducer: { auth: authSlice, account: accountSlice, user: userSlice },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
