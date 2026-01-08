import { useEffect, useState, useMemo } from "react";
import {
  Box,
  Container,
  Typography,
  TextField,
  InputAdornment,
  Paper,
  Stack,
  Chip,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Button,
  CircularProgress,
} from "@mui/material";
import { Search as SearchIcon } from "@mui/icons-material";
import { useAppDispatch, useAppSelector } from "../../../store/hooks";
import { BookItems } from "./BookItems";
import type { Book, BookFilters } from "../types/books.type";
import { EDialogMode, EUserRole } from "../../../constants/enum";
import { EditBookDialog } from "./EditBookDialog";
import { ManageCopiesDialog } from "./ManageCopiesDialog";
import { useNavigate } from "react-router";
import { toast } from "react-toastify";
import { syncAddToCart } from "../slice/booksCartSlice";
import { logBookEvent } from "../../../services/events.service";
import { useBooks } from "../api/books.hooks";
import { deleteBookById } from "../api/books.api";
import { socketService } from "../../../services/socket.service";
import { queryClient } from "../../../lib/react-query";

type ListBookProps = {
  userRole: EUserRole;
  showFilters?: boolean;
  itemsPerPage?: number;
  containerMaxWidth?: "xs" | "sm" | "md" | "lg" | "xl" | false;
  eventSource?: string;
};

