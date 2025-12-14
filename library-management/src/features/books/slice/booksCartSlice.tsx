import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import { type Book } from "../types/books.type";
import * as cartApi from "../api/cart.api";
import { login, logout } from "../../auth/slice/authSlice";

interface BookCartState {
  items: Book[];
  loading: boolean;
  syncing: boolean;
}

const initialState: BookCartState = {
  items: [],
  loading: false,
  syncing: false,
};

// Async thunks for backend sync
export const fetchCart = createAsyncThunk("bookCart/fetchCart", async (_, { rejectWithValue }) => {
  try {
    console.log("[CART] Fetching cart from backend...");
    const response = await cartApi.getCart();
    console.log("[CART] Cart fetched successfully:", response.items.length, "items");
    return response.items;
  } catch (error: any) {
    console.error("[CART] Failed to fetch cart:", error);
    return rejectWithValue(error.response?.data || error.message);
  }
});

export const syncAddToCart = createAsyncThunk(
  "bookCart/syncAddToCart",
  async (book: Book) => {
    const response = await cartApi.addToCartApi(book);
    return response.items;
  }
);

export const syncRemoveFromCart = createAsyncThunk(
  "bookCart/syncRemoveFromCart",
  async (book: Book) => {
    const response = await cartApi.removeFromCartApi(book.id);
    return response.items;
  }
);

export const syncClearCart = createAsyncThunk("bookCart/syncClearCart", async () => {
  const response = await cartApi.clearCartApi();
  return response.items;
});

const bookCartSlice = createSlice({
  name: "bookCart",
  initialState,
  reducers: {
    // Local-only actions (for optimistic updates)
    addToCart: (state, action: PayloadAction<Book>) => {
      const existingBook = state.items.find(
        (item) => item.id === action.payload.id
      );
      if (!existingBook) {
        state.items.push(action.payload);
      }
    },
    removeFromCart: (state, action: PayloadAction<Book>) => {
      state.items = state.items.filter((i) => i.id !== action.payload.id);
    },
    clearCart: (state) => {
      state.items = [];
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch cart
      .addCase(fetchCart.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.items = action.payload;
        state.loading = false;
      })
      .addCase(fetchCart.rejected, (state) => {
        state.loading = false;
      })

      // Sync add to cart
      .addCase(syncAddToCart.pending, (state) => {
        state.syncing = true;
      })
      .addCase(syncAddToCart.fulfilled, (state, action) => {
        state.items = action.payload;
        state.syncing = false;
      })
      .addCase(syncAddToCart.rejected, (state) => {
        state.syncing = false;
      })

      // Sync remove from cart
      .addCase(syncRemoveFromCart.pending, (state) => {
        state.syncing = true;
      })
      .addCase(syncRemoveFromCart.fulfilled, (state, action) => {
        state.items = action.payload;
        state.syncing = false;
      })
      .addCase(syncRemoveFromCart.rejected, (state) => {
        state.syncing = false;
      })

      // Sync clear cart
      .addCase(syncClearCart.pending, (state) => {
        state.syncing = true;
      })
      .addCase(syncClearCart.fulfilled, (state, action) => {
        state.items = action.payload;
        state.syncing = false;
      })
      .addCase(syncClearCart.rejected, (state) => {
        state.syncing = false;
      })

      // Listen to login success - fetch user's cart
      .addCase(login.fulfilled, (state, action) => {
        // Only fetch cart if login is complete (not 2FA pending)
        if (action.payload.token && action.payload.user) {
          // Cart will be fetched by a separate fetchCart dispatch
          // We just clear the local state here to prepare for the new user's cart
          state.items = [];
        }
      })

      // Listen to logout - clear local cart (backend cart remains intact)
      .addCase(logout, (state) => {
        state.items = [];
        state.loading = false;
        state.syncing = false;
      });
  },
});

export const { addToCart, removeFromCart, clearCart } = bookCartSlice.actions;
export default bookCartSlice.reducer;
