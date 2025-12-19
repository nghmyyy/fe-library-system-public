import { useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import {
  Box,
  Container,
  Paper,
  Typography,
  Button,
  Stack,
  Chip,
  CircularProgress,
  Divider,
  Card,
  CardContent,
  Alert,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import PersonIcon from "@mui/icons-material/Person";
import CategoryIcon from "@mui/icons-material/Category";
import BusinessIcon from "@mui/icons-material/Business";
import LanguageIcon from "@mui/icons-material/Language";
import { useAppDispatch, useAppSelector } from "../../../store/hooks";
import { getPdfUrl } from "../../../utils";
import { getBookById, clearSelectedBook } from "../slice/booksSlice";
import type { Book } from "../types/books.type";
import { toast } from "react-toastify";
import { syncAddToCart } from "../slice/booksCartSlice";
import { PDFReaderEmbedded } from "../components/PDFReaderEmbedded";

export const DetailedBook = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();

  const lastPage =
    (location.state as { lastPage?: string })?.lastPage || "/app";

  const selectedBook = useAppSelector((state) => state.books.selectedBook);
  const loading = useAppSelector((state) => state.books.loading);
  const cartItems = useAppSelector((s) => s.bookCart.items);

  useEffect(() => {
    if (id) {
      dispatch(getBookById(id));
    }

    return () => {
      dispatch(clearSelectedBook());
    };
  }, [id, dispatch]);

  const handleBack = () => {
    navigate(lastPage);
  };

  const handleOnClick = async (book: Book) => {
    const isInCart = cartItems.some((item: Book) => item.id === book.id);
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

  if (loading && !selectedBook) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
        }}
      >
        <CircularProgress size={60} sx={{ color: "var(--blue-500)" }} />
      </Box>
    );
  }

  if (!selectedBook) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="error">Book not found</Alert>
        <Button onClick={handleBack} sx={{ mt: 2 }}>
          Go Back
        </Button>
      </Container>
    );
  }

  const getAvailabilityStatus = (): {
    text: string;
    color: "error" | "success" | "warning";
  } => {
    const available = selectedBook.available_copies || 0;
    const total = selectedBook.total_copies || 0;

    if (total === 0) return { text: "NO COPIES", color: "error" };
    if (available > 0) return { text: "AVAILABLE", color: "success" };
    return { text: "ALL CHECKED OUT", color: "warning" };
  };

  const status = getAvailabilityStatus();

  return (
    <Box sx={{ bgcolor: "white", minHeight: "100vh", py: 4 }}>
      <Container maxWidth="xl">
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={handleBack}
          sx={{
            mb: 3,
            color: "var(--blue-500)",
            fontWeight: 600,
            "&:hover": {
              bgcolor: "rgba(102, 126, 234, 0.1)",
            },
          }}
        >
          Back to Books
        </Button>

        <Container maxWidth="xl" sx={{ py: 4 }}>
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", md: "row" },
              gap: 4,
            }}
          >
            {/* LEFT COLUMN */}
            <Box
              sx={{
                width: { xs: "100%", md: "33%" },
                position: "sticky",
                top: 20,
                height: "fit-content",
              }}
            >
              <Paper elevation={2} sx={{ p: 3, borderRadius: 3 }}>
                <Box
                  sx={{
                    width: "100%",
                    paddingTop: "150%",
                    position: "relative",
                    borderRadius: 2,
                    overflow: "hidden",
                    mb: 3,
                    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                  }}
                >
                  <img
                    src={
                      getPdfUrl(selectedBook.cover_url) ||
                      "/placeholder-book.png"
                    }
                    alt={selectedBook.title}
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                </Box>

                <Typography
                  variant="h5"
                  sx={{ fontWeight: 700, mb: 1, color: "var(--gray-800)" }}
                >
                  {selectedBook.title}
                </Typography>

                <Stack direction="row" spacing={1} alignItems="center" mb={2}>
                  <PersonIcon sx={{ fontSize: 20, color: "var(--gray-500)" }} />
                  <Typography variant="body1" color="text.secondary">
                    {selectedBook.author}
                  </Typography>
                </Stack>

                <Chip
                  label={status.text}
                  color={status.color}
                  sx={{
                    fontWeight: 600,
                    mb: 2,
                    width: "100%",
                  }}
                />

                <Box
                  sx={{
                    bgcolor: "var(--gray-50)",
                    p: 2,
                    borderRadius: 2,
                    mb: 3,
                  }}
                >
                  <Typography variant="body2" color="text.secondary" mb={1}>
                    Availability
                  </Typography>
                  <Typography variant="h6" fontWeight={700}>
                    {selectedBook.available_copies} /{" "}
                    {selectedBook.total_copies} copies
                  </Typography>
                </Box>

                <Stack spacing={2}>
                  <Button
                    variant="contained"
                    fullWidth
                    disabled={!selectedBook.available_copies}
                    onClick={() => handleOnClick(selectedBook)}
                    sx={{
                      bgcolor: "var(--blue-500)",
                      fontWeight: 600,
                      py: 1.5,
                      "&:hover": {
                        bgcolor: "var(--blue-700)",
                      },
                      "&:disabled": {
                        bgcolor: "var(--gray-200)",
                      },
                    }}
                  >
                    Borrow Book
                  </Button>

                  {/* {selectedBook.is_available_online && selectedBook.pdf_url && (
                    <Button
                      variant="outlined"
                      fullWidth
                      startIcon={<PictureAsPdfIcon />}
                      href={selectedBook.pdf_url}
                      target="_blank"
                      sx={{
                        borderColor: "var(--blue-500)",
                        color: "var(--blue-500)",
                        fontWeight: 600,
                        py: 1.5,
                        "&:hover": {
                          borderColor: "var(--blue-700)",
                          bgcolor: "rgba(102, 126, 234, 0.05)",
                        },
                      }}
                    >
                      View Full PDF
                    </Button>
                  )} */}
                </Stack>

                <Divider sx={{ my: 3 }} />

                <Stack spacing={2}>
                  {selectedBook.isbn && (
                    <Box>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ fontWeight: 600 }}
                      >
                        ISBN
                      </Typography>
                      <Typography variant="body2">
                        {selectedBook.isbn}
                      </Typography>
                    </Box>
                  )}

                  {selectedBook.genre && (
                    <Stack direction="row" spacing={1} alignItems="center">
                      <CategoryIcon
                        sx={{ fontSize: 18, color: "var(--gray-500)" }}
                      />
                      <Box>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ fontWeight: 600 }}
                        >
                          Genre
                        </Typography>
                        <Typography variant="body2">
                          {selectedBook.genre}
                        </Typography>
                      </Box>
                    </Stack>
                  )}

                  {selectedBook.publisher && (
                    <Stack direction="row" spacing={1} alignItems="center">
                      <BusinessIcon
                        sx={{ fontSize: 18, color: "var(--gray-500)" }}
                      />
                      <Box>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ fontWeight: 600 }}
                        >
                          Publisher
                        </Typography>
                        <Typography variant="body2">
                          {selectedBook.publisher}
                        </Typography>
                      </Box>
                    </Stack>
                  )}

                  {selectedBook.format && (
                    <Box>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ fontWeight: 600 }}
                      >
                        Format
                      </Typography>
                      <Typography variant="body2">
                        {selectedBook.format}
                      </Typography>
                    </Box>
                  )}

                  {selectedBook.is_available_online && (
                    <Chip
                      icon={<LanguageIcon />}
                      label="Available Online"
                      size="small"
                      sx={{
                        bgcolor: "rgba(17, 153, 142, 0.1)",
                        color: "var(--success-dark)",
                        fontWeight: 600,
                      }}
                    />
                  )}
                </Stack>
              </Paper>
            </Box>

            {/* RIGHT COLUMN */}
            <Box sx={{ width: { xs: "100%", md: "67%" } }}>
              {selectedBook.description && (
                <Card sx={{ mb: 3, borderRadius: 3 }}>
                  <CardContent sx={{ p: 3 }}>
                    <Typography
                      variant="h6"
                      sx={{ fontWeight: 700, mb: 2, color: "var(--gray-800)" }}
                    >
                      Description
                    </Typography>
                    <Typography
                      variant="body1"
                      sx={{
                        lineHeight: 1.8,
                        color: "var(--gray-600)",
                        whiteSpace: "pre-line",
                      }}
                    >
                      {selectedBook.description}
                    </Typography>
                  </CardContent>
                </Card>
              )}

              {/* PDF Preview Section */}
              {selectedBook.is_available_online && selectedBook.pdf_url && (
                <Card sx={{ borderRadius: 3 }}>
                  <CardContent sx={{ p: 3 }}>
                    <Typography
                      variant="h6"
                      sx={{ fontWeight: 700, color: "var(--gray-800)", mb: 3 }}
                    >
                      Book Preview (First 10 Pages)
                    </Typography>

                    <PDFReaderEmbedded
                      fileUrl={getPdfUrl(selectedBook.pdf_url)}
                      maxPages={10}
                    />

                    <Alert severity="info" sx={{ mt: 3 }}>
                      <Typography variant="body2">
                        <strong>Preview Mode:</strong> You can view the first 10
                        pages. Borrow to read more or{" "}
                        <a
                          href={getPdfUrl(selectedBook.pdf_url)}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ color: "var(--blue-500)", fontWeight: 600 }}
                        >
                          view full PDF
                        </a>
                        .
                      </Typography>
                    </Alert>
                  </CardContent>
                </Card>
              )}
            </Box>
          </Box>
        </Container>
      </Container>
    </Box>
  );
};