export const ListBook = ({
  userRole,
  showFilters = true,
  itemsPerPage = 24,
  containerMaxWidth = "xl",
  eventSource = "browse_all_books",
}: ListBookProps) => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const cartItems = useAppSelector((s) => s.bookCart?.items || []);

  // Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("ALL");

  // Cursor-based pagination state
  const [allBooks, setAllBooks] = useState<Book[]>([]);
  const [cursor, setCursor] = useState<string | undefined>(undefined);
  const [hasMore, setHasMore] = useState(true);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Reset books when filters change
  useEffect(() => {
    setAllBooks([]);
    setCursor(undefined);
    setHasMore(true);
  }, [selectedGenre, debouncedSearch]);

  // Build filters for API call
  const filters: BookFilters = useMemo(() => ({
    limit: itemsPerPage,
    cursor,
    search: debouncedSearch || undefined,
    genre: selectedGenre !== "ALL" ? selectedGenre : undefined,
  }), [cursor, itemsPerPage, debouncedSearch, selectedGenre]);

  // React Query
  const { data: booksData, isLoading: loading, isFetching } = useBooks(filters);
  const genres = booksData?.genres || [];

  // Append new books when data arrives
  useEffect(() => {
    if (booksData?.books && booksData.books.length > 0) {
      if (!cursor) {
        setAllBooks(booksData.books);
      } else {
        setAllBooks((prev) => [...prev, ...booksData.books]);
      }
      setHasMore(booksData.pagination?.hasMore ?? false);
    } else if (booksData && !cursor) {
      setAllBooks([]);
      setHasMore(false);
    }
  }, [booksData]);

  const handleLoadMore = () => {
    if (booksData?.pagination?.nextCursor) {
      setCursor(booksData.pagination.nextCursor);
    }
  };

  // Dialog state
  const [showEditBookDialog, setShowEditBookDialog] = useState(false);
  const [selectedBookForEdit, setSelectedBookForEdit] = useState<Book | null>(null);
  const [showManageCopiesDialog, setShowManageCopiesDialog] = useState(false);
  const [selectedBookForCopies, setSelectedBookForCopies] = useState<Book | null>(null);

  // Real-time updates
  useEffect(() => {
    const cleanup = socketService.onBookUpdated(({ book_id }) => {
      console.log("Book updated in ListBook:", book_id);
      queryClient.invalidateQueries({ queryKey: ["books"] });
    });
    return cleanup;
  }, []);

  // Event handlers
  const handleViewDetail = (book: Book) => {
    if (userRole === EUserRole.MEMBER) {
      logBookEvent({ book_id: book.id, event_type: "click", source: eventSource });
    }
    const lastPage = userRole === EUserRole.MEMBER ? "/app/" : "/app/manage-books";
    navigate(`/app/book/${book.id}/preview`, { state: { lastPage } });
  };

  const handleBorrow = async (book: Book) => {
    if (userRole === EUserRole.MEMBER) {
      logBookEvent({ book_id: book.id, event_type: "click", source: eventSource });
    }
    const isInCart = cartItems.some((item) => item.id === book.id);
    if (isInCart) {
      toast.info("This book is already in your borrowing basket.");
      return;
    }
    if (!book.available_copies || book.available_copies < 0) {
      toast.error("This book is currently out of stock!");
      return;
    }
    try {
      await dispatch(syncAddToCart(book)).unwrap();
      toast.success("Book added to cart!");
    } catch {
      toast.error("Failed to add book to cart");
    }
  };

  const handleEditBook = (book: Book) => {
    setSelectedBookForEdit(book);
    setShowEditBookDialog(true);
  };

  const handleDeleteBook = async (book: Book) => {
    if (!window.confirm(`Are you sure you want to delete "${book.title}"?`)) return;
    try {
      await deleteBookById(book.id);
      toast.success("Book deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["books"] });
    } catch {
      toast.error("Failed to delete book");
    }
  };

  const handleManageCopies = (book: Book) => {
    setSelectedBookForCopies(book);
    setShowManageCopiesDialog(true);
  };

  const handleUpdateBook = () => {
    queryClient.invalidateQueries({ queryKey: ["books"] });
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedGenre("ALL");
  };

  // Log impression events
  useEffect(() => {
    if (userRole === EUserRole.MEMBER && allBooks.length > 0) {
      allBooks.forEach((book: Book, index: number) => {
        logBookEvent({
          book_id: book.id,
          event_type: "impression",
          position: index,
          source: eventSource,
        });
      });
    }
  }, [allBooks, userRole, eventSource]);

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "var(--bg-secondary)", py: 4 }}>
      <Container maxWidth={containerMaxWidth}>
        {/* Search & Filters Section */}
        {showFilters && (
          <Paper
            elevation={2}
            sx={{
              p: 3,
              borderRadius: 3,
              mb: 3,
              mt: -2,
              position: "relative",
              zIndex: 10,
              bgcolor: "var(--surface)",
              color: "var(--text-primary)",
            }}
          >
            <Stack spacing={2}>
              {/* Search Bar */}
              <TextField
                fullWidth
                placeholder="Search by title, author..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ fontSize: 28, color: "text.secondary" }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                    fontSize: "1rem",
                    "&.Mui-focused fieldset": {
                      borderColor: "var(--blue-500)",
                      borderWidth: 2,
                    },
                  },
                }}
              />

              {/* Filters */}
              <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                <FormControl sx={{ minWidth: 200 }}>
                  <InputLabel>Genre</InputLabel>
                  <Select
                    value={selectedGenre}
                    label="Genre"
                    onChange={(e) => setSelectedGenre(e.target.value)}
                    sx={{ borderRadius: 2 }}
                  >
                    <MenuItem value="ALL">All Genres</MenuItem>
                    {genres.map((genre: string) => (
                      <MenuItem key={genre} value={genre}>
                        {genre}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <Button
                  variant="outlined"
                  onClick={handleResetFilters}
                  sx={{
                    borderRadius: 2,
                    color: "text.secondary",
                    fontWeight: 600,
                    textTransform: "none",
                    px: 3,
                  }}
                >
                  🔄 Reset
                </Button>
              </Stack>

              {/* Active Filters Display */}
              {(searchQuery || selectedGenre !== "ALL") && (
                <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
                  <Chip
                    label={`${allBooks.length} books loaded`}
                    color="primary"
                    sx={{ fontWeight: 600 }}
                  />
                  {searchQuery && (
                    <Chip
                      label={`Searching: "${searchQuery}"`}
                      onDelete={() => setSearchQuery("")}
                      sx={{ fontWeight: 500 }}
                    />
                  )}
                  {selectedGenre !== "ALL" && (
                    <Chip
                      label={`Genre: ${selectedGenre}`}
                      onDelete={() => setSelectedGenre("ALL")}
                      sx={{ fontWeight: 500 }}
                    />
                  )}
                </Stack>
              )}
            </Stack>
          </Paper>
        )}

        {/* Loading State (initial) */}
        {loading && allBooks.length === 0 && (
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              minHeight: "400px",
            }}
          >
            <CircularProgress size={60} sx={{ color: "var(--blue-500)" }} />
          </Box>
        )}

        {/* Empty State */}
        {!loading && allBooks.length === 0 && (
          <Paper sx={{ textAlign: "center", py: 8, px: 4, borderRadius: 3 }}>
            <Typography variant="h2" sx={{ fontSize: "5rem", mb: 2 }}>
              📚
            </Typography>
            <Typography variant="h5" fontWeight={600} gutterBottom>
              {debouncedSearch || selectedGenre !== "ALL"
                ? "No books found"
                : "No books in the library yet"}
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
              {debouncedSearch || selectedGenre !== "ALL"
                ? "Try changing your search or filters"
                : "Please come back later"}
            </Typography>
            {(debouncedSearch || selectedGenre !== "ALL") && (
              <Button
                variant="contained"
                onClick={handleResetFilters}
                sx={{ bgcolor: "var(--blue-500)", fontWeight: 600, textTransform: "none" }}
              >
                Reset filters
              </Button>
            )}
          </Paper>
        )}

        {/* Books Grid */}
        {allBooks.length > 0 && (
          <>
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3, mb: 4 }}>
              {allBooks.map((book: Book) => (
                <Box
                  key={book.id}
                  sx={{
                    width: {
                      xs: "100%",
                      sm: "calc(50% - 12px)",
                      md: "calc(33.333% - 16px)",
                      lg: "calc(25% - 18px)",
                    },
                  }}
                >
                  <BookItems
                    book={book}
                    role={userRole}
                    onViewDetail={handleViewDetail}
                    onBorrow={handleBorrow}
                    onEditBook={handleEditBook}
                    onDelete={handleDeleteBook}
                    onManageCopies={handleManageCopies}
                  />
                </Box>
              ))}
            </Box>

            {/* Load More Button */}
            {hasMore && (
              <Box sx={{ display: "flex", justifyContent: "center", mt: 4, mb: 2 }}>
                <Button
                  variant="contained"
                  size="large"
                  onClick={handleLoadMore}
                  disabled={isFetching}
                  sx={{
                    bgcolor: "var(--blue-500)",
                    fontWeight: 600,
                    textTransform: "none",
                    px: 6,
                    py: 1.5,
                    "&:hover": { bgcolor: "var(--blue-600)" },
                  }}
                >
                  {isFetching ? (
                    <CircularProgress size={24} color="inherit" />
                  ) : (
                    "Load More Books"
                  )}
                </Button>
              </Box>
            )}

            {/* Results Info */}
            <Box sx={{ display: "flex", justifyContent: "center", mt: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Showing <strong>{allBooks.length}</strong> books
                {hasMore && " • More available"}
              </Typography>
            </Box>
          </>
        )}
      </Container>

      {/* Edit Book Dialog */}
      {showEditBookDialog && selectedBookForEdit && (
        <EditBookDialog
          open={showEditBookDialog}
          onClose={() => {
            setShowEditBookDialog(false);
            setSelectedBookForEdit(null);
          }}
          mode={EDialogMode.EDIT}
          bookData={selectedBookForEdit}
        />
      )}

      {/* Manage Copies Dialog */}
      {showManageCopiesDialog && selectedBookForCopies && (
        <ManageCopiesDialog
          open={showManageCopiesDialog}
          onClose={() => {
            setShowManageCopiesDialog(false);
            setSelectedBookForCopies(null);
          }}
          book={selectedBookForCopies}
          onUpdateBook={handleUpdateBook}
        />
      )}
    </Box>
  );
};
