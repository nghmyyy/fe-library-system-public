import {
  Box,
  Typography,
  Paper,
  Button,
  Dialog,
  DialogTitle,
  DialogContentText,
  DialogActions,
  CircularProgress,
  DialogContent,
  Container,
  Chip,
  TextField,
  InputAdornment,
  Stack,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Tooltip,
} from "@mui/material";
import { useAppDispatch, useAppSelector } from "../../../store/hooks";
import DeleteIcon from "@mui/icons-material/Delete";
import SearchIcon from "@mui/icons-material/Search";
import FilterListIcon from "@mui/icons-material/FilterList";
import { useState, useMemo } from "react";
import { type Book } from "../types/books.type";
import { removeBookById } from "../slice/booksSlice";
import { toast } from "react-toastify";
import { List, AutoSizer } from "react-virtualized";
import "react-virtualized/styles.css";

export const DeleteBook = () => {
  const dispatch = useAppDispatch();
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const books = useAppSelector((s) => s.books.books);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const loading = useAppSelector((s) => s.books.loading);

  // Filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [genreFilter, setGenreFilter] = useState("all");

  // Get unique genres
  const genres = useMemo(() => {
    const uniqueGenres = Array.from(new Set(books.map((book) => book.genre)));
    return ["all", ...uniqueGenres];
  }, [books]);

  // Filter books
  const filteredBooks = useMemo(() => {
    return books.filter((book) => {
      const matchesSearch =
        book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.id.toString().includes(searchTerm);

      const matchesGenre = genreFilter === "all" || book.genre === genreFilter;

      return matchesSearch && matchesGenre;
    });
  }, [books, searchTerm, genreFilter]);

  const handleOpenDeleteDialog = (book: Book) => {
    setOpenDeleteDialog(true);
    setSelectedBook(book);
  };

  const handleCloseDeleteDialog = () => {
    setOpenDeleteDialog(false);
    setSelectedBook(null);
  };

  const handleConfirmDelete = async () => {
    if (!selectedBook) return;

    try {
      await dispatch(removeBookById(selectedBook.id)).unwrap();
      toast.success("Delete successful");
      handleCloseDeleteDialog();
    } catch (error) {
      console.log(error);
      toast.error("Failed to delete book");
    }
  };

  if (loading && books.length === 0) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="100vh"
      >
        <CircularProgress />
      </Box>
    );
  }

  // Virtual row renderer
  const rowRenderer = ({
    index,
    key,
    style,
  }: {
    index: number;
    key: string;
    style: React.CSSProperties;
  }) => {
    const book = filteredBooks[index];
    return (
      <Box
        key={key}
        style={style}
        sx={{
          display: "flex",
          alignItems: "center",
          borderBottom: "1px solid",
          borderColor: "divider",
          px: 2,
          "&:hover": {
            bgcolor: "action.hover",
          },
        }}
      >
        <Box sx={{ width: "8%", minWidth: 60 }}>
          <Tooltip title={book.id}>
            <Typography variant="body2" noWrap>
              {book.id}
            </Typography>
          </Tooltip>
        </Box>
        <Box sx={{ width: "30%", minWidth: 150, px: 1 }}>
          <Tooltip title={book.title}>
            <Typography
              variant="body2"
              fontWeight="medium"
              noWrap
              color="text.primary"
            >
              {book.title}
            </Typography>
          </Tooltip>
        </Box>
        <Box sx={{ width: "25%", minWidth: 120, px: 1 }}>
          <Tooltip title={book.author}>
            <Typography variant="body2" noWrap>
              {book.author}
            </Typography>
          </Tooltip>
        </Box>
        <Box sx={{ width: "20%", minWidth: 100, px: 1 }}>
          <Chip
            label={book.genre || "Unknown"}
            size="small"
            sx={{
              bgcolor: "var(--blue-100)",
              color: "var(--blue-500)",
              fontWeight: 600,
              fontSize: "0.75rem",
            }}
          />
        </Box>
        <Box sx={{ width: "17%", minWidth: 120, px: 1, textAlign: "center" }}>
          <Button
            variant="outlined"
            color="error"
            startIcon={<DeleteIcon />}
            onClick={() => handleOpenDeleteDialog(book)}
            size="small"
          >
            Delete
          </Button>
        </Box>
      </Box>
    );
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Box mb={2}>
        <Typography variant="h4" component="h1" fontWeight="bold" gutterBottom>
          Delete Books
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Remove inappropriate books from the library.
        </Typography>
      </Box>

      {/* Filter Section */}
      <Paper elevation={2} sx={{ p: 3, mb: 3, borderRadius: 2 }}>
        <Stack direction="row" spacing={2} alignItems="center">
          <FilterListIcon color="action" />
          <TextField
            placeholder="Search by ID, Title, or Author..."
            variant="outlined"
            size="small"
            fullWidth
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
            sx={{ flexGrow: 1 }}
          />
          <FormControl size="small" sx={{ minWidth: 200 }}>
            <InputLabel>Genre</InputLabel>
            <Select
              value={genreFilter}
              label="Genre"
              onChange={(e) => setGenreFilter(e.target.value)}
            >
              {genres.map((genre) => (
                <MenuItem key={genre} value={genre}>
                  {genre === "all" ? "All Genres" : genre}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          {(searchTerm || genreFilter !== "all") && (
            <Button
              variant="outlined"
              size="small"
              onClick={() => {
                setSearchTerm("");
                setGenreFilter("all");
              }}
            >
              Clear
            </Button>
          )}
        </Stack>
      </Paper>

      <Paper elevation={3} sx={{ borderRadius: 2, overflow: "hidden" }}>
        {/* Fixed Table Header */}
        <Box
          sx={(theme) => ({
            bgcolor:
              theme.palette.mode === "light"
                ? theme.palette.grey[100]
                : theme.palette.background.paper,
            borderBottom: "2px solid",
            borderColor: theme.palette.divider,
            position: "sticky",
            top: 0,
            zIndex: 10,
          })}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              px: 2,
              py: 1.5,
            }}
          >
            <Box sx={{ width: "8%", minWidth: 60 }}>
              <Typography variant="subtitle2" fontWeight="bold">
                ID
              </Typography>
            </Box>
            <Box sx={{ width: "30%", minWidth: 150, px: 1 }}>
              <Typography variant="subtitle2" fontWeight="bold">
                Title
              </Typography>
            </Box>
            <Box sx={{ width: "25%", minWidth: 120, px: 1 }}>
              <Typography variant="subtitle2" fontWeight="bold">
                Author
              </Typography>
            </Box>
            <Box sx={{ width: "20%", minWidth: 100, px: 1 }}>
              <Typography variant="subtitle2" fontWeight="bold">
                Genre
              </Typography>
            </Box>
            <Box
              sx={{ width: "17%", minWidth: 120, px: 1, textAlign: "center" }}
            >
              <Typography variant="subtitle2" fontWeight="bold">
                Actions
              </Typography>
            </Box>
          </Box>
        </Box>

        {/* Virtualized Table Body with AutoSizer */}
        {filteredBooks.length > 0 ? (
          <Box sx={{ height: 550 }}>
            <AutoSizer>
              {({ height, width }) => (
                <List
                  width={width}
                  height={height}
                  rowCount={filteredBooks.length}
                  rowHeight={60}
                  rowRenderer={rowRenderer}
                  overscanRowCount={5}
                />
              )}
            </AutoSizer>
          </Box>
        ) : (
          <Box py={8} textAlign="center">
            <Typography color="text.secondary" variant="h6">
              {searchTerm || genreFilter !== "all"
                ? "No books match your filters"
                : "No books found"}
            </Typography>
          </Box>
        )}
      </Paper>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={openDeleteDialog}
        onClose={handleCloseDeleteDialog}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: { borderRadius: 2 },
        }}
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Typography variant="h5" fontWeight="bold">
            Confirm Delete
          </Typography>
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete the book{" "}
            <strong>"{selectedBook?.title}"</strong> by{" "}
            <strong>{selectedBook?.author}</strong>?
            <br />
            <Typography
              component="span"
              color="error.main"
              fontWeight="medium"
              sx={{ mt: 1, display: "inline-block" }}
            >
              This action cannot be undone.
            </Typography>
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={handleCloseDeleteDialog}
            disabled={loading}
            variant="outlined"
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirmDelete}
            variant="contained"
            color="error"
            disabled={loading}
            startIcon={
              loading ? (
                <CircularProgress size={16} color="inherit" />
              ) : (
                <DeleteIcon />
              )
            }
          >
            {loading ? "Deleting..." : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};
