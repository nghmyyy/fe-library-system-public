import { configureStore } from "@reduxjs/toolkit";
import authSlice from "../features/auth/slice/authSlice";
import accountSlice from "../features/account/slice/accountSlice";
export const store = configureStore({
  reducer: { auth: authSlice, account: accountSlice },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
