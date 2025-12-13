import {
  Box,
  Button,
  Card,
  CardContent,
  CardMedia,
  Typography,
  Chip,
  Stack,
} from "@mui/material";
import type { Book } from "../types/books.type";
import { EBookStatus, EUserRole } from "../../../constants/enum";
import { getPdfUrl } from "../../../utils";
import { useAppSelector } from "../../../store/hooks";

type BookItemsProps = {
  role: EUserRole;
  book: Book;
  onViewDetail?: (book: Book) => void;
  onBorrow?: (book: Book) => void;
  onEditBook?: (book: Book) => void;
};

export const BookItems = ({
  book,
  role,
  onViewDetail,
  onBorrow,
  onEditBook,
}: BookItemsProps) => {
  const isAvailable = (book.available_copies || 0) > 0;
  const isMember = role === EUserRole.MEMBER;
  const myId = useAppSelector((s) => s.account.account?.role);
  const getStatusColor = (status: string) => {
    switch (status) {
      case EBookStatus.AVAILABLE:
        return "success";
      case EBookStatus.ALL_CHECKED_OUT:
        return "warning";
      case EBookStatus.NO_COPIES:
        return "error";
      default:
        return "default";
    }
  };

  return (
    <Card
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        borderRadius: 2,
        transition: "all 0.3s ease",
        "&:hover": {
          transform: "translateY(-8px)",
          boxShadow: "0 12px 28px rgba(0, 0, 0, 0.15)",
        },
      }}
    >
      {/* Book Cover */}
      <Box sx={{ position: "relative", paddingTop: "150%" }}>
        <CardMedia
          component="img"
          image={getPdfUrl(book.cover_url)}
          alt={book.title}
          sx={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            background:
              "linear-gradient(135deg, var(--blue-100) 0%, var(--blue-200) 100%)",
          }}
        />

        {/* Status Badge */}
        <Chip
          label={book.status}
          color={getStatusColor(book.status)}
          size="small"
          sx={{
            position: "absolute",
            top: 12,
            right: 12,
            fontWeight: 600,
            fontSize: "0.75rem",
            backdropFilter: "blur(10px)",
            "& .MuiChip-label": {
              display: "flex",
              alignItems: "center",
              gap: 0.5,
              "&::before": {
                content: '"•"',
                fontSize: "1.2rem",
              },
            },
          }}
        />

        {/* Online Available Badge */}
        {book.is_available_online && (
          <Chip
            label="Online"
            size="small"
            sx={{
              position: "absolute",
              bottom: 12,
              left: 12,
              bgcolor: "rgba(0, 0, 0, 0.7)",
              color: "white",
              fontWeight: 600,
              fontSize: "0.7rem",
              backdropFilter: "blur(10px)",
            }}
          />
        )}

        {/* Copies Badge */}
        <Chip
          label={`${book.available_copies || 0}/${book.total_copies || 0}`}
          size="small"
          sx={{
            position: "absolute",
            bottom: 12,
            right: 12,
            bgcolor: "rgba(255, 255, 255, 0.9)",
            fontWeight: 600,
            fontSize: "0.7rem",
            backdropFilter: "blur(10px)",
          }}
        />
      </Box>

      {/* Book Info */}
      <CardContent
        sx={{
          flexGrow: 1,
          display: "flex",
          flexDirection: "column",
          p: 2,
        }}
      >
        {/* Title */}
        <Typography
          variant="h6"
          sx={{
            fontWeight: 600,
            fontSize: "1rem",
            lineHeight: 1.4,
            mb: 1,
            overflow: "hidden",
            textOverflow: "ellipsis",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            minHeight: "2.8em",
            color: "text.primary",
          }}
        >
          {book.title}
        </Typography>

        {/* Author */}
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            mb: 1.5,
            fontSize: "0.875rem",
          }}
        >
          {book.author}
        </Typography>

        {/* Genre */}
        <Box sx={{ mb: 2 }}>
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

        {/* Actions */}
        <Stack direction="row" spacing={1} sx={{ mt: "auto" }}>
          {/* Member View - Borrow Button */}
          {isMember ? (
            <>
              <Button
                variant="contained"
                fullWidth
                disabled={
                  !isAvailable ||
                  myId === EUserRole.ADMIN ||
                  myId === EUserRole.LIBRARIAN
                }
                onClick={(e) => {
                  e.stopPropagation();
                  onBorrow?.(book);
                }}
                sx={{
                  bgcolor: "var(--blue-500)",
                  fontWeight: 600,
                  fontSize: "0.875rem",
                  textTransform: "none",
                  boxShadow: "0 2px 6px rgba(74, 111, 165, 0.3)",
                  "&:hover": {
                    bgcolor: "var(--blue-600)",
                    transform: "translateY(-1px)",
                    boxShadow: "0 4px 12px rgba(74, 111, 165, 0.4)",
                  },
                  "&:disabled": {
                    bgcolor: "var(--gray-300)",
                  },
                }}
                startIcon={<span>📚</span>}
              >
                Borrow
              </Button>
              <Button
                variant="contained"
                fullWidth
                onClick={(e) => {
                  e.stopPropagation();
                  onViewDetail?.(book);
                }}
                sx={{
                  bgcolor: "var(--blue-500)",
                  fontWeight: 600,
                  fontSize: "0.875rem",
                  textTransform: "none",
                  "&:hover": {
                    bgcolor: "var(--blue-600)",
                  },
                }}
                startIcon={<span>📖</span>}
              >
                Detailed Book
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="outlined"
                fullWidth
                onClick={(e) => {
                  e.stopPropagation();
                  onEditBook?.(book);
                }}
                sx={{
                  borderColor: "var(--gray-300)",
                  color: "var(--gray-500)",
                  fontWeight: 600,
                  fontSize: "0.875rem",
                  textTransform: "none",
                  "&:hover": {
                    borderColor: "var(--blue-500)",
                    bgcolor: "var(--gray-50)",
                  },
                }}
                startIcon={<span>⚙️</span>}
              >
                Edit
              </Button>
              <Button
                variant="contained"
                fullWidth
                onClick={(e) => {
                  e.stopPropagation();
                  onViewDetail?.(book);
                }}
                sx={{
                  bgcolor: "var(--blue-500)",
                  fontWeight: 600,
                  fontSize: "0.875rem",
                  textTransform: "none",
                  "&:hover": {
                    bgcolor: "var(--blue-600)",
                  },
                }}
                startIcon={<span>📖</span>}
              >
                Detailed Book
              </Button>
            </>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
};
