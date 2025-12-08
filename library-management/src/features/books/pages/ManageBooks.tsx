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
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import HourglassEmptyIcon from "@mui/icons-material/HourglassEmpty";
import { useState, useMemo } from "react";
import { AddNewBookDialog } from "../components/AddNewBookDialog";
import { EDialogMode, EUserRole } from "../../../constants/enum";
import { ListBook } from "../components/ListBook";
import { useAppSelector } from "../../../store/hooks";
import type { Book } from "../types/books.type";

const getAvailabilityStatus = (book: Book) => {
  const available = book.available_copies || 0;
  const total = book.total_copies || 0;

  if (total === 0) return "NO_COPIES";
  if (available > 0) return "AVAILABLE";
  return "ALL_CHECKED_OUT";
};

export const ManageBooks = () => {
  const [showAddBookDialog, setShowAddBookDialog] = useState(false);
  const books = useAppSelector((state) => state.books.books);
  const loading = useAppSelector((state) => state.books.loading);

  const handleShowAddBookDialog = () => {
    setShowAddBookDialog(true);
  };

  const stats = useMemo(() => {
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
  }, [books]);

  if (loading && books.length === 0) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="400px"
      >
        <CircularProgress size={60} sx={{ color: "#4a6fa5" }} />
      </Box>
    );
  }

  return (
    <Box sx={{ bgcolor: "white", minHeight: "100vh", py: 4 }}>
      <Container maxWidth="xl">
        {/* Hero Header Section */}
        <Paper
          elevation={0}
          sx={{
            color: "white",
            p: 4,
            borderRadius: 3,
            mb: 4,
            my: 2,
            boxShadow: "0 4px 20px rgba(102, 126, 234, 0.15)",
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
                bgcolor: "white",
                color: "#667eea",
                fontWeight: 700,
                fontSize: "1rem",
                textTransform: "none",
                px: 4,
                py: 1.5,
                borderRadius: 2,
                boxShadow: "0 4px 14px rgba(0, 0, 0, 0.15)",
                "&:hover": {
                  bgcolor: "rgba(255, 255, 255, 0.95)",
                  transform: "translateY(-2px)",
                  boxShadow: "0 6px 20px rgba(0, 0, 0, 0.2)",
                },
                transition: "all 0.3s ease",
              }}
            >
              Add New Book
            </Button>
          </Box>
        </Paper>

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
              bgcolor: "white",
              border: "2px solid #667eea",
              position: "relative",
              overflow: "hidden",
              transition: "all 0.3s ease",
              "&:hover": {
                transform: "translateY(-4px)",
                boxShadow: "0 12px 24px rgba(102, 126, 234, 0.15)",
                borderColor: "#764ba2",
              },
            }}
          >
            <Stack spacing={1} sx={{ position: "relative", zIndex: 1 }}>
              <Stack direction="row" alignItems="center" spacing={1}>
                <Box
                  sx={{
                    p: 1,
                    borderRadius: 2,
                    bgcolor: "rgba(102, 126, 234, 0.1)",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <MenuBookIcon sx={{ fontSize: 28, color: "#667eea" }} />
                </Box>
                <Chip
                  label="Total"
                  size="small"
                  sx={{
                    bgcolor: "rgba(102, 126, 234, 0.1)",
                    color: "#667eea",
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
                  color: "#667eea",
                }}
              >
                {stats.total}
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  color: "text.secondary",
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
              bgcolor: "white",
              border: "2px solid #11998e",
              position: "relative",
              overflow: "hidden",
              transition: "all 0.3s ease",
              "&:hover": {
                transform: "translateY(-4px)",
                boxShadow: "0 12px 24px rgba(17, 153, 142, 0.15)",
                borderColor: "#38ef7d",
              },
            }}
          >
            <Stack spacing={1} sx={{ position: "relative", zIndex: 1 }}>
              <Stack direction="row" alignItems="center" spacing={1}>
                <Box
                  sx={{
                    p: 1,
                    borderRadius: 2,
                    bgcolor: "rgba(17, 153, 142, 0.1)",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <CheckCircleIcon sx={{ fontSize: 28, color: "#11998e" }} />
                </Box>
                <Chip
                  label="Available"
                  size="small"
                  sx={{
                    bgcolor: "rgba(17, 153, 142, 0.1)",
                    color: "#11998e",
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
                  color: "#11998e",
                }}
              >
                {stats.available}
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  color: "text.secondary",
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
              bgcolor: "white",
              border: "2px solid #f093fb",
              position: "relative",
              overflow: "hidden",
              transition: "all 0.3s ease",
              "&:hover": {
                transform: "translateY(-4px)",
                boxShadow: "0 12px 24px rgba(240, 147, 251, 0.15)",
                borderColor: "#f093fb",
              },
            }}
          >
            <Stack spacing={1} sx={{ position: "relative", zIndex: 1 }}>
              <Stack direction="row" alignItems="center" spacing={1}>
                <Box
                  sx={{
                    p: 1,
                    borderRadius: 2,
                    bgcolor: "rgba(240, 147, 251, 0.1)",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <HourglassEmptyIcon sx={{ fontSize: 28, color: "#f093fb" }} />
                </Box>
                <Chip
                  label="Checked Out"
                  size="small"
                  sx={{
                    bgcolor: "rgba(240, 147, 251, 0.1)",
                    color: "#f093fb",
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
                  color: "#f093fb",
                }}
              >
                {stats.allCheckedOut}
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  color: "text.secondary",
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
              bgcolor: "white",
              border: "2px solid #fa709a",
              position: "relative",
              overflow: "hidden",
              transition: "all 0.3s ease",
              "&:hover": {
                transform: "translateY(-4px)",
                boxShadow: "0 12px 24px rgba(250, 112, 154, 0.15)",
                borderColor: "#fa709a",
              },
            }}
          >
            <Stack spacing={1} sx={{ position: "relative", zIndex: 1 }}>
              <Stack direction="row" alignItems="center" spacing={1}>
                <Box
                  sx={{
                    p: 1,
                    borderRadius: 2,
                    bgcolor: "rgba(250, 112, 154, 0.1)",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <CancelIcon sx={{ fontSize: 28, color: "#fa709a" }} />
                </Box>
                <Chip
                  label="No Copies"
                  size="small"
                  sx={{
                    bgcolor: "rgba(250, 112, 154, 0.1)",
                    color: "#fa709a",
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
                  color: "#fa709a",
                }}
              >
                {stats.noCopies}
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  color: "text.secondary",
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

        {/* Add Book Dialog */}
        {showAddBookDialog && (
          <AddNewBookDialog
            open={showAddBookDialog}
            onClose={() => {
              setShowAddBookDialog(false);
            }}
            mode={EDialogMode.ADD}
          />
        )}
      </Container>
    </Box>
  );
};
