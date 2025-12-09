import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { type Book } from "../types/books.type";
interface BookCartState {
  items: Book[];
}

const initialState: BookCartState = {
  items: [],
};

const bookCartSlice = createSlice({
  name: "bookCart",
  initialState,
  reducers: {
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
});
export const { addToCart, removeFromCart, clearCart } = bookCartSlice.actions;
export default bookCartSlice.reducer;
