import { useEffect, useState } from "react";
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
  Pagination,
} from "@mui/material";
import { Search as SearchIcon } from "@mui/icons-material";
import { useAppDispatch, useAppSelector } from "../../../store/hooks";
import { BookItems } from "./BookItems";
import type { Book } from "../types/books.type";
import { EBookStatus, EDialogMode, EUserRole } from "../../../constants/enum";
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
  eventSource?: string; // Source for analytics events
};

export const ListBook = ({
  userRole,
  showFilters = true,
  itemsPerPage = 12,
  containerMaxWidth = "xl",
  eventSource = "browse_all_books",
}: ListBookProps) => {
  const navigate = useNavigate();

  const dispatch = useAppDispatch();

  // React Query
  const { data: booksData, isLoading: queryLoading } = useBooks();
  const books = booksData?.books || [];
  const loading = queryLoading;
  const cartItems = useAppSelector((s) => s.bookCart?.items || []);

  const [showEditBookDialog, setShowEditBookDialog] = useState(false);
  const [selectedBookForEdit, setSelectedBookForEdit] = useState<Book | null>(
    null
  );

  const [showManageCopiesDialog, setShowManageCopiesDialog] = useState(false);
  const [selectedBookForCopies, setSelectedBookForCopies] = useState<Book | null>(
    null
  );

  // Real-time updates
  useEffect(() => {
    const cleanup = socketService.onBookUpdated(({ book_id }) => {
      console.log("Book updated in ListBook:", book_id);
      queryClient.invalidateQueries({ queryKey: ["books"] });
    });
    return cleanup;
  }, []);

  // Local state for filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("ALL");
  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);


  // Helper function to get availability status
  const getAvailabilityStatus = (book: Book) => {
    const available = book.available_copies || 0;
    const total = book.total_copies || 0;

    if (total === 0) return "NO_COPIES";
    if (available > 0) return "AVAILABLE";
    return "ALL_CHECKED_OUT";
  };

  // Filter books based on search and filters
  const filteredBooks =
    books?.filter((book: Book) => {
      const matchesSearch =
        book.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        book.author?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        book.isbn?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesGenre =
        selectedGenre === "ALL" || book.genre === selectedGenre;

      const bookStatus = getAvailabilityStatus(book);
      const matchesStatus =
        selectedStatus === "ALL" || bookStatus === selectedStatus;

      return matchesSearch && matchesGenre && matchesStatus;
    }) || [];

  // Pagination
  const totalPages = Math.ceil(filteredBooks.length / itemsPerPage);
  const paginatedBooks = filteredBooks.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Get unique genres from books
  const genres = books?.length
    ? ["ALL", ...new Set(books.map((book: Book) => book.genre).filter(Boolean))]
    : ["ALL"];

  // Event handlers
  const handleViewDetail = (book: Book) => {
    if (userRole === EUserRole.MEMBER) {
      logBookEvent({
        book_id: book.id,
        event_type: "click",
        source: eventSource,
      });
    }
    const lastPage =
      userRole === EUserRole.MEMBER ? "/app/" : "/app/manage-books";
    navigate(`/app/book/${book.id}/preview`, { state: { lastPage } });
  };

  const handleBorrow = async (book: Book) => {
    if (userRole === EUserRole.MEMBER) {
      logBookEvent({
        book_id: book.id,
        event_type: "click",
        source: eventSource,
      });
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
    } catch (error) {
      toast.error("Failed to add book to cart");
    }
  };

  const handleEditBook = (book: Book) => {
    setSelectedBookForEdit(book);
    setShowEditBookDialog(true);
  };

  const handleDeleteBook = async (book: Book) => {
    if (!window.confirm(`Are you sure you want to delete "${book.title}"?`)) {
      return;
    }
    try {
      await deleteBookById(book.id);
      toast.success("Book deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["books"] });
    } catch (error) {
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

  const handlePageChange = (
    _event: React.ChangeEvent<unknown>,
    page: number
  ) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedGenre("ALL");
    setSelectedStatus("ALL");
    setCurrentPage(1);
  };

  //log impression events when books are displayed
  useEffect(() => {
    if (userRole === EUserRole.MEMBER && paginatedBooks.length > 0) {
      paginatedBooks.forEach((book: Book, index: number) => {
        logBookEvent({
          book_id: book.id,
          event_type: "impression",
          position: (currentPage - 1) * itemsPerPage + index,
          source: eventSource,
        });
      });
    }
  }, [paginatedBooks, currentPage, userRole, itemsPerPage]);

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
                placeholder="Search by title, author, ISBN..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon
                        sx={{ fontSize: 28, color: "text.secondary" }}
                      />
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
                    sx={{
                      borderRadius: 2,
                      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                        borderColor: "var(--blue-500)",
                      },
                    }}
                  >
                    {genres.map((genre: string | unknown) => (
                      <MenuItem key={genre as string} value={genre as string}>
                        {genre === "ALL" ? "All Genres" : (genre as string)}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <FormControl sx={{ minWidth: 200 }}>
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={selectedStatus}
                    label="Status"
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    sx={{
                      borderRadius: 2,
                      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                        "&:hover": {
                          borderColor: "var(--blue-500)",
                          bgcolor: "var(--surface-hover)",
                        },
                      },
                    }}
                  >
                    <MenuItem value="ALL">All Status</MenuItem>
                    <MenuItem value="AVAILABLE">
                      {EBookStatus.AVAILABLE}
                    </MenuItem>
                    <MenuItem value="ALL_CHECKED_OUT">
                      {EBookStatus.ALL_CHECKED_OUT}
                    </MenuItem>
                    <MenuItem value="NO_COPIES">
                      {EBookStatus.NO_COPIES}
                    </MenuItem>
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
                    "&:hover": {
                      borderColor: "primary.main",
                      bgcolor: "action.hover",
                    },
                  }}
                >
                  🔄 Reset
                </Button>
              </Stack>

              {/* Active Filters Display */}
              {(searchQuery ||
                selectedGenre !== "ALL" ||
                selectedStatus !== "ALL") && (
                  <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
                    <Chip
                      label={`${filteredBooks.length} books`}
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
                    {selectedStatus !== "ALL" && (
                      <Chip
                        label={`Status: ${selectedStatus.replace(/_/g, " ")}`}
                        onDelete={() => setSelectedStatus("ALL")}
                        sx={{ fontWeight: 500 }}
                      />
                    )}
                  </Stack>
                )}
            </Stack>
          </Paper>
        )}

        {/* Loading State */}
        {loading && (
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

        {/* Empty State - No Books at All */}
        {!loading && (!books || books.length === 0) && (
          <Paper
            sx={{
              textAlign: "center",
              py: 8,
              px: 4,
              borderRadius: 3,
            }}
          >
            <Typography variant="h2" sx={{ fontSize: "5rem", mb: 2 }}>
              📚
            </Typography>
            <Typography variant="h5" fontWeight={600} gutterBottom>
              There are no books in the library yet.
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
              Please come back later or contact the administrator
            </Typography>
          </Paper>
        )}

        {/* Empty State - No Search Results */}
        {!loading &&
          books &&
          books.length > 0 &&
          paginatedBooks.length === 0 && (
            <Paper
              sx={{
                textAlign: "center",
                py: 8,
                px: 4,
                borderRadius: 3,
              }}
            >
              <Typography variant="h2" sx={{ fontSize: "5rem", mb: 2 }}>
                🔍
              </Typography>
              <Typography variant="h5" fontWeight={600} gutterBottom>
                Book not found
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                Try changing your search filters or keywords
              </Typography>
              <Button
                variant="contained"
                onClick={handleResetFilters}
                sx={{
                  bgcolor: "var(--blue-500)",
                  fontWeight: 600,
                  textTransform: "none",
                  "&:hover": {
                    bgcolor: "var(--blue-600)",
                  },
                }}
              >
                Reset filter
              </Button>
            </Paper>
          )}

        {/* Books Grid */}
        {!loading && paginatedBooks.length > 0 && (
          <>
            <Box
              sx={{
                display: "flex",
                flexWrap: "wrap",
                gap: 3,
                mb: 4,
              }}
            >
              {paginatedBooks.map((book: Book) => (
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

            {/* Pagination */}
            {totalPages > 1 && (
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  mt: 6,
                }}
              >
                <Pagination
                  count={totalPages}
                  page={currentPage}
                  onChange={handlePageChange}
                  color="primary"
                  size="large"
                  showFirstButton
                  showLastButton
                  sx={{
                    "& .MuiPaginationItem-root": {
                      fontWeight: 600,
                      "&.Mui-selected": {
                        bgcolor: "var(--blue-500)",
                        "&:hover": {
                          bgcolor: "var(--blue-600)",
                        },
                      },
                    },
                  }}
                />
              </Box>
            )}

            {/* Results Info */}
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                mt: 2,
              }}
            >
              <Typography variant="body2" color="text.secondary">
                Display{" "}
                <strong>
                  {(currentPage - 1) * itemsPerPage + 1} -{" "}
                  {Math.min(currentPage * itemsPerPage, filteredBooks.length)}
                </strong>{" "}
                in <strong>{filteredBooks.length}</strong> books
              </Typography>
            </Box>
          </>
        )}
      </Container>

      {/* Edit Book Dialog - Only for Admin/Librarian */}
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
