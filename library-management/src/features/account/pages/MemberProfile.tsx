import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
    Box,
    Container,
    Typography,
    Tabs,
    Tab,
    Paper,
    Card,
    CardMedia,
    CardContent,
    CardActionArea,
    Stack,
    Avatar,
    Rating,
    IconButton,
    Skeleton,
    Alert,
    Button,
    Fade,
    Menu,
    MenuItem,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    CircularProgress,
} from "@mui/material";
import HistoryIcon from "@mui/icons-material/History";
import FavoriteIcon from "@mui/icons-material/Favorite";
import RateReviewIcon from "@mui/icons-material/RateReview";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import StarIcon from "@mui/icons-material/Star";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import { useAppSelector } from "../../../store/hooks";
import { getPdfUrl } from "../../../utils";
import { toast } from "react-toastify";
import type { Book } from "../../books/types/books.type";
import type { Review } from "../../books/types/reviews.type";
import {
    getRecentlyViewedBooks,
    getFavoriteBooks,
    removeFromFavorites,
    type RecentlyViewedBook,
} from "../api/profile.api";
import { getUserReviews, deleteReview } from "../../books/api/reviews.api";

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
            id={`profile-tabpanel-${index}`}
            aria-labelledby={`profile-tab-${index}`}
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

// Book Card Component
interface BookCardProps {
    book: Book | RecentlyViewedBook;
    onRemoveFavorite?: (bookId: string) => void;
    showRemoveFavorite?: boolean;
    viewedAt?: string;
}

const BookCard = ({
    book,
    onRemoveFavorite,
    showRemoveFavorite = false,
    viewedAt,
}: BookCardProps) => {
    const navigate = useNavigate();

    const handleClick = () => {
        navigate(`/app/book/${book.id}/preview/`, {
            state: { lastPage: "/app/profile" },
        });
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    return (
        <Card
            elevation={0}
            sx={(theme) => ({
                width: { xs: 160, sm: 180 },
                flexShrink: 0,
                borderRadius: 3,
                overflow: "hidden",
                transition: "all 0.3s ease",
                border: "1px solid",
                borderColor: theme.palette.divider,
                "&:hover": {
                    transform: "translateY(-4px)",
                    boxShadow: theme.shadows[8],
                },
            })}
        >
            <CardActionArea onClick={handleClick}>
                <Box sx={{ position: "relative" }}>
                    <CardMedia
                        component="img"
                        height={220}
                        image={getPdfUrl(book.cover_url) || "/placeholder-book.png"}
                        alt={book.title}
                        sx={{ objectFit: "cover" }}
                    />
                    {showRemoveFavorite && (
                        <IconButton
                            size="small"
                            onClick={(e) => {
                                e.stopPropagation();
                                onRemoveFavorite?.(book.id);
                            }}
                            sx={{
                                position: "absolute",
                                top: 8,
                                right: 8,
                                bgcolor: "rgba(255,255,255,0.9)",
                                color: "error.main",
                                "&:hover": { bgcolor: "error.light", color: "white" },
                            }}
                        >
                            <FavoriteIcon fontSize="small" />
                        </IconButton>
                    )}
                </Box>
                <CardContent sx={{ p: 1.5 }}>
                    <Typography
                        variant="subtitle2"
                        fontWeight={700}
                        noWrap
                        sx={{ mb: 0.5 }}
                    >
                        {book.title}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" noWrap>
                        {book.author}
                    </Typography>
                    {viewedAt && (
                        <Stack
                            direction="row"
                            alignItems="center"
                            spacing={0.5}
                            sx={{ mt: 1 }}
                        >
                            <AccessTimeIcon sx={{ fontSize: 12, color: "text.disabled" }} />
                            <Typography variant="caption" color="text.disabled">
                                {formatDate(viewedAt)}
                            </Typography>
                        </Stack>
                    )}
                </CardContent>
            </CardActionArea>
        </Card>
    );
};

// Review Card Component
interface ReviewWithBook extends Review {
    book?: {
        title: string;
        author: string;
        cover_url?: string;
    };
}

interface ReviewCardProps {
    review: ReviewWithBook;
    onEdit: (review: ReviewWithBook) => void;
    onDelete: (reviewId: string) => void;
}

const ReviewCard = ({ review, onEdit, onDelete }: ReviewCardProps) => {
    const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    };

    return (
        <Paper
            elevation={0}
            sx={(theme) => ({
                p: 2,
                borderRadius: 2,
                border: "1px solid",
                borderColor: theme.palette.divider,
                mb: 2,
            })}
        >
            <Stack direction="row" spacing={2}>
                {/* Book Cover */}
                <Box
                    sx={{
                        width: 60,
                        height: 80,
                        borderRadius: 1,
                        overflow: "hidden",
                        flexShrink: 0,
                    }}
                >
                    <img
                        src={
                            getPdfUrl(review.book?.cover_url) || "/placeholder-book.png"
                        }
                        alt={review.book?.title}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                </Box>

                {/* Review Content */}
                <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="flex-start"
                    >
                        <Box>
                            <Typography variant="subtitle1" fontWeight={700} noWrap>
                                {review.book?.title || "Unknown Book"}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                {review.book?.author || "Unknown Author"}
                            </Typography>
                        </Box>
                        <IconButton
                            size="small"
                            onClick={(e) => setMenuAnchor(e.currentTarget)}
                        >
                            <MoreVertIcon fontSize="small" />
                        </IconButton>
                    </Stack>

                    <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 1 }}>
                        <Rating
                            value={review.rating}
                            readOnly
                            size="small"
                            icon={<StarIcon sx={{ color: "#ffc107" }} />}
                            emptyIcon={<StarIcon />}
                        />
                        <Typography variant="caption" color="text.secondary">
                            {formatDate(review.created_at)}
                        </Typography>
                    </Stack>

                    {review.comment && (
                        <Typography
                            variant="body2"
                            sx={{
                                mt: 1,
                                color: "text.secondary",
                                display: "-webkit-box",
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: "vertical",
                                overflow: "hidden",
                            }}
                        >
                            {review.comment}
                        </Typography>
                    )}
                </Box>
            </Stack>

            {/* Menu */}
            <Menu
                anchorEl={menuAnchor}
                open={Boolean(menuAnchor)}
                onClose={() => setMenuAnchor(null)}
            >
                <MenuItem
                    onClick={() => {
                        onEdit(review);
                        setMenuAnchor(null);
                    }}
                >
                    <EditIcon fontSize="small" sx={{ mr: 1 }} />
                    Edit
                </MenuItem>
                <MenuItem
                    onClick={() => {
                        onDelete(review.id);
                        setMenuAnchor(null);
                    }}
                    sx={{ color: "error.main" }}
                >
                    <DeleteIcon fontSize="small" sx={{ mr: 1 }} />
                    Delete
                </MenuItem>
            </Menu>
        </Paper>
    );
};

