import { configureStore } from "@reduxjs/toolkit";
import authSlice from "../features/auth/slice/authSlice";
import accountSlice from "../features/account/slice/accountSlice";
import userSlice from "../features/user/slice/users.slice";
import bookSlice from "../features/books/slice/booksSlice";
export const store = configureStore({
  reducer: {
    auth: authSlice,
    account: accountSlice,
    user: userSlice,
    books: bookSlice,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
