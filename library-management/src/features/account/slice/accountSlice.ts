import { createAsyncThunk, createSlice, isAnyOf } from "@reduxjs/toolkit";
import {
  type AccountUpdateRequest,
  type AccountResponse,
} from "../types/account.type";
import { fetchAccountById, updateAccountById } from "../api/account.api";

export type AccountState = {
  account: AccountResponse["account"] | null;
  loading: boolean;
};

const initialState: AccountState = {
  account: null,
  loading: false,
};

export const getAccountById = createAsyncThunk<
  AccountResponse,
  number | string
>("account/getById", async (id) => {
  const res = await fetchAccountById(id);
  console.log("redux call");
  console.log(res);
  return res;
});

export const updateAccount = createAsyncThunk<
  { message: string },
  { id: string | number; data: AccountUpdateRequest }
>("account/update", async ({ id, data }) => {
  const res = await updateAccountById(id, data);
  return res;
});

const accountSlice = createSlice({
  name: "account",
  initialState,
  reducers: {
    clearAccount(state) {
      state.account = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getAccountById.fulfilled, (state, action) => {
        state.account = action.payload.account;
      })
      .addMatcher(
        isAnyOf(getAccountById.pending, updateAccount.pending),
        (state) => {
          state.loading = true;
        }
      )
      .addMatcher(
        isAnyOf(
          getAccountById.fulfilled,
          getAccountById.rejected,
          updateAccount.fulfilled,
          updateAccount.rejected
        ),
        (state) => {
          state.loading = false;
        }
      );
  },
});

export const { clearAccount } = accountSlice.actions;
export default accountSlice.reducer;
