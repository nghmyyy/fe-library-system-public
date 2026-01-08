import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate, useLocation, Link } from "react-router-dom";
import {
  Box,
  Container,
  Paper,
  Typography,
  Button,
  Stack,
  Chip,
  CircularProgress,
  Card,
  CardContent,
  Alert,
  TextField,
  Tabs,
  Tab,
  IconButton,
  Breadcrumbs,
  Rating,
  Fade,
  Zoom,
  Snackbar,
  useMediaQuery,
  useTheme,
  SpeedDial,
  SpeedDialAction,
  SpeedDialIcon,
  Skeleton,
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
import FavoriteIcon from "@mui/icons-material/Favorite";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import ShareIcon from "@mui/icons-material/Share";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import HomeIcon from "@mui/icons-material/Home";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import DescriptionIcon from "@mui/icons-material/Description";
import PreviewIcon from "@mui/icons-material/Preview";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import VisibilityIcon from "@mui/icons-material/Visibility";
import InventoryIcon from "@mui/icons-material/Inventory";
import StarIcon from "@mui/icons-material/Star";
import { useAppDispatch, useAppSelector } from "../../../store/hooks";
import { getPdfUrl } from "../../../utils";
import { getBookById, clearSelectedBook } from "../slice/booksSlice";
import { askBookAI, recordBookView } from "../api/books.api";
import type { Book } from "../types/books.type";
import { toast } from "react-toastify";
import { syncAddToCart } from "../slice/booksCartSlice";
import { PDFReaderEmbedded } from "../components/PDFReaderEmbedded";
import { ReviewSection } from "../components/ReviewSection";
import { EUserRole } from "../../../constants/enum";
import { logBookEvent } from "../../../services/events.service";
import type { ReviewStats } from "../types/reviews.type";
import RateReviewIcon from "@mui/icons-material/RateReview";

// Tab panel component
interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`book-tabpanel-${index}`}
      aria-labelledby={`book-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Fade in={true} timeout={400}>
          <Box sx={{ py: 3 }}>{children}</Box>
        </Fade>
      )}
    </div>
  );
}

// Info item component for cleaner code
interface InfoItemProps {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
  iconBgColor?: string;
}

function InfoItem({ icon, label, value, iconBgColor = "rgba(102, 126, 234, 0.1)" }: InfoItemProps) {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 2,
        p: 2,
        borderRadius: 2,
        bgcolor: (theme) =>
          theme.palette.mode === "dark"
            ? "rgba(255,255,255,0.03)"
            : "rgba(0,0,0,0.02)",
        transition: "all 0.2s ease",
        "&:hover": {
          bgcolor: (theme) =>
            theme.palette.mode === "dark"
              ? "rgba(255,255,255,0.06)"
              : "rgba(0,0,0,0.04)",
          transform: "translateX(4px)",
        },
      }}
    >
      <Box
        sx={{
          width: 44,
          height: 44,
          borderRadius: 2,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          bgcolor: iconBgColor,
          flexShrink: 0,
        }}
      >
        {icon}
      </Box>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          variant="caption"
          sx={{
            fontWeight: 600,
            display: "block",
            textTransform: "uppercase",
            fontSize: "0.65rem",
            letterSpacing: 0.8,
            color: "text.secondary",
            mb: 0.5,
          }}
        >
          {label}
        </Typography>
        {typeof value === "string" ? (
          <Typography
            variant="body2"
            sx={{
              fontWeight: 600,
              color: "text.primary",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {value}
          </Typography>
        ) : (
          value
        )}
      </Box>
    </Box>
  );
}

export const DetailedBook = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const hasLoggedView = useRef(false);
  const viewTimerRef = useRef<NodeJS.Timeout | null>(null);

  const lastPage =
    (location.state as { lastPage?: string })?.lastPage || "/app";

  const selectedBook = useAppSelector((state) => state.books.selectedBook);
  const myRole = useAppSelector((state) => state.account.account?.role);
  const loading = useAppSelector((state) => state.books.loading);
  const cartItems = useAppSelector((s) => s.bookCart.items);

  // State
  const [tabValue, setTabValue] = useState(0);
  const [aiQuestion, setAiQuestion] = useState("");
  const [aiAnswer, setAiAnswer] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [fabOpen, setFabOpen] = useState(false);
  const [pageLoaded, setPageLoaded] = useState(false);
  const [reviewStats, setReviewStats] = useState<ReviewStats>({
    average_rating: 0,
    review_count: 0,
    rating_distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
  });

  // Handlers
  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleAskAI = async () => {
    if (!aiQuestion.trim() || !selectedBook) return;

    setAiLoading(true);
    setAiAnswer("");
    try {
      const response = await askBookAI(selectedBook.id, aiQuestion);
      setAiAnswer(response.answer);
    } catch (error) {
      console.error(error);
    } finally {
      setAiLoading(false);
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setSnackbarMessage("Link copied to clipboard!");
      setSnackbarOpen(true);
    } catch {
      setSnackbarMessage("Failed to copy link");
      setSnackbarOpen(true);
    }
  };

  const handleFavoriteToggle = () => {
    setIsFavorite(!isFavorite);
    setSnackbarMessage(isFavorite ? "Removed from favorites" : "Added to favorites!");
    setSnackbarOpen(true);
  };

  useEffect(() => {
    if (id) {
      dispatch(getBookById(id));
    }
    // Trigger page loaded animation
    const timer = setTimeout(() => setPageLoaded(true), 100);

    return () => {
      dispatch(clearSelectedBook());
      clearTimeout(timer);
    };
  }, [id, dispatch]);

  // Log view events
  useEffect(() => {
    if (selectedBook && myRole === EUserRole.MEMBER && !hasLoggedView.current) {
      viewTimerRef.current = setTimeout(() => {
        logBookEvent({
          book_id: selectedBook.id,
          event_type: "view",
          source: "book_detail",
        });
        recordBookView(selectedBook.id).catch(() => { });
        hasLoggedView.current = true;
      }, 5000);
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
    } catch {
      toast.error("Failed to add book to cart");
    }
  };

  // Loading state with skeleton
  if (loading && !selectedBook) {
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
          <Skeleton variant="text" width={200} height={40} sx={{ mb: 3 }} />
          <Box sx={{ display: "flex", flexDirection: { xs: "column", md: "row" }, gap: 4 }}>
            <Box sx={{ width: { xs: "100%", md: "35%" } }}>
              <Skeleton variant="rounded" height={500} sx={{ borderRadius: 3 }} />
            </Box>
            <Box sx={{ width: { xs: "100%", md: "65%" } }}>
              <Skeleton variant="rounded" height={300} sx={{ borderRadius: 3, mb: 3 }} />
              <Skeleton variant="rounded" height={200} sx={{ borderRadius: 3 }} />
            </Box>
          </Box>
        </Container>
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

  // Speed dial actions
  const speedDialActions = [
    {
      icon: <ShoppingCartIcon />,
      name: "Borrow",
      onClick: () => handleOnClick(selectedBook),
      disabled: !selectedBook.available_copies || myRole !== EUserRole.MEMBER,
    },
    {
      icon: isFavorite ? <FavoriteIcon sx={{ color: "#e91e63" }} /> : <FavoriteBorderIcon />,
      name: isFavorite ? "Remove Favorite" : "Add Favorite",
      onClick: handleFavoriteToggle,
    },
    {
      icon: <ShareIcon />,
      name: "Share",
      onClick: handleShare,
    },
  ];

  return (
    <Box
      sx={(theme) => ({
        bgcolor:
          theme.palette.mode === "light"
            ? theme.palette.grey[50]
            : theme.palette.background.default,
        minHeight: "100vh",
        pb: 4,
      })}
    >
      {/* Hero Section with Gradient Backdrop */}
      <Box
        sx={(theme) => ({
          background:
            theme.palette.mode === "dark"
              ? "linear-gradient(135deg, #1e3a5f 0%, #0f1c2e 100%)"
              : "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          pt: 3,
          pb: { xs: 12, md: 16 },
          position: "relative",
          overflow: "hidden",
          "&::before": {
            content: '""',
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "url('/pattern.svg')",
            opacity: 0.05,
          },
        })}
      >
        <Container maxWidth="xl">
          {/* Breadcrumbs */}
          <Fade in={pageLoaded} timeout={600}>
            <Breadcrumbs
              separator={<NavigateNextIcon fontSize="small" sx={{ color: "#ffffff" }} />}
              sx={{ mb: 2 }}
            >
              <Link
                to="/app"
                style={{
                  display: "flex",
                  alignItems: "center",
                  textDecoration: "none",
                }}
              >
                <HomeIcon sx={{ mr: 0.5, fontSize: 18, color: "#ffffff", filter: "drop-shadow(0 1px 2px rgba(0,0,0,0.3))" }} />
                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: 600,
                    color: "#ffffff",
                    textShadow: "0 1px 3px rgba(0,0,0,0.3)",
                  }}
                >
                  Home
                </Typography>
              </Link>
              <Link
                to="/app/books"
                style={{
                  textDecoration: "none",
                }}
              >
                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: 600,
                    color: "#ffffff",
                    textShadow: "0 1px 3px rgba(0,0,0,0.3)",
                  }}
                >
                  Books
                </Typography>
              </Link>
              <Typography
                variant="body2"
                sx={{
                  color: "#ffffff",
                  fontWeight: 700,
                  maxWidth: 250,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  textShadow: "0 1px 3px rgba(0,0,0,0.3)",
                }}
              >
                {selectedBook.title}
              </Typography>
            </Breadcrumbs>
          </Fade>

          {/* Back Button */}
          <Fade in={pageLoaded} timeout={800}>
            <Button
              startIcon={<ArrowBackIcon />}
              onClick={handleBack}
              sx={{
                color: "#ffffff",
                fontWeight: 700,
                fontSize: "0.95rem",
                mb: 2,
                textShadow: "0 1px 3px rgba(0,0,0,0.3)",
                "& .MuiSvgIcon-root": {
                  color: "#ffffff",
                  filter: "drop-shadow(0 1px 2px rgba(0,0,0,0.3))",
                },
                "&:hover": {
                  bgcolor: "rgba(255,255,255,0.15)",
                  color: "#ffffff",
                },
              }}
            >
              Back to Books
            </Button>
          </Fade>
        </Container>
      </Box>

      <Container maxWidth="xl" sx={{ mt: { xs: -10, md: -14 }, position: "relative", zIndex: 1 }}>
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            gap: 4,
          }}
        >
          {/* LEFT COLUMN - Book Cover & Quick Info */}
          <Fade in={pageLoaded} timeout={1000}>
            <Box
              sx={{
                width: { xs: "100%", md: "35%" },
                position: { md: "sticky" },
                top: 20,
                height: "fit-content",
              }}
            >
              <Paper
                elevation={0}
                sx={(theme) => ({
                  p: 3,
                  borderRadius: 4,
                  bgcolor:
                    theme.palette.mode === "dark"
                      ? theme.palette.background.paper
                      : "white",
                  boxShadow:
                    theme.palette.mode === "dark"
                      ? "0 20px 60px rgba(0,0,0,0.5)"
                      : "0 20px 60px rgba(0,0,0,0.15)",
                  overflow: "hidden",
                })}
              >
                {/* Book Cover with Hover Effect */}
                <Box
                  sx={{
                    width: "100%",
                    paddingTop: "140%",
                    position: "relative",
                    borderRadius: 3,
                    overflow: "hidden",
                    mb: 3,
                    boxShadow: "0 8px 30px rgba(0,0,0,0.2)",
                    transform: "perspective(1000px)",
                    transition: "transform 0.4s ease, box-shadow 0.4s ease",
                    "&:hover": {
                      transform: "perspective(1000px) rotateY(-5deg) translateY(-8px)",
                      boxShadow: "0 20px 40px rgba(0,0,0,0.3)",
                    },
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

                {/* Title & Author */}
                <Typography
                  variant="h5"
                  sx={{
                    fontWeight: 800,
                    mb: 1,
                    color: "text.primary",
                    lineHeight: 1.3,
                  }}
                >
                  {selectedBook.title}
                </Typography>

                <Stack direction="row" spacing={1} alignItems="center" mb={2}>
                  <PersonIcon sx={{ fontSize: 20, color: "var(--gray-500)" }} />
                  <Typography variant="body1" color="text.secondary" fontWeight={500}>
                    {selectedBook.author}
                  </Typography>
                </Stack>

                {/* Rating Section */}
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 3 }}>
                  <Rating
                    value={reviewStats.average_rating}
                    precision={0.1}
                    readOnly
                    size="small"
                    icon={<StarIcon sx={{ color: "#ffc107" }} />}
                    emptyIcon={<StarIcon />}
                  />
                  <Typography variant="body2" color="text.secondary">
                    {reviewStats.average_rating.toFixed(1)} ({reviewStats.review_count} {reviewStats.review_count === 1 ? 'review' : 'reviews'})
                  </Typography>
                </Box>

                {/* Availability Status */}
                <Box
                  sx={{
                    bgcolor: (theme) =>
                      theme.palette.mode === "dark"
                        ? "rgba(255,255,255,0.06)"
                        : theme.palette.grey[100],
                    p: 2.5,
                    borderRadius: 3,
                    mb: 3,
                  }}
                >
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Box>
                      <Typography variant="caption" color="text.secondary" fontWeight={600}>
                        AVAILABILITY
                      </Typography>
                      <Typography variant="h5" fontWeight={800} color="text.primary">
                        {selectedBook.available_copies} / {selectedBook.total_copies}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        copies available
                      </Typography>
                    </Box>
                    <Chip
                      label={status.text}
                      color={status.color}
                      sx={{
                        fontWeight: 700,
                        px: 1,
                      }}
                    />
                  </Stack>
                </Box>

                {/* Action Buttons */}
                <Stack spacing={1.5}>
                  <Button
                    variant="contained"
                    fullWidth
                    size="large"
                    disabled={
                      !selectedBook.available_copies ||
                      myRole !== EUserRole.MEMBER
                    }
                    onClick={() => handleOnClick(selectedBook)}
                    startIcon={<ShoppingCartIcon />}
                    sx={{
                      bgcolor: "var(--blue-500)",
                      fontWeight: 700,
                      py: 1.5,
                      borderRadius: 2,
                      textTransform: "none",
                      fontSize: "1rem",
                      boxShadow: "0 4px 14px rgba(74,111,165,0.4)",
                      "&:hover": {
                        bgcolor: "var(--blue-700)",
                        boxShadow: "0 6px 20px rgba(74,111,165,0.5)",
                        transform: "translateY(-2px)",
                      },
                      "&:disabled": {
                        bgcolor: "var(--gray-200)",
                      },
                      transition: "all 0.2s ease",
                    }}
                  >
                    Add to Borrowing Cart
                  </Button>

                  <Stack direction="row" spacing={1.5}>
                    <Button
                      variant="outlined"
                      fullWidth
                      onClick={handleFavoriteToggle}
                      startIcon={
                        isFavorite ? (
                          <FavoriteIcon sx={{ color: "#e91e63" }} />
                        ) : (
                          <FavoriteBorderIcon />
                        )
                      }
                      sx={{
                        borderColor: isFavorite ? "#e91e63" : "divider",
                        color: isFavorite ? "#e91e63" : "text.secondary",
                        fontWeight: 600,
                        py: 1.2,
                        borderRadius: 2,
                        textTransform: "none",
                        "&:hover": {
                          borderColor: "#e91e63",
                          bgcolor: "rgba(233,30,99,0.04)",
                        },
                      }}
                    >
                      {isFavorite ? "Saved" : "Save"}
                    </Button>
                    <Button
                      variant="outlined"
                      fullWidth
                      onClick={handleShare}
                      startIcon={<ContentCopyIcon />}
                      sx={{
                        borderColor: "divider",
                        color: "text.secondary",
                        fontWeight: 600,
                        py: 1.2,
                        borderRadius: 2,
                        textTransform: "none",
                        "&:hover": {
                          borderColor: "var(--blue-500)",
                          bgcolor: "rgba(74,111,165,0.04)",
                        },
                      }}
                    >
                      Share
                    </Button>
                  </Stack>
                </Stack>

                {/* Quick Stats */}
                <Box sx={{ mt: 3, pt: 3, borderTop: "1px solid", borderColor: "divider" }}>
                  <Stack direction="row" spacing={2} justifyContent="center">
                    <Box sx={{ textAlign: "center" }}>
                      <Stack direction="row" alignItems="center" justifyContent="center" spacing={0.5}>
                        <VisibilityIcon sx={{ fontSize: 18, color: "text.secondary" }} />
                        <Typography variant="h6" fontWeight={700} color="text.primary">
                          {selectedBook.scores || 0}
                        </Typography>
                      </Stack>
                      <Typography variant="caption" color="text.secondary">
                        Views
                      </Typography>
                    </Box>
                    <Box sx={{ width: 1, bgcolor: "divider" }} />
                    <Box sx={{ textAlign: "center" }}>
                      <Stack direction="row" alignItems="center" justifyContent="center" spacing={0.5}>
                        <InventoryIcon sx={{ fontSize: 18, color: "text.secondary" }} />
                        <Typography variant="h6" fontWeight={700} color="text.primary">
                          {(selectedBook.total_copies || 0) - (selectedBook.available_copies || 0)}
                        </Typography>
                      </Stack>
                      <Typography variant="caption" color="text.secondary">
                        Borrowed
                      </Typography>
                    </Box>
                  </Stack>
                </Box>
              </Paper>
            </Box>
          </Fade>

          {/* RIGHT COLUMN - Tabs & Content */}
          <Fade in={pageLoaded} timeout={1200}>
            <Box sx={{ width: { xs: "100%", md: "65%" } }}>
              <Paper
                elevation={0}
                sx={(theme) => ({
                  borderRadius: 4,
                  bgcolor:
                    theme.palette.mode === "dark"
                      ? theme.palette.background.paper
                      : "white",
                  boxShadow:
                    theme.palette.mode === "dark"
                      ? "0 8px 32px rgba(0,0,0,0.3)"
                      : "0 8px 32px rgba(0,0,0,0.08)",
                  overflow: "hidden",
                })}
              >
                {/* Tabs */}
                <Tabs
                  value={tabValue}
                  onChange={handleTabChange}
                  variant={isMobile ? "fullWidth" : "standard"}
                  sx={{
                    borderBottom: 1,
                    borderColor: "divider",
                    px: { xs: 1, md: 3 },
                    "& .MuiTab-root": {
                      fontWeight: 600,
                      textTransform: "none",
                      fontSize: "0.95rem",
                      minHeight: 60,
                    },
                    "& .Mui-selected": {
                      color: "var(--blue-500) !important",
                    },
                    "& .MuiTabs-indicator": {
                      bgcolor: "var(--blue-500)",
                      height: 3,
                      borderRadius: "3px 3px 0 0",
                    },
                  }}
                >
                  <Tab
                    icon={<DescriptionIcon />}
                    iconPosition="start"
                    label="Details"
                  />
                  {selectedBook.pdf_url && (
                    <Tab
                      icon={<PreviewIcon />}
                      iconPosition="start"
                      label="Preview"
                    />
                  )}
                  {selectedBook.pdf_url && (
                    <Tab
                      icon={<SmartToyIcon />}
                      iconPosition="start"
                      label="AI Assistant"
                    />
                  )}
                  <Tab
                    icon={<RateReviewIcon />}
                    iconPosition="start"
                    label={`Reviews (${reviewStats.review_count})`}
                  />
                </Tabs>

                {/* Tab Panels */}
                <Box sx={{ px: { xs: 2, md: 4 }, pb: 3 }}>
                  {/* Details Tab */}
                  <TabPanel value={tabValue} index={0}>
                    {/* Description */}
                    {selectedBook.description && (
                      <Box sx={{ mb: 4 }}>
                        <Typography
                          variant="h6"
                          sx={{ fontWeight: 700, mb: 2, color: "text.primary" }}
                        >
                          About this Book
                        </Typography>
                        <Typography
                          variant="body1"
                          sx={{
                            lineHeight: 1.9,
                            color: "text.secondary",
                            whiteSpace: "pre-line",
                          }}
                        >
                          {selectedBook.description}
                        </Typography>
                      </Box>
                    )}

                    {/* Book Details Grid */}
                    <Typography
                      variant="h6"
                      sx={{ fontWeight: 700, mb: 2, color: "text.primary" }}
                    >
                      Book Information
                    </Typography>
                    <Box
                      sx={{
                        display: "grid",
                        gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                        gap: 2,
                      }}
                    >
                      {selectedBook.isbn && (
                        <InfoItem
                          icon={<FingerprintIcon sx={{ color: "var(--blue-500)" }} />}
                          label="ISBN"
                          value={selectedBook.isbn}
                          iconBgColor="rgba(102,126,234,0.1)"
                        />
                      )}
                      {selectedBook.genre && (
                        <InfoItem
                          icon={<CategoryIcon sx={{ color: "var(--purple-600)" }} />}
                          label="Genre"
                          value={
                            <Chip
                              label={selectedBook.genre}
                              size="small"
                              sx={{
                                bgcolor: "rgba(168,85,247,0.1)",
                                color: "var(--purple-600)",
                                fontWeight: 600,
                                fontSize: "0.75rem",
                              }}
                            />
                          }
                          iconBgColor="rgba(168,85,247,0.1)"
                        />
                      )}
                      {selectedBook.publisher && (
                        <InfoItem
                          icon={<BusinessIcon sx={{ color: "var(--green-500)" }} />}
                          label="Publisher"
                          value={selectedBook.publisher}
                          iconBgColor="rgba(17,153,142,0.1)"
                        />
                      )}
                      {selectedBook.format && (
                        <InfoItem
                          icon={<MenuBookIcon sx={{ color: "var(--warning)" }} />}
                          label="Format"
                          value={selectedBook.format}
                          iconBgColor="rgba(245,158,11,0.1)"
                        />
                      )}
                      {selectedBook.is_available_online && (
                        <InfoItem
                          icon={<LanguageIcon sx={{ color: "var(--success)" }} />}
                          label="Online Access"
                          value={
                            <Chip
                              icon={<LanguageIcon sx={{ fontSize: 14 }} />}
                              label="Available Online"
                              size="small"
                              sx={{
                                bgcolor: "rgba(16,185,129,0.1)",
                                color: "var(--success)",
                                fontWeight: 600,
                                fontSize: "0.75rem",
                              }}
                            />
                          }
                          iconBgColor="rgba(16,185,129,0.1)"
                        />
                      )}
                    </Box>
                  </TabPanel>

                  {/* Preview Tab */}
                  {selectedBook.pdf_url && (
                    <TabPanel value={tabValue} index={1}>
                      <Typography
                        variant="h6"
                        sx={{ fontWeight: 700, color: "text.primary", mb: 2 }}
                      >
                        Book Preview
                      </Typography>
                      <Typography variant="body2" color="text.secondary" mb={3}>
                        Read the first 10 pages of this book
                      </Typography>
                      <PDFReaderEmbedded
                        fileUrl={getPdfUrl(selectedBook.pdf_url)}
                        maxPages={10}
                      />
                    </TabPanel>
                  )}

                  {/* AI Assistant Tab */}
                  {selectedBook.pdf_url && (
                    <TabPanel
                      value={tabValue}
                      index={selectedBook.pdf_url ? 2 : 1}
                    >
                      <Box sx={{ mb: 3, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
                        <Box
                          sx={{
                            width: 48,
                            height: 48,
                            borderRadius: 2,
                            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            mb: 1.5,
                          }}
                        >
                          <AutoAwesomeIcon sx={{ color: "white", fontSize: 28 }} />
                        </Box>
                        <Typography variant="h6" sx={{ fontWeight: 700, color: "text.primary" }}>
                          AI Book Assistant
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Ask anything about this book's content
                        </Typography>
                      </Box>

                      {/* Chat-like Interface */}
                      <Card
                        variant="outlined"
                        sx={{
                          borderRadius: 3,
                          bgcolor: (theme) =>
                            theme.palette.mode === "dark"
                              ? "rgba(255,255,255,0.02)"
                              : "rgba(0,0,0,0.01)",
                        }}
                      >
                        <CardContent sx={{ p: 3 }}>
                          {/* AI Response Area */}
                          <Box
                            sx={{
                              minHeight: 180,
                              maxHeight: 400,
                              overflowY: "auto",
                              mb: 3,
                              p: 2,
                              borderRadius: 2,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              bgcolor: (theme) =>
                                theme.palette.mode === "dark"
                                  ? "rgba(0,0,0,0.2)"
                                  : "rgba(0,0,0,0.02)",
                            }}
                          >
                            {aiAnswer ? (
                              <Fade in={true} style={{ width: "100%" }}>
                                <Box sx={{ width: "100%" }}>
                                  <Stack direction="row" spacing={1.5} alignItems="flex-start">
                                    <Box
                                      sx={{
                                        width: 32,
                                        height: 32,
                                        borderRadius: 1.5,
                                        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        flexShrink: 0,
                                      }}
                                    >
                                      <SmartToyIcon sx={{ color: "white", fontSize: 18 }} />
                                    </Box>
                                    <Box sx={{ flex: 1 }}>
                                      <Typography
                                        variant="caption"
                                        sx={{
                                          fontWeight: 600,
                                          color: "var(--blue-500)",
                                          display: "block",
                                          mb: 1,
                                        }}
                                      >
                                        AI Assistant
                                      </Typography>
                                      <Typography
                                        variant="body2"
                                        sx={{
                                          whiteSpace: "pre-wrap",
                                          lineHeight: 1.7,
                                          color: "text.primary",
                                        }}
                                      >
                                        {aiAnswer}
                                      </Typography>
                                    </Box>
                                  </Stack>
                                </Box>
                              </Fade>
                            ) : aiLoading ? (
                              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 2, p: 2, width: "100%" }}>
                                <CircularProgress size={24} sx={{ color: "var(--blue-500)" }} />
                                <Typography variant="body2" color="text.secondary">
                                  Analyzing book content...
                                </Typography>
                              </Box>
                            ) : (
                              <Box
                                sx={{
                                  display: "flex",
                                  flexDirection: "column",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  textAlign: "center",
                                  py: 2,
                                }}
                              >
                                <AutoAwesomeIcon sx={{ fontSize: 48, color: "text.disabled", mb: 2 }} />
                                <Typography variant="body2" color="text.secondary" textAlign="center">
                                  Ask a question about this book and the AI will analyze its content to provide an answer.
                                </Typography>
                              </Box>
                            )}
                          </Box>

                          {/* Input Area */}
                          <Stack direction="row" spacing={2} alignItems="flex-end">
                            <TextField
                              fullWidth
                              placeholder="e.g., What are the main themes of this book?"
                              variant="outlined"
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
                                  bgcolor: (theme) =>
                                    theme.palette.mode === "dark"
                                      ? "rgba(255,255,255,0.05)"
                                      : "white",
                                },
                              }}
                            />
                            <Zoom in={true}>
                              <IconButton
                                onClick={handleAskAI}
                                disabled={!aiQuestion.trim() || aiLoading}
                                sx={{
                                  width: 48,
                                  height: 48,
                                  borderRadius: 2,
                                  bgcolor: "var(--blue-500)",
                                  color: "white",
                                  "&:hover": {
                                    bgcolor: "var(--blue-700)",
                                  },
                                  "&:disabled": {
                                    bgcolor: "var(--gray-200)",
                                    color: "var(--gray-400)",
                                  },
                                }}
                              >
                                {aiLoading ? (
                                  <CircularProgress size={20} color="inherit" />
                                ) : (
                                  <SendIcon />
                                )}
                              </IconButton>
                            </Zoom>
                          </Stack>
                        </CardContent>
                      </Card>
                    </TabPanel>
                  )}

                  {/* Reviews Tab */}
                  <TabPanel
                    value={tabValue}
                    index={selectedBook.pdf_url ? 3 : 1}
                  >
                    <ReviewSection
                      bookId={selectedBook.id}
                      onStatsUpdate={setReviewStats}
                    />
                  </TabPanel>
                </Box>
              </Paper>
            </Box>
          </Fade>
        </Box>
      </Container>

      {/* Mobile Speed Dial FAB */}
      {isMobile && (
        <SpeedDial
          ariaLabel="Quick actions"
          sx={{
            position: "fixed",
            bottom: 24,
            right: 24,
          }}
          icon={<SpeedDialIcon />}
          onClose={() => setFabOpen(false)}
          onOpen={() => setFabOpen(true)}
          open={fabOpen}
          FabProps={{
            sx: {
              bgcolor: "var(--blue-500)",
              "&:hover": { bgcolor: "var(--blue-700)" },
            },
          }}
        >
          {speedDialActions.map((action) => (
            <SpeedDialAction
              key={action.name}
              icon={action.icon}
              tooltipTitle={action.name}
              tooltipOpen
              onClick={() => {
                action.onClick();
                setFabOpen(false);
              }}
              FabProps={{
                disabled: action.disabled,
              }}
            />
          ))}
        </SpeedDial>
      )}

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={3000}
        onClose={() => setSnackbarOpen(false)}
        message={snackbarMessage}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      />
    </Box>
  );
};
