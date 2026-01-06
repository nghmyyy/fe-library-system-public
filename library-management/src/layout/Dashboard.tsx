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
import { ListBook } from "../features/books/components/ListBook";
import { EUserRole } from "../constants/enum";
import QrCodeScannerIcon from "@mui/icons-material/QrCodeScanner";
import NewReleasesIcon from "@mui/icons-material/NewReleases";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import LocalLibraryIcon from "@mui/icons-material/LocalLibrary";
import AutoStoriesIcon from "@mui/icons-material/AutoStories";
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

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good Morning";
  if (hour < 17) return "Good Afternoon";
  return "Good Evening";
};

export const Dashboard = () => {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const currentRequest = useAppSelector((s) => s.lendings.currentRequest);
  const account = useAppSelector((s) => s.account.account);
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
          {/* New Arrivals Section */}
          <BookCarousel
            title="New Arrivals"
            books={newBooks}
            loading={loadingNew}
            icon={<NewReleasesIcon sx={{ color: theme.palette.primary.main }} />}
          />

          {/* Popular by Views Section */}
          <BookCarousel
            title="Trending Now"
            books={popularViewedBooks}
            loading={loadingPopular}
            icon={<TrendingUpIcon sx={{ color: theme.palette.secondary.main }} />}
          />

          {/* Popular by Borrows Section */}
          <BookCarousel
            title="Most Borrowed"
            books={popularBorrowedBooks}
            loading={loadingPopular}
            icon={<LocalLibraryIcon sx={{ color: theme.palette.success.main }} />}
          />
        </Box>
      </Container>

      {/* All Books Section with Header */}
      <Container maxWidth="lg" sx={{ mb: 2 }}>
        <Typography
          variant="h5"
          sx={{
            fontWeight: 700,
            mb: 2,
            display: "flex",
            alignItems: "center",
            gap: 1,
          }}
        >
          <AutoStoriesIcon color="action" />
          Browse All Books
        </Typography>
      </Container>

      <ListBook
        userRole={EUserRole.MEMBER}
        showFilters={true}
        itemsPerPage={12}
        containerMaxWidth={"lg"}
      />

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
