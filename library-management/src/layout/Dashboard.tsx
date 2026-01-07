import {
  Box,
  Typography,
  Paper,
  Stack,
  Container,
  Button,
  useTheme,
  alpha,
} from "@mui/material";
import { EUserRole } from "../constants/enum";
import QrCodeScannerIcon from "@mui/icons-material/QrCodeScanner";
import NewReleasesIcon from "@mui/icons-material/NewReleases";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import LocalLibraryIcon from "@mui/icons-material/LocalLibrary";
import AutoStoriesIcon from "@mui/icons-material/AutoStories";
import RecommendIcon from "@mui/icons-material/Recommend";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { useState, useEffect } from "react";
import { QRScanner } from "../features/books/components/QRScanner";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  clearCreatedRequest,
  fetchLendingRequestById,
  confirmLendingRequest,
  clearCurrentRequest,
} from "../features/lendings/slice/lendingSlice";
import { LendingRequestDialog } from "../features/lendings/components/LendingRequestDialog";
import { BookCarousel } from "../features/books/components/BookCarousel";
import {
  fetchNewBooks,
  fetchPopularBooks,
} from "../features/books/api/books.api";
import type { Book } from "../features/books/types/books.type";
import { useNavigate } from "react-router";

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good Morning";
  if (hour < 17) return "Good Afternoon";
  return "Good Evening";
};

