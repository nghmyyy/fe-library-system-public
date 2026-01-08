import {
  Box,
  Button,
  Card,
  Typography,
  CircularProgress,
  Container,
  Paper,
  Stack,
  Chip,
  Tabs,
  Tab,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import HourglassEmptyIcon from "@mui/icons-material/HourglassEmpty";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import { useState, useMemo, useEffect } from "react";
import { AddNewBookDialog } from "../components/AddNewBookDialog";
import { EUserRole } from "../../../constants/enum";
import { ListBook } from "../components/ListBook";
import { RacksTab } from "../components/RacksTab";
import { useAppSelector, useAppDispatch } from "../../../store/hooks";
import type { Book } from "../types/books.type";
import { getAvailableBooks } from "../slice/booksSlice";


const getAvailabilityStatus = (book: Book) => {
  const available = book.available_copies || 0;
  const total = book.total_copies || 0;

  if (total === 0) return "NO_COPIES";
  if (available > 0) return "AVAILABLE";
  return "ALL_CHECKED_OUT";
};

export const ManageBooks = () => {
  const dispatch = useAppDispatch();
  const [showAddBookDialog, setShowAddBookDialog] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const books = useAppSelector((state) => state.books.books);
  const loading = useAppSelector((state) => state.books.loading);
  const availableBooksData = useAppSelector((state) => state.books.availableBooksData);

  // Fetch availability summary on mount for accurate stats
  useEffect(() => {
    dispatch(getAvailableBooks());
  }, [dispatch]);

  const handleShowAddBookDialog = () => {
    setShowAddBookDialog(true);
  };

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  const stats = useMemo(() => {
    // Use availableBooksData for accurate stats if available
    if (availableBooksData && availableBooksData.books) {
      const summaryBooks = availableBooksData.books;
      return {
        total: availableBooksData.total_books,
        available: summaryBooks.filter(
          (book) => book.availability_status === "Available"
        ).length,
        noCopies: summaryBooks.filter(
          (book) => book.availability_status === "No Copies"
        ).length,
        allCheckedOut: summaryBooks.filter(
          (book) => book.availability_status === "All Checked Out"
        ).length,
      };
    }
    // Fallback to books array if summary not loaded yet
    return {
      total: books.length,
      available: books.filter(
        (book) => getAvailabilityStatus(book) === "AVAILABLE"
      ).length,
      noCopies: books.filter(
        (book) => getAvailabilityStatus(book) === "NO_COPIES"
      ).length,
      allCheckedOut: books.filter(
        (book) => getAvailabilityStatus(book) === "ALL_CHECKED_OUT"
      ).length,
    };
  }, [availableBooksData, books]);

  if (loading && books.length === 0) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="400px"
      >
        <CircularProgress size={60} sx={{ color: "var(--primary)" }} />
      </Box>
    );
  }

  return (
    <Box sx={{ bgcolor: "var(--bg-primary)", minHeight: "100vh", py: 4 }}>
      <Container maxWidth="xl">
        {/* Hero Header Section */}
        <Paper
          elevation={0}
          sx={{
            background:
              "linear-gradient(135deg, var(--gradient-purple-start) 0%, var(--gradient-purple-end) 100%)",
            color: "var(--text-inverse)",
            p: 4,
            borderRadius: 3,
            mb: 4,
            my: 2,
            boxShadow: "var(--shadow-xl)",
            position: "relative",
            overflow: "hidden",
            "&::before": {
              content: '""',
              position: "absolute",
              top: "-50%",
              right: "-10%",
              width: "600px",
              height: "600px",
              background:
                "radial-gradient(circle, rgba(255, 255, 255, 0.1) 0%, transparent 70%)",
              borderRadius: "50%",
            },
            "&::after": {
              content: '""',
              position: "absolute",
              bottom: "-30%",
              left: "-5%",
              width: "400px",
              height: "400px",
              background:
                "radial-gradient(circle, rgba(255, 255, 255, 0.08) 0%, transparent 70%)",
              borderRadius: "50%",
            },
          }}
        >
          <Box
            sx={{
              position: "relative",
              zIndex: 1,
              display: "flex",
              flexDirection: "row",
              justifyContent: "space-between",
            }}
          >
            <Stack direction="row" alignItems="center" spacing={2} mb={2}>
              <Box>
                <Typography
                  variant="h3"
                  sx={{
                    fontWeight: 800,
                    letterSpacing: "-0.5px",
                  }}
                >
                  Book Management
                </Typography>
                <Typography
                  variant="body1"
                  sx={{
                    opacity: 0.95,
                    fontSize: "1.1rem",
                    mt: 0.5,
                  }}
                >
                  Manage your library collection with ease
                </Typography>
              </Box>
            </Stack>

            {/* Action Button */}
            <Button
              variant="contained"
              size="large"
              startIcon={<AddIcon />}
              onClick={handleShowAddBookDialog}
              sx={{
                bgcolor: "var(--surface)",
                color: "var(--primary)",
                fontWeight: 700,
                fontSize: "1rem",
                textTransform: "none",
                px: 4,
                py: 1.5,
                borderRadius: 2,
                boxShadow: "var(--shadow-lg)",
                "&:hover": {
                  bgcolor: "var(--surface-hover)",
                  transform: "translateY(-2px)",
                  boxShadow: "var(--shadow-xl)",
                },
                transition: "all 0.3s ease",
              }}
            >
              Add New Book
            </Button>
          </Box>
        </Paper>

        {/* Tabs Navigation */}
        <Paper sx={{ borderRadius: 2, mb: 3 }}>
          <Tabs
            value={activeTab}
            onChange={handleTabChange}
            variant="fullWidth"
            sx={{
              "& .MuiTab-root": {
                fontWeight: 600,
                fontSize: "1rem",
                textTransform: "none",
                py: 2,
              },
              "& .Mui-selected": {
                color: "var(--primary)",
              },
              "& .MuiTabs-indicator": {
                backgroundColor: "var(--primary)",
                height: 3,
              },
            }}
          >
            <Tab
              icon={<MenuBookIcon />}
              iconPosition="start"
              label="Books"
            />
            <Tab
              icon={<Inventory2Icon />}
              iconPosition="start"
              label="Racks"
            />
          </Tabs>
        </Paper>

        {/* Tab Content */}
        {activeTab === 0 && (
          <>
            {/* Stats Cards Grid */}
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "repeat(2, 1fr)",
                  md: "repeat(4, 1fr)",
                },
                gap: 3,
                mb: 4,
                mx: 2,
              }}
            >
              {/* Total Books */}
              <Card
                sx={{
                  p: 3,
                  borderRadius: 3,
                  bgcolor: "var(--surface)",
                  border: "2px solid var(--primary)",
                  position: "relative",
                  overflow: "hidden",
                  transition: "all 0.3s ease",
                  "&:hover": {
                    transform: "translateY(-4px)",
                    boxShadow: "var(--shadow-xl)",
                    borderColor: "var(--primary-hover)",
                  },
                }}
              >
                <Stack spacing={1} sx={{ position: "relative", zIndex: 1 }}>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <Box
                      sx={{
                        p: 1,
                        borderRadius: 2,
                        bgcolor: "var(--primary-lightest)",
                        display: "flex",
                        alignItems: "center",
                      }}
                    >
                      <MenuBookIcon
                        sx={{ fontSize: 28, color: "var(--primary)" }}
                      />
                    </Box>
                    <Chip
                      label="Total"
                      size="small"
                      sx={{
                        bgcolor: "var(--primary-lightest)",
                        color: "var(--primary)",
                        fontWeight: 600,
                        fontSize: "0.7rem",
                      }}
                    />
                  </Stack>
                  <Typography
                    variant="h3"
                    sx={{
                      fontWeight: 800,
                      fontSize: "2.5rem",
                      color: "var(--primary)",
                    }}
                  >
                    {stats.total}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      color: "var(--text-secondary)",
                      fontWeight: 500,
                    }}
                  >
                    All Books in Library
                  </Typography>
                </Stack>
              </Card>

              {/* Available Books */}
              <Card
                sx={{
                  p: 3,
                  borderRadius: 3,
                  bgcolor: "var(--surface)",
                  border: "2px solid var(--status-available)",
                  position: "relative",
                  overflow: "hidden",
                  transition: "all 0.3s ease",
                  "&:hover": {
                    transform: "translateY(-4px)",
                    boxShadow: "var(--shadow-xl)",
                    borderColor: "var(--status-available-hover)",
                  },
                }}
              >
                <Stack spacing={1} sx={{ position: "relative", zIndex: 1 }}>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <Box
                      sx={{
                        p: 1,
                        borderRadius: 2,
                        bgcolor: "var(--status-available-light)",
                        display: "flex",
                        alignItems: "center",
                      }}
                    >
                      <CheckCircleIcon
                        sx={{ fontSize: 28, color: "var(--status-available)" }}
                      />
                    </Box>
                    <Chip
                      label="Available"
                      size="small"
                      sx={{
                        bgcolor: "var(--status-available-light)",
                        color: "var(--status-available)",
                        fontWeight: 600,
                        fontSize: "0.7rem",
                      }}
                    />
                  </Stack>
                  <Typography
                    variant="h3"
                    sx={{
                      fontWeight: 800,
                      fontSize: "2.5rem",
                      color: "var(--status-available)",
                    }}
                  >
                    {stats.available}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      color: "var(--text-secondary)",
                      fontWeight: 500,
                    }}
                  >
                    Ready to Borrow
                  </Typography>
                </Stack>
              </Card>

              {/* All Checked Out */}
              <Card
                sx={{
                  p: 3,
                  borderRadius: 3,
                  bgcolor: "var(--surface)",
                  border: "2px solid var(--status-checked-out)",
                  position: "relative",
                  overflow: "hidden",
                  transition: "all 0.3s ease",
                  "&:hover": {
                    transform: "translateY(-4px)",
                    boxShadow: "var(--shadow-xl)",
                    borderColor: "var(--status-checked-out-hover)",
                  },
                }}
              >
                <Stack spacing={1} sx={{ position: "relative", zIndex: 1 }}>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <Box
                      sx={{
                        p: 1,
                        borderRadius: 2,
                        bgcolor: "var(--status-checked-out-light)",
                        display: "flex",
                        alignItems: "center",
                      }}
                    >
                      <HourglassEmptyIcon
                        sx={{ fontSize: 28, color: "var(--status-checked-out)" }}
                      />
                    </Box>
                    <Chip
                      label="Checked Out"
                      size="small"
                      sx={{
                        bgcolor: "var(--status-checked-out-light)",
                        color: "var(--status-checked-out)",
                        fontWeight: 600,
                        fontSize: "0.7rem",
                      }}
                    />
                  </Stack>
                  <Typography
                    variant="h3"
                    sx={{
                      fontWeight: 800,
                      fontSize: "2.5rem",
                      color: "var(--status-checked-out)",
                    }}
                  >
                    {stats.allCheckedOut}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      color: "var(--text-secondary)",
                      fontWeight: 500,
                    }}
                  >
                    Currently Borrowed
                  </Typography>
                </Stack>
              </Card>

              {/* No Copies */}
              <Card
                sx={{
                  p: 3,
                  borderRadius: 3,
                  bgcolor: "var(--surface)",
                  border: "2px solid var(--status-no-copies)",
                  position: "relative",
                  overflow: "hidden",
                  transition: "all 0.3s ease",
                  "&:hover": {
                    transform: "translateY(-4px)",
                    boxShadow: "var(--shadow-xl)",
                    borderColor: "var(--status-no-copies-hover)",
                  },
                }}
              >
                <Stack spacing={1} sx={{ position: "relative", zIndex: 1 }}>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <Box
                      sx={{
                        p: 1,
                        borderRadius: 2,
                        bgcolor: "var(--status-no-copies-light)",
                        display: "flex",
                        alignItems: "center",
                      }}
                    >
                      <CancelIcon
                        sx={{ fontSize: 28, color: "var(--status-no-copies)" }}
                      />
                    </Box>
                    <Chip
                      label="No Copies"
                      size="small"
                      sx={{
                        bgcolor: "var(--status-no-copies-light)",
                        color: "var(--status-no-copies)",
                        fontWeight: 600,
                        fontSize: "0.7rem",
                      }}
                    />
                  </Stack>
                  <Typography
                    variant="h3"
                    sx={{
                      fontWeight: 800,
                      fontSize: "2.5rem",
                      color: "var(--status-no-copies)",
                    }}
                  >
                    {stats.noCopies}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      color: "var(--text-secondary)",
                      fontWeight: 500,
                    }}
                  >
                    Out of Stock
                  </Typography>
                </Stack>
              </Card>
            </Box>

            {/* Book List with userRole prop */}
            <ListBook
              userRole={EUserRole.LIBRARIAN}
              showFilters={true}
              itemsPerPage={12}
            />
          </>
        )}

        {/* Racks Tab Content */}
        {activeTab === 1 && <RacksTab />}

        {/* Add Book Dialog */}
        {showAddBookDialog && (
          <AddNewBookDialog
            open={showAddBookDialog}
            onClose={() => {
              setShowAddBookDialog(false);
            }}
          />
        )}
      </Container>
    </Box>
  );
};
