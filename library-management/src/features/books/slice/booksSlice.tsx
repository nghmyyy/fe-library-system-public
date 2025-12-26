import { createAsyncThunk, createSlice, isAnyOf } from "@reduxjs/toolkit";
import type {
  Book,
  BookAvailabilityResponse,
  BookAvailabilitySummaryResponse,
  BooksRequestBody,
  UpdateBookRequestBody,
} from "../types/books.type";
import {
  createNewBook,
  deleteBookById,
  fetchAllBooks,
  fetchAvailableBooks,
  fetchBookAvailabilityById,
  fetchBookById,
  fetchBookPreviewByIdByPage,
  fetchCoverByBookId,
  fetchPdfByBookId,
  fetchRecommendations,
  patchBookById,
} from "../api/books.api";

type BookState = {
  books: Book[];
  recommendBooks: Book[];
  selectedBook: Book | null;
  availableBooksData: BookAvailabilitySummaryResponse | null;
  bookAvailability: BookAvailabilityResponse["book"] | null;
  bookPdfUrl: string | null;
  bookCoverUrl: string | null;
  bookPreview: { page: number; pdfUrl: string } | null;
  loading: boolean;
};

const initialState: BookState = {
  books: [],
  recommendBooks: [],
  selectedBook: null,
  availableBooksData: null,
  bookAvailability: null,
  bookPdfUrl: null,
  bookCoverUrl: null,
  bookPreview: null,
  loading: false,
};

// Fetch all books
export const getAllBooks = createAsyncThunk("books/fetchAll", async () => {
  const data = await fetchAllBooks();
  return data;
});

// Fetch book by ID
export const getBookById = createAsyncThunk(
  "books/fetchById",
  async (id: number | string) => {
    const data = await fetchBookById(id);
    return data;
  }
);

// Create new book - Updated to support FormData
export const addNewBook = createAsyncThunk(
  "books/create",
  async (book: BooksRequestBody | FormData) => {
    const data = await createNewBook(book);
    return data;
  }
);

// Update book by ID - Updated to support FormData
export const updateBookById = createAsyncThunk(
  "books/update",
  async ({
    id,
    data,
  }: {
    id: string | number;
    data: UpdateBookRequestBody | FormData;
  }) => {
    await patchBookById(id, data);
    const updatedBook = await fetchBookById(id);
    return updatedBook;
  }
);

// Delete book by ID
export const removeBookById = createAsyncThunk(
  "books/delete",
  async (id: number | string) => {
    await deleteBookById(id);
    return { id };
  }
);

// Fetch available books summary
export const getAvailableBooks = createAsyncThunk(
  "books/fetchAvailable",
  async () => {
    const data = await fetchAvailableBooks();
    return data;
  }
);

// Fetch book availability by ID
export const getBookAvailabilityById = createAsyncThunk(
  "books/fetchAvailabilityById",
  async (id: number | string) => {
    const data = await fetchBookAvailabilityById(id);
    return data;
  }
);

// Fetch PDF URL by book ID
export const getPdfByBookId = createAsyncThunk(
  "books/fetchPdf",
  async (id: number | string) => {
    const data = await fetchPdfByBookId(id);
    return data;
  }
);

// Fetch cover URL by book ID
export const getCoverByBookId = createAsyncThunk(
  "books/fetchCover",
  async (id: number | string) => {
    const data = await fetchCoverByBookId(id);
    return data;
  }
);

export const getBookPreviewByPage = createAsyncThunk(
  "books/fetchPreviewByPage",
  async ({ id, page }: { id: string | number; page: number }) => {
    const data = await fetchBookPreviewByIdByPage(id, page);
    return data;
  }
);

export const getRecommendBooks = createAsyncThunk(
  "book/fetchRecommendBooks",
  async (k?: number) => {
    const data = await fetchRecommendations(k);
    return data;
  }
);

