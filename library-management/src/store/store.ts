import { configureStore } from "@reduxjs/toolkit";
import authSlice from "../features/auth/slice/authSlice";
import accountSlice from "../features/account/slice/accountSlice";
import userSlice from "../features/user/slice/users.slice";
import bookSlice from "../features/books/slice/booksSlice";
import bookCartSlice from "../features/books/slice/booksCartSlice";
import lendingSlice from "../features/lendings/slice/lendingSlice";
import notificationSlice from "../features/notifications/slice/notificationSlice";
import storage from "redux-persist/lib/storage";
import { persistReducer, persistStore } from "redux-persist";
import { combineReducers } from "redux";
import racksSlice from "../features/racks/slice/racks.slice";

const rootReducer = combineReducers({
  auth: authSlice,
  account: accountSlice,
  user: userSlice,
  books: bookSlice,
  bookCart: bookCartSlice,
  lendings: lendingSlice,
  notifications: notificationSlice,
  racks: racksSlice,
});

const persistConfig = {
  key: "root",
  storage,
  whitelist: ["auth", "bookCart"],
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ serializableCheck: false }),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