export const MemberProfile = () => {
    const navigate = useNavigate();
    const currentUser = useAppSelector((state) => state.auth.user);
    const currentAccount = useAppSelector((state) => state.account.account);

    const [tabValue, setTabValue] = useState(0);
    const [loading, setLoading] = useState(true);

    // Data state
    const [recentlyViewed, setRecentlyViewed] = useState<RecentlyViewedBook[]>(
        []
    );
    const [favorites, setFavorites] = useState<Book[]>([]);
    const [reviews, setReviews] = useState<ReviewWithBook[]>([]);

    // Delete dialog
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [reviewToDelete, setReviewToDelete] = useState<string | null>(null);
    const [deleting, setDeleting] = useState(false);

    // Fetch data
    const fetchRecentlyViewed = useCallback(async () => {
        try {
            const data = await getRecentlyViewedBooks(10);
            setRecentlyViewed(data.books);
        } catch (error) {
            console.error("Failed to fetch recently viewed:", error);
        }
    }, []);

    const fetchFavorites = useCallback(async () => {
        try {
            const data = await getFavoriteBooks();
            setFavorites(data.books);
        } catch (error) {
            console.error("Failed to fetch favorites:", error);
        }
    }, []);

    const fetchReviews = useCallback(async () => {
        try {
            const data = await getUserReviews();
            setReviews(data.reviews);
        } catch (error) {
            console.error("Failed to fetch reviews:", error);
        }
    }, []);

    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            await Promise.all([
                fetchRecentlyViewed(),
                fetchFavorites(),
                fetchReviews(),
            ]);
            setLoading(false);
        };
        loadData();
    }, [fetchRecentlyViewed, fetchFavorites, fetchReviews]);

    // Handlers
    const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
        setTabValue(newValue);
    };

    const handleRemoveFavorite = async (bookId: string) => {
        try {
            await removeFromFavorites(bookId);
            setFavorites((prev) => prev.filter((b) => b.id !== bookId));
            toast.success("Removed from favorites");
        } catch (error) {
            console.error("Failed to remove favorite:", error);
        }
    };

    const handleEditReview = (review: ReviewWithBook) => {
        // Navigate to the book page to edit the review
        navigate(`/app/book/${review.book_id}/preview/`, {
            state: { lastPage: "/app/profile", editReview: true },
        });
    };

    const handleDeleteReview = async () => {
        if (!reviewToDelete) return;

        try {
            setDeleting(true);
            await deleteReview(reviewToDelete);
            setReviews((prev) => prev.filter((r) => r.id !== reviewToDelete));
            toast.success("Review deleted");
        } catch (error) {
            console.error("Failed to delete review:", error);
        } finally {
            setDeleting(false);
            setDeleteDialogOpen(false);
            setReviewToDelete(null);
        }
    };

    const confirmDeleteReview = (reviewId: string) => {
        setReviewToDelete(reviewId);
        setDeleteDialogOpen(true);
    };

    return (
        <Box
            sx={(theme) => ({
                minHeight: "100vh",
                bgcolor:
                    theme.palette.mode === "light"
                        ? theme.palette.grey[50]
                        : theme.palette.background.default,
                pb: 4,
            })}
        >
            {/* Header */}
            <Box
                sx={(theme) => ({
                    background:
                        theme.palette.mode === "dark"
                            ? "linear-gradient(135deg, #1e3a5f 0%, #0f1c2e 100%)"
                            : "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                    pt: 4,
                    pb: 12,
                })}
            >
                <Container maxWidth="lg">
                    <Stack
                        direction="row"
                        spacing={3}
                        alignItems="center"
                    >
                        <Avatar
                            src={currentUser?.avatar_url || undefined}
                            sx={{
                                width: 80,
                                height: 80,
                                border: "4px solid white",
                                boxShadow: "0 4px 14px rgba(0,0,0,0.2)",
                                fontSize: "2rem",
                                bgcolor: "rgba(255,255,255,0.2)",
                            }}
                        >
                            {currentAccount?.username?.[0]?.toUpperCase() || "U"}
                        </Avatar>
                        <Box>
                            <Typography
                                variant="h4"
                                sx={{ color: "white", fontWeight: 800 }}
                            >
                                {currentAccount?.username || "My Profile"}
                            </Typography>
                            <Typography sx={{ color: "rgba(255,255,255,0.8)" }}>
                                View your reading activity and reviews
                            </Typography>
                        </Box>
                    </Stack>
                </Container>
            </Box>

            {/* Content */}
            <Container maxWidth="lg" sx={{ mt: -8 }}>
                <Paper
                    elevation={0}
                    sx={(theme) => ({
                        borderRadius: 4,
                        overflow: "hidden",
                        boxShadow:
                            theme.palette.mode === "dark"
                                ? "0 8px 32px rgba(0,0,0,0.3)"
                                : "0 8px 32px rgba(0,0,0,0.1)",
                    })}
                >
                    {/* Tabs */}
                    <Tabs
                        value={tabValue}
                        onChange={handleTabChange}
                        sx={{
                            borderBottom: 1,
                            borderColor: "divider",
                            px: { xs: 2, md: 3 },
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
                            icon={<HistoryIcon />}
                            iconPosition="start"
                            label={`Recently Viewed (${recentlyViewed.length})`}
                        />
                        <Tab
                            icon={<FavoriteIcon />}
                            iconPosition="start"
                            label={`Favorites (${favorites.length})`}
                        />
                        <Tab
                            icon={<RateReviewIcon />}
                            iconPosition="start"
                            label={`My Reviews (${reviews.length})`}
                        />
                    </Tabs>

                    <Box sx={{ px: { xs: 2, md: 4 }, pb: 3 }}>
                        {/* Recently Viewed Tab */}
                        <TabPanel value={tabValue} index={0}>
                            <Typography variant="h6" fontWeight={700} gutterBottom>
                                Recently Viewed Books
                            </Typography>
                            <Typography
                                variant="body2"
                                color="text.secondary"
                                sx={{ mb: 3 }}
                            >
                                Books you've viewed recently
                            </Typography>

                            {loading ? (
                                <Stack direction="row" spacing={2} sx={{ overflowX: "auto" }}>
                                    {[...Array(5)].map((_, i) => (
                                        <Skeleton
                                            key={i}
                                            variant="rounded"
                                            width={180}
                                            height={300}
                                            sx={{ flexShrink: 0 }}
                                        />
                                    ))}
                                </Stack>
                            ) : recentlyViewed.length === 0 ? (
                                <Alert severity="info" sx={{ borderRadius: 2 }}>
                                    You haven't viewed any books yet. Start exploring!
                                </Alert>
                            ) : (
                                <Box
                                    sx={{
                                        display: "flex",
                                        gap: 2,
                                        overflowX: "auto",
                                        pb: 2,
                                        "&::-webkit-scrollbar": {
                                            height: 6,
                                        },
                                        "&::-webkit-scrollbar-thumb": {
                                            bgcolor: "rgba(0,0,0,0.2)",
                                            borderRadius: 3,
                                        },
                                    }}
                                >
                                    {recentlyViewed.map((book) => (
                                        <BookCard
                                            key={book.id}
                                            book={book}
                                            viewedAt={book.viewed_at}
                                        />
                                    ))}
                                </Box>
                            )}
                        </TabPanel>

                        {/* Favorites Tab */}
                        <TabPanel value={tabValue} index={1}>
                            <Typography variant="h6" fontWeight={700} gutterBottom>
                                Favorite Books
                            </Typography>
                            <Typography
                                variant="body2"
                                color="text.secondary"
                                sx={{ mb: 3 }}
                            >
                                Books you've saved to your favorites
                            </Typography>

                            {loading ? (
                                <Box
                                    sx={{
                                        display: "grid",
                                        gridTemplateColumns: {
                                            xs: "repeat(2, 1fr)",
                                            sm: "repeat(3, 1fr)",
                                            md: "repeat(4, 1fr)",
                                            lg: "repeat(5, 1fr)",
                                        },
                                        gap: 2,
                                    }}
                                >
                                    {[...Array(5)].map((_, i) => (
                                        <Skeleton
                                            key={i}
                                            variant="rounded"
                                            height={300}
                                            sx={{ borderRadius: 3 }}
                                        />
                                    ))}
                                </Box>
                            ) : favorites.length === 0 ? (
                                <Alert severity="info" sx={{ borderRadius: 2 }}>
                                    You haven't favorited any books yet. Click the heart icon on a
                                    book to add it here!
                                </Alert>
                            ) : (
                                <Box
                                    sx={{
                                        display: "grid",
                                        gridTemplateColumns: {
                                            xs: "repeat(2, 1fr)",
                                            sm: "repeat(3, 1fr)",
                                            md: "repeat(4, 1fr)",
                                            lg: "repeat(5, 1fr)",
                                        },
                                        gap: 2,
                                    }}
                                >
                                    {favorites.map((book) => (
                                        <BookCard
                                            key={book.id}
                                            book={book}
                                            showRemoveFavorite
                                            onRemoveFavorite={handleRemoveFavorite}
                                        />
                                    ))}
                                </Box>
                            )}
                        </TabPanel>

                        {/* Reviews Tab */}
                        <TabPanel value={tabValue} index={2}>
                            <Typography variant="h6" fontWeight={700} gutterBottom>
                                My Reviews
                            </Typography>
                            <Typography
                                variant="body2"
                                color="text.secondary"
                                sx={{ mb: 3 }}
                            >
                                Reviews you've written for books
                            </Typography>

                            {loading ? (
                                <Stack spacing={2}>
                                    {[...Array(3)].map((_, i) => (
                                        <Skeleton
                                            key={i}
                                            variant="rounded"
                                            height={120}
                                            sx={{ borderRadius: 2 }}
                                        />
                                    ))}
                                </Stack>
                            ) : reviews.length === 0 ? (
                                <Alert severity="info" sx={{ borderRadius: 2 }}>
                                    You haven't written any reviews yet. Share your thoughts on
                                    the books you've read!
                                </Alert>
                            ) : (
                                <Box>
                                    {reviews.map((review) => (
                                        <ReviewCard
                                            key={review.id}
                                            review={review}
                                            onEdit={handleEditReview}
                                            onDelete={confirmDeleteReview}
                                        />
                                    ))}
                                </Box>
                            )}
                        </TabPanel>
                    </Box>
                </Paper>
            </Container>

            {/* Delete Confirmation Dialog */}
            <Dialog
                open={deleteDialogOpen}
                onClose={() => setDeleteDialogOpen(false)}
                PaperProps={{ sx: { borderRadius: 3 } }}
            >
                <DialogTitle>Delete Review</DialogTitle>
                <DialogContent>
                    <Typography>
                        Are you sure you want to delete this review? This action cannot be
                        undone.
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button
                        onClick={() => setDeleteDialogOpen(false)}
                        disabled={deleting}
                        sx={{ textTransform: "none" }}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleDeleteReview}
                        color="error"
                        variant="contained"
                        disabled={deleting}
                        startIcon={
                            deleting ? <CircularProgress size={16} /> : <DeleteIcon />
                        }
                        sx={{ textTransform: "none" }}
                    >
                        {deleting ? "Deleting..." : "Delete"}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default MemberProfile;