export const Dashboard = () => {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const currentRequest = useAppSelector((s) => s.lendings.currentRequest);
  const account = useAppSelector((s) => s.account.account);
  const recommendedBooks = useAppSelector((s) => s.books.recommendBooks);
  const [openQRScan, setOpenQRScan] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);

  // Stats state
  const [newBooks, setNewBooks] = useState<Book[]>([]);
  const [popularViewedBooks, setPopularViewedBooks] = useState<Book[]>([]);
  const [popularBorrowedBooks, setPopularBorrowedBooks] = useState<Book[]>([]);
  const [loadingNew, setLoadingNew] = useState(true);
  const [loadingPopular, setLoadingPopular] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        setLoadingNew(true);
        const newBooksData = await fetchNewBooks(10);
        setNewBooks(newBooksData.books || []);
      } catch (error) {
        console.error("Failed to load new books:", error);
      } finally {
        setLoadingNew(false);
      }

      try {
        setLoadingPopular(true);
        const [viewedData, borrowedData] = await Promise.all([
          fetchPopularBooks("views", 10),
          fetchPopularBooks("borrows", 10),
        ]);
        setPopularViewedBooks(viewedData.books || []);
        setPopularBorrowedBooks(borrowedData.books || []);
      } catch (error) {
        console.error("Failed to load popular books:", error);
      } finally {
        setLoadingPopular(false);
      }
    };

    loadStats();
  }, []);

  const handleQRClick = () => {
    setOpenQRScan(true);
  };

  const handleQRScanSuccess = async (decodedText: string) => {
    console.log("QR Code scanned:", decodedText);
    setOpenDialog(false);

    try {
      const requestId = decodedText.trim();
      await dispatch(fetchLendingRequestById(requestId)).unwrap();
      setOpenDialog(true);
    } catch (err) {
      console.log(err);
    }
  };

  const handleConfirmLending = async (requestId: string) => {
    try {
      await dispatch(confirmLendingRequest(requestId)).unwrap();
      setOpenDialog(false);
      dispatch(clearCurrentRequest());
    } catch (err) {
      console.log(err);
    }
  };

  const handleDialogClose = () => {
    setOpenDialog(false);
    dispatch(clearCreatedRequest());
  };

  const userName = account?.name?.split(" ")[0] || "Reader";
  const isLibrarian = account?.role === EUserRole.LIBRARIAN || account?.role === EUserRole.ADMIN;

  return (
    <Box sx={{ pb: 4 }}>
      <Container maxWidth="lg">
        {/* Enhanced Hero Banner */}
        <Paper
          elevation={0}
          sx={{
            background:
              theme.palette.mode === "dark"
                ? `linear-gradient(135deg, ${alpha(theme.palette.primary.dark, 0.9)} 0%, ${alpha(theme.palette.secondary.dark, 0.8)} 100%)`
                : `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
            color: "white",
            p: { xs: 3, md: 5 },
            borderRadius: 4,
            mb: 4,
            mt: 2,
            position: "relative",
            overflow: "hidden",
            "&::before": {
              content: '""',
              position: "absolute",
              top: "-50%",
              right: "-15%",
              width: "500px",
              height: "500px",
              background:
                "radial-gradient(circle, rgba(255, 255, 255, 0.15) 0%, transparent 70%)",
              borderRadius: "50%",
            },
            "&::after": {
              content: '""',
              position: "absolute",
              bottom: "-40%",
              left: "-10%",
              width: "350px",
              height: "350px",
              background:
                "radial-gradient(circle, rgba(255, 255, 255, 0.1) 0%, transparent 70%)",
              borderRadius: "50%",
            },
          }}
        >
          <Stack
            direction={{ xs: "column", md: "row" }}
            alignItems="center"
            justifyContent="space-between"
            spacing={3}
            sx={{ position: "relative", zIndex: 1 }}
          >
            <Box>
              <Typography
                variant="h3"
                sx={{
                  fontWeight: 800,
                  letterSpacing: "-0.5px",
                  fontSize: { xs: "1.8rem", md: "2.5rem" },
                  mb: 1,
                  color: "white",
                }}
              >
                {getGreeting()}, {userName}! 👋
              </Typography>
              <Typography
                variant="h6"
                sx={{
                  opacity: 0.9,
                  fontWeight: 400,
                  fontSize: { xs: "1rem", md: "1.2rem" },
                  color: "white",
                }}
              >
                Discover your next great read from our collection
              </Typography>
            </Box>
            <Box
              sx={{
                display: { xs: "none", md: "flex" },
                alignItems: "center",
                gap: 2,
              }}
            >
              <AutoStoriesIcon
                sx={{
                  fontSize: 80,
                  opacity: 0.3,
                  color: "white",
                  animation: "pulse 3s ease-in-out infinite",
                  "@keyframes pulse": {
                    "0%, 100%": { opacity: 0.3, transform: "scale(1)" },
                    "50%": { opacity: 0.5, transform: "scale(1.05)" },
                  },
                }}
              />
            </Box>
          </Stack>
        </Paper>

        {/* Book Carousels Section */}
        <Box sx={{ mb: 4 }}>
          {/* Recommended for You Section - Only for Members */}
          {!isLibrarian && recommendedBooks.length > 0 && (
            <BookCarousel
              title="Recommended for You"
              books={recommendedBooks}
              loading={false}
              icon={<RecommendIcon sx={{ color: "#ec4899" }} />}
              viewAllLink="/app/browse?category=recommended"
            />
          )}

          {/* New Arrivals Section */}
          <BookCarousel
            title="New Arrivals"
            books={newBooks}
            loading={loadingNew}
            icon={<NewReleasesIcon sx={{ color: theme.palette.primary.main }} />}
            viewAllLink="/app/browse?category=new"
          />

          {/* Popular by Views Section */}
          <BookCarousel
            title="Trending Now"
            books={popularViewedBooks}
            loading={loadingPopular}
            icon={<TrendingUpIcon sx={{ color: theme.palette.secondary.main }} />}
            viewAllLink="/app/browse?category=trending"
          />

          {/* Popular by Borrows Section */}
          <BookCarousel
            title="Most Borrowed"
            books={popularBorrowedBooks}
            loading={loadingPopular}
            icon={<LocalLibraryIcon sx={{ color: theme.palette.success.main }} />}
            viewAllLink="/app/browse?category=borrowed"
          />
        </Box>

        {/* Browse All Books CTA */}
        <Paper
          elevation={0}
          sx={{
            p: 4,
            borderRadius: 3,
            background: (theme) =>
              theme.palette.mode === "dark"
                ? "linear-gradient(135deg, rgba(102,126,234,0.15) 0%, rgba(118,75,162,0.15) 100%)"
                : "linear-gradient(135deg, rgba(102,126,234,0.08) 0%, rgba(118,75,162,0.08) 100%)",
            border: "1px solid",
            borderColor: (theme) =>
              theme.palette.mode === "dark"
                ? "rgba(255,255,255,0.1)"
                : "rgba(102,126,234,0.2)",
            textAlign: "center",
          }}
        >
          <Stack alignItems="center" spacing={2}>
            <Box
              sx={{
                width: 64,
                height: 64,
                borderRadius: 3,
                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <AutoStoriesIcon sx={{ fontSize: 32, color: "white" }} />
            </Box>
            <Typography variant="h5" fontWeight={700} color="text.primary">
              Explore Our Full Collection
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 500 }}>
              Browse all available books with advanced search and filtering options
            </Typography>
            <Button
              variant="contained"
              size="large"
              endIcon={<ArrowForwardIcon />}
              onClick={() => navigate("/app/browse")}
              sx={{
                mt: 1,
                px: 4,
                py: 1.5,
                borderRadius: 2,
                textTransform: "none",
                fontWeight: 600,
                fontSize: "1rem",
                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                "&:hover": {
                  background: "linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%)",
                  transform: "translateY(-2px)",
                  boxShadow: "0 8px 25px rgba(102,126,234,0.4)",
                },
                transition: "all 0.3s ease",
              }}
            >
              Browse All Books
            </Button>
          </Stack>
        </Paper>
      </Container>

      {/* Enhanced QR Button */}
      <Button
        sx={{
          position: "fixed",
          bottom: 24,
          right: 24,
          zIndex: 9999,
          width: 70,
          height: 70,
          borderRadius: "50%",
          boxShadow: "0 8px 25px rgba(0,0,0,0.3)",
          background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
          transition: "all 0.3s ease",
          "&:hover": {
            transform: "scale(1.1)",
            boxShadow: "0 12px 35px rgba(0,0,0,0.4)",
          },
        }}
        variant="contained"
        onClick={() => handleQRClick()}
      >
        <QrCodeScannerIcon fontSize="large" />
      </Button>

      <QRScanner
        open={openQRScan}
        onClose={() => setOpenQRScan(false)}
        onScanSuccess={handleQRScanSuccess}
      />

      <LendingRequestDialog
        open={openDialog}
        onClose={handleDialogClose}
        requestData={currentRequest}
        onConfirm={handleConfirmLending}
      />
    </Box>
  );
};
