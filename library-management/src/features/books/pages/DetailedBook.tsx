import { useEffect, useRef, useState } from "react";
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
  TextField,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import PersonIcon from "@mui/icons-material/Person";
import CategoryIcon from "@mui/icons-material/Category";
import BusinessIcon from "@mui/icons-material/Business";
import LanguageIcon from "@mui/icons-material/Language";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import FingerprintIcon from "@mui/icons-material/Fingerprint";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import SendIcon from "@mui/icons-material/Send";
// import apiClient from "../../../api/apiClient"; // removed unused
import { useAppDispatch, useAppSelector } from "../../../store/hooks";
import { getPdfUrl } from "../../../utils";
import { getBookById, clearSelectedBook } from "../slice/booksSlice";
import { askBookAI, recordBookView } from "../api/books.api";
import type { Book } from "../types/books.type";
import { toast } from "react-toastify";
import { syncAddToCart } from "../slice/booksCartSlice";
import { PDFReaderEmbedded } from "../components/PDFReaderEmbedded";
import { EUserRole } from "../../../constants/enum";
import { logBookEvent } from "../../../services/events.service";

export const DetailedBook = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();

  const hasLoggedView = useRef(false);
  const viewTimerRef = useRef<NodeJS.Timeout | null>(null);

  const lastPage =
    (location.state as { lastPage?: string })?.lastPage || "/app";

  const selectedBook = useAppSelector((state) => state.books.selectedBook);
  const myRole = useAppSelector((state) => state.account.account?.role);
  console.log(selectedBook);
  const loading = useAppSelector((state) => state.books.loading);
  const cartItems = useAppSelector((s) => s.bookCart.items);

  const [aiQuestion, setAiQuestion] = useState("");
  const [aiAnswer, setAiAnswer] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  const handleAskAI = async () => {
    if (!aiQuestion.trim() || !selectedBook) return;

    setAiLoading(true);
    setAiAnswer("");
    try {
      const response = await askBookAI(selectedBook.id, aiQuestion);
      setAiAnswer(response.answer);
    } catch (error) {
      console.error(error);
      // Error is handled by apiClient interceptor toast
    } finally {
      setAiLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      dispatch(getBookById(id));
    }

    return () => {
      dispatch(clearSelectedBook());
    };
  }, [id, dispatch]);

  //log view events
  useEffect(() => {
    if (selectedBook && myRole === EUserRole.MEMBER && !hasLoggedView.current) {
      // Set timer to log view event after 5 seconds
      viewTimerRef.current = setTimeout(() => {
        logBookEvent({
          book_id: selectedBook.id,
          event_type: "view",
          source: "book_detail",
        });
        // Also record the view for popular books stats (fire and forget)
        recordBookView(selectedBook.id).catch(() => { });
        hasLoggedView.current = true;
      }, 5000); // 5 seconds
    }

    return () => {
      if (viewTimerRef.current) {
        clearTimeout(viewTimerRef.current);
      }
    };
  }, [selectedBook, myRole]);

  const handleBack = () => {
    navigate(lastPage);
  };

  const handleOnClick = async (book: Book) => {
    if (myRole === EUserRole.MEMBER) {
      logBookEvent({
        book_id: book.id,
        event_type: "click",
        source: "book_detail",
      });
    }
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
    <Box
      sx={(theme) => ({
        bgcolor:
          theme.palette.mode === "light"
            ? theme.palette.grey[50]
            : theme.palette.background.default,
        minHeight: "100vh",
        py: 4,
      })}
    >
      <Container maxWidth="xl">
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={handleBack}
          sx={(theme) => ({
            mb: 3,
            fontWeight: 600,
            color:
              theme.palette.mode === "dark"
                ? theme.palette.primary.light
                : theme.palette.primary.main,
            "&:hover": {
              bgcolor: "action.hover",
            },
          })}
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
              <Paper
                elevation={0}
                sx={(theme) => ({
                  p: 3,
                  borderRadius: 3,
                  bgcolor:
                    theme.palette.mode === "dark"
                      ? theme.palette.background.paper
                      : "white",
                  boxShadow:
                    theme.palette.mode === "dark"
                      ? "0 8px 24px rgba(0,0,0,0.4)"
                      : "0 4px 12px rgba(0,0,0,0.08)",
                })}
              >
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
                  sx={{
                    fontWeight: 700,
                    mb: 1,
                    color: "text.primary",
                  }}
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
                    bgcolor: (theme) =>
                      theme.palette.mode === "dark"
                        ? "rgba(255,255,255,0.06)"
                        : theme.palette.grey[100],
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
                    disabled={
                      !selectedBook.available_copies ||
                      myRole != EUserRole.MEMBER
                    }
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
                </Stack>

                <Divider sx={{ my: 3 }} />

                {/* ✨ IMPROVED BOOK DETAILS SECTION */}
                <Box>
                  <Typography
                    variant="subtitle2"
                    sx={{
                      fontWeight: 700,
                      mb: 2,
                      color: "text.primary",
                      fontSize: "0.875rem",
                      textTransform: "uppercase",
                      letterSpacing: 0.5,
                    }}
                  >
                    Book Details
                  </Typography>

                  <Stack spacing={2.5}>
                    {selectedBook.isbn && (
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "flex-start",
                          gap: 1.5,
                        }}
                      >
                        <FingerprintIcon
                          sx={{
                            fontSize: 20,
                            color: "var(--gray-500)",
                            mt: 0.3,
                          }}
                        />
                        <Box sx={{ flex: 1 }}>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{
                              fontWeight: 600,
                              display: "block",
                              mb: 0.5,
                              textTransform: "uppercase",
                              fontSize: "0.7rem",
                              letterSpacing: 0.5,
                            }}
                          >
                            ISBN
                          </Typography>
                          <Typography
                            variant="body2"
                            sx={{ fontWeight: 500, color: "text.primary" }}
                          >
                            {selectedBook.isbn}
                          </Typography>
                        </Box>
                      </Box>
                    )}

                    {selectedBook.genre && (
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "flex-start",
                          gap: 1.5,
                        }}
                      >
                        <CategoryIcon
                          sx={{
                            fontSize: 20,
                            color: "var(--gray-500)",
                            mt: 0.3,
                          }}
                        />
                        <Box sx={{ flex: 1 }}>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{
                              fontWeight: 600,
                              display: "block",
                              mb: 0.5,
                              textTransform: "uppercase",
                              fontSize: "0.7rem",
                              letterSpacing: 0.5,
                            }}
                          >
                            Genre
                          </Typography>
                          <Chip
                            label={selectedBook.genre}
                            size="small"
                            sx={{
                              bgcolor: "rgba(102, 126, 234, 0.1)",
                              color: "var(--blue-700)",
                              fontWeight: 600,
                              fontSize: "0.75rem",
                              height: 24,
                            }}
                          />
                        </Box>
                      </Box>
                    )}

                    {selectedBook.publisher && (
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "flex-start",
                          gap: 1.5,
                        }}
                      >
                        <BusinessIcon
                          sx={{
                            fontSize: 20,
                            color: "var(--gray-500)",
                            mt: 0.3,
                          }}
                        />
                        <Box sx={{ flex: 1 }}>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{
                              fontWeight: 600,
                              display: "block",
                              mb: 0.5,
                              textTransform: "uppercase",
                              fontSize: "0.7rem",
                              letterSpacing: 0.5,
                            }}
                          >
                            Publisher
                          </Typography>
                          <Typography
                            variant="body2"
                            sx={{ fontWeight: 500, color: "text.primary" }}
                          >
                            {selectedBook.publisher}
                          </Typography>
                        </Box>
                      </Box>
                    )}

                    {selectedBook.format && (
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "flex-start",
                          gap: 1.5,
                        }}
                      >
                        <MenuBookIcon
                          sx={{
                            fontSize: 20,
                            color: "var(--gray-500)",
                            mt: 0.3,
                          }}
                        />
                        <Box sx={{ flex: 1 }}>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{
                              fontWeight: 600,
                              display: "block",
                              mb: 0.5,
                              textTransform: "uppercase",
                              fontSize: "0.7rem",
                              letterSpacing: 0.5,
                            }}
                          >
                            Format
                          </Typography>
                          <Typography
                            variant="body2"
                            sx={{ fontWeight: 500, color: "text.primary" }}
                          >
                            {selectedBook.format}
                          </Typography>
                        </Box>
                      </Box>
                    )}

                    {selectedBook.is_available_online && (
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "flex-start",
                          gap: 1.5,
                        }}
                      >
                        <LanguageIcon
                          sx={{
                            fontSize: 20,
                            color: "var(--success-dark)",
                            mt: 0.3,
                          }}
                        />
                        <Box sx={{ flex: 1 }}>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{
                              fontWeight: 600,
                              display: "block",
                              mb: 0.5,
                              textTransform: "uppercase",
                              fontSize: "0.7rem",
                              letterSpacing: 0.5,
                            }}
                          >
                            Access
                          </Typography>
                          <Chip
                            icon={<LanguageIcon sx={{ fontSize: 16 }} />}
                            label="Available Online"
                            size="small"
                            sx={{
                              bgcolor: "rgba(17, 153, 142, 0.1)",
                              color: "var(--success-dark)",
                              fontWeight: 600,
                              fontSize: "0.75rem",
                              height: 24,
                            }}
                          />
                        </Box>
                      </Box>
                    )}
                  </Stack>
                </Box>
              </Paper>
            </Box>

            {/* RIGHT COLUMN */}
            <Box sx={{ width: { xs: "100%", md: "67%" } }}>
              {selectedBook.description && (
                <Card sx={{ mb: 3, borderRadius: 3 }}>
                  <CardContent sx={{ p: 3 }}>
                    <Typography
                      variant="h6"
                      sx={{ fontWeight: 700, mb: 2, color: "text.primary" }}
                    >
                      Description
                    </Typography>
                    <Typography
                      variant="body1"
                      sx={{
                        lineHeight: 1.8,
                        color: "text.secondary",
                        whiteSpace: "pre-line",
                      }}
                    >
                      {selectedBook.description}
                    </Typography>
                  </CardContent>
                </Card>
              )}

              {/* Ask AI Section */}
              {selectedBook.pdf_url && (
                <Card sx={{ mb: 3, borderRadius: 3, overflow: "visible" }}>
                  <CardContent sx={{ p: 3 }}>
                    <Stack
                      direction="row"
                      spacing={1}
                      alignItems="center"
                      mb={2}
                    >
                      <AutoAwesomeIcon sx={{ color: "var(--blue-500)" }} />
                      <Typography
                        variant="h6"
                        sx={{ fontWeight: 700, color: "text.primary" }}
                      >
                        Ask AI about this Book
                      </Typography>
                    </Stack>

                    <Typography variant="body2" color="text.secondary" mb={2}>
                      Ask questions about the content of this book. The AI has
                      access to the full text.
                    </Typography>

                    <Stack direction="row" spacing={2} alignItems="flex-start">
                      <TextField
                        fullWidth
                        placeholder="e.g. What are the main themes?"
                        variant="outlined"
                        size="small"
                        value={aiQuestion}
                        onChange={(e) => setAiQuestion(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            handleAskAI();
                          }
                        }}
                        multiline
                        maxRows={3}
                        disabled={aiLoading}
                        sx={{
                          "& .MuiOutlinedInput-root": {
                            borderRadius: 2,
                          },
                        }}
                      />
                      <Button
                        variant="contained"
                        disabled={!aiQuestion.trim() || aiLoading}
                        onClick={handleAskAI}
                        sx={{
                          minWidth: 50,
                          height: 40,
                          borderRadius: 2,
                          bgcolor: "var(--blue-500)",
                          "&:hover": { bgcolor: "var(--blue-700)" },
                        }}
                      >
                        {aiLoading ? (
                          <CircularProgress size={20} color="inherit" />
                        ) : (
                          <SendIcon />
                        )}
                      </Button>
                    </Stack>

                    {aiAnswer && (
                      <Paper
                        elevation={0}
                        sx={{
                          mt: 3,
                          p: 2,
                          bgcolor: (theme) =>
                            theme.palette.mode === "dark"
                              ? "rgba(255,255,255,0.05)"
                              : "rgba(0,0,0,0.02)",
                          borderRadius: 2,
                          border: "1px solid",
                          borderColor: "divider",
                        }}
                      >
                        <Typography
                          variant="subtitle2"
                          gutterBottom
                          sx={{ color: "var(--blue-500)", fontWeight: 600 }}
                        >
                          AI Response:
                        </Typography>
                        <Typography
                          variant="body2"
                          sx={{ whiteSpace: "pre-wrap", lineHeight: 1.6 }}
                        >
                          {aiAnswer}
                        </Typography>
                      </Paper>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* PDF Preview Section */}
              {selectedBook.pdf_url && (
                <Card sx={{ borderRadius: 3 }}>
                  <CardContent sx={{ p: 3 }}>
                    <Typography
                      variant="h6"
                      sx={{ fontWeight: 700, color: "text.primary", mb: 3 }}
                    >
                      Book Preview (First 10 Pages)
                    </Typography>

                    <PDFReaderEmbedded
                      fileUrl={getPdfUrl(selectedBook.pdf_url)}
                      maxPages={10}
                    />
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