const bookSlice = createSlice({
  name: "books",
  initialState,
  reducers: {
    clearSelectedBook: (state) => {
      state.selectedBook = null;
    },
    clearBookPdfUrl: (state) => {
      state.bookPdfUrl = null;
    },
    clearBookCoverUrl: (state) => {
      state.bookCoverUrl = null;
    },
    clearBookPreview: (state) => {
      state.bookPreview = null;
    },
    clearBookAvailability: (state) => {
      state.bookAvailability = null;
    },
    setBookPreview: (state, action) => {
      state.bookPreview = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getAllBooks.fulfilled, (state, action) => {
        if (action.payload?.books && Array.isArray(action.payload.books)) {
          state.books = action.payload.books;
        } else if (Array.isArray(action.payload)) {
          state.books = action.payload;
        } else {
          console.error("Unexpected API response format:", action.payload);
          state.books = [];
        }
      })
      .addCase(getBookById.fulfilled, (state, action) => {
        state.selectedBook = action.payload.book;
      })
      .addCase(addNewBook.fulfilled, (state, action) => {
        state.books.push(action.payload.book);
      })
      .addCase(updateBookById.fulfilled, (state, action) => {
        const updatedBook = action.payload.book;
        const index = state.books.findIndex((b) => b.id === updatedBook.id);
        if (index !== -1) {
          state.books[index] = updatedBook;
        }
        if (state.selectedBook?.id === updatedBook.id) {
          state.selectedBook = updatedBook;
        }

        //update Recommendations
        const recIndex = state.recommendBooks.findIndex(
          (b) => b.id === updatedBook.id
        );
        if (recIndex !== -1) {
          state.recommendBooks[recIndex] = updatedBook;
        }
      })
      .addCase(removeBookById.fulfilled, (state, action) => {
        state.books = state.books.filter(
          (b) => b.id !== action.payload.id.toString()
        );
        if (state.selectedBook?.id === action.payload.id.toString()) {
          state.selectedBook = null;
        }
        //update recommendations
        state.recommendBooks = state.recommendBooks.filter(
          (b) => b.id !== action.payload.id.toString()
        );
      })
      .addCase(getAvailableBooks.fulfilled, (state, action) => {
        state.availableBooksData = action.payload;
      })
      .addCase(getBookAvailabilityById.fulfilled, (state, action) => {
        state.bookAvailability = action.payload.book;
      })
      .addCase(getPdfByBookId.fulfilled, (state, action) => {
        state.bookPdfUrl = action.payload.pdf_url;
      })
      .addCase(getCoverByBookId.fulfilled, (state, action) => {
        state.bookCoverUrl = action.payload.cover_url;
      })
      .addCase(getBookPreviewByPage.fulfilled, (state, action) => {
        state.bookPreview = {
          page: action.payload.page,
          pdfUrl: action.payload.pdfUrl,
        };
      })
      .addCase(getRecommendBooks.fulfilled, (state, action) => {
        state.recommendBooks = action.payload.books;
      })
      .addMatcher(
        isAnyOf(
          getAllBooks.pending,
          getBookById.pending,
          addNewBook.pending,
          updateBookById.pending,
          removeBookById.pending,
          getAvailableBooks.pending,
          getBookAvailabilityById.pending,
          getPdfByBookId.pending,
          getCoverByBookId.pending,
          getBookPreviewByPage.pending,
          getRecommendBooks.pending
        ),
        (state) => {
          state.loading = true;
        }
      )
      .addMatcher(
        isAnyOf(
          getAllBooks.fulfilled,
          getBookById.fulfilled,
          addNewBook.fulfilled,
          updateBookById.fulfilled,
          removeBookById.fulfilled,
          getAvailableBooks.fulfilled,
          getBookAvailabilityById.fulfilled,
          getPdfByBookId.fulfilled,
          getCoverByBookId.fulfilled,
          getAllBooks.rejected,
          getBookById.rejected,
          addNewBook.rejected,
          updateBookById.rejected,
          removeBookById.rejected,
          getAvailableBooks.rejected,
          getBookAvailabilityById.rejected,
          getPdfByBookId.rejected,
          getCoverByBookId.rejected,
          getBookPreviewByPage.fulfilled,
          getBookPreviewByPage.rejected,
          getRecommendBooks.rejected,
          getRecommendBooks.fulfilled
        ),
        (state) => {
          state.loading = false;
        }
      );
  },
});

export const {
  clearSelectedBook,
  clearBookPdfUrl,
  clearBookCoverUrl,
  clearBookPreview,
  clearBookAvailability,
  setBookPreview,
} = bookSlice.actions;

export default bookSlice.reducer;
