import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import {
    Box,
    Typography,
    Rating,
    TextField,
    Button,
    Paper,
    Avatar,
    Stack,
    Divider,
    LinearProgress,
    IconButton,
    Menu,
    MenuItem,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    CircularProgress,
    Skeleton,
    Chip,
    Alert,
} from "@mui/material";
import StarIcon from "@mui/icons-material/Star";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import SendIcon from "@mui/icons-material/Send";
import { toast } from "react-toastify";
import { useAppSelector } from "../../../store/hooks";
import { EUserRole } from "../../../constants/enum";
import type { Review, ReviewStats } from "../types/reviews.type";
import {
    getBookReviews,
    checkUserReview,
    createReview,
    updateReview,
    deleteReview,
} from "../api/reviews.api";

interface ReviewSectionProps {
    bookId: string;
    onStatsUpdate?: (stats: ReviewStats) => void;
}

// Rating labels for hover effect
const ratingLabels: { [index: number]: string } = {
    1: "Poor",
    2: "Fair",
    3: "Good",
    4: "Very Good",
    5: "Excellent",
};

export const ReviewSection = ({ bookId, onStatsUpdate }: ReviewSectionProps) => {
    const myRole = useAppSelector((state) => state.account.account?.role);
    const isAuthenticated = useAppSelector((state) => !!state.account.account);

    // State
    const [reviews, setReviews] = useState<Review[]>([]);
    const [stats, setStats] = useState<ReviewStats>({
        average_rating: 0,
        review_count: 0,
        rating_distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
    });
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    // Review form state
    const [userRating, setUserRating] = useState<number | null>(null);
    const [userComment, setUserComment] = useState("");
    const [hoverRating, setHoverRating] = useState(-1);
    const [existingReviewId, setExistingReviewId] = useState<string | null>(null);
    const [isEditing, setIsEditing] = useState(false);

    // Menu state
    const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
    const [selectedReviewId, setSelectedReviewId] = useState<string | null>(null);

    // Delete dialog state
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);

    // Fetch reviews
    const fetchReviews = useCallback(async () => {
        try {
            setLoading(true);
            const response = await getBookReviews(bookId);
            setReviews(response.reviews);
            setStats(response.stats);
            onStatsUpdate?.(response.stats);
        } catch (error) {
            console.error("Failed to fetch reviews:", error);
        } finally {
            setLoading(false);
        }
    }, [bookId, onStatsUpdate]);

    // Check if user has already reviewed
    const checkExistingReview = useCallback(async () => {
        if (!isAuthenticated || myRole !== EUserRole.MEMBER) return;

        try {
            const response = await checkUserReview(bookId);
            if (response.hasReviewed && response.review) {
                setExistingReviewId(response.review.id);
                setUserRating(response.review.rating);
                setUserComment(response.review.comment);
            }
        } catch (error) {
            console.error("Failed to check user review:", error);
        }
    }, [bookId, isAuthenticated, myRole]);

    useEffect(() => {
        fetchReviews();
        checkExistingReview();
    }, [fetchReviews, checkExistingReview]);

    // Handle review submission
    const handleSubmitReview = async () => {
        if (!userRating) {
            toast.warning("Please select a rating");
            return;
        }

        try {
            setSubmitting(true);

            if (existingReviewId && isEditing) {
                // Update existing review
                const response = await updateReview(existingReviewId, {
                    rating: userRating,
                    comment: userComment,
                });
                toast.success("Review updated successfully!");
                setStats(response.stats);
                onStatsUpdate?.(response.stats);
                setIsEditing(false);
            } else {
                // Create new review
                const response = await createReview({
                    book_id: bookId,
                    rating: userRating,
                    comment: userComment,
                });
                toast.success("Review submitted successfully!");
                setExistingReviewId(response.review.id);
                setStats(response.stats);
                onStatsUpdate?.(response.stats);
            }

            fetchReviews();
        } catch (error) {
            console.error("Failed to submit review:", error);
        } finally {
            setSubmitting(false);
        }
    };

    // Handle delete review
    const handleDeleteReview = async () => {
        if (!selectedReviewId) return;

        try {
            setDeleting(true);
            const response = await deleteReview(selectedReviewId);
            toast.success("Review deleted successfully!");
            setStats(response.stats);
            onStatsUpdate?.(response.stats);

            // Reset form if user deleted their own review
            if (selectedReviewId === existingReviewId) {
                setExistingReviewId(null);
                setUserRating(null);
                setUserComment("");
                setIsEditing(false);
            }

            fetchReviews();
        } catch (error) {
            console.error("Failed to delete review:", error);
        } finally {
            setDeleting(false);
            setDeleteDialogOpen(false);
            setSelectedReviewId(null);
        }
    };

    // Handle menu open/close
    const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, reviewId: string) => {
        setMenuAnchor(event.currentTarget);
        setSelectedReviewId(reviewId);
    };

    const handleMenuClose = () => {
        setMenuAnchor(null);
        setSelectedReviewId(null);
    };

    // Calculate rating percentage for distribution bar
    const getRatingPercentage = (rating: number) => {
        if (stats.review_count === 0) return 0;
        return ((stats.rating_distribution[rating] || 0) / stats.review_count) * 100;
    };

    // Format date
    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    };

    return (
        <Box sx={{ width: "100%" }}>
            {/* Rating Summary Section */}
            <Paper
                elevation={0}
                sx={(theme) => ({
                    p: 3,
                    mb: 3,
                    borderRadius: 3,
                    bgcolor:
                        theme.palette.mode === "dark"
                            ? "rgba(255,255,255,0.03)"
                            : "rgba(0,0,0,0.02)",
                })}
            >
                <Stack direction={{ xs: "column", md: "row" }} spacing={4}>
                    {/* Average Rating */}
                    <Box sx={{ textAlign: "center", minWidth: 150 }}>
                        <Typography
                            variant="h2"
                            sx={{ fontWeight: 800, color: "text.primary", lineHeight: 1 }}
                        >
                            {stats.average_rating.toFixed(1)}
                        </Typography>
                        <Rating
                            value={stats.average_rating}
                            precision={0.1}
                            readOnly
                            size="medium"
                            icon={<StarIcon sx={{ color: "#ffc107" }} />}
                            emptyIcon={<StarIcon />}
                            sx={{ my: 1 }}
                        />
                        <Typography variant="body2" color="text.secondary">
                            {stats.review_count} {stats.review_count === 1 ? "review" : "reviews"}
                        </Typography>
                    </Box>

                    {/* Rating Distribution */}
                    <Box sx={{ flex: 1 }}>
                        {[5, 4, 3, 2, 1].map((rating) => (
                            <Stack
                                key={rating}
                                direction="row"
                                alignItems="center"
                                spacing={1}
                                sx={{ mb: 0.5 }}
                            >
                                <Typography
                                    variant="body2"
                                    sx={{ width: 20, fontWeight: 600, color: "text.secondary" }}
                                >
                                    {rating}
                                </Typography>
                                <StarIcon sx={{ fontSize: 16, color: "#ffc107" }} />
                                <LinearProgress
                                    variant="determinate"
                                    value={getRatingPercentage(rating)}
                                    sx={{
                                        flex: 1,
                                        height: 8,
                                        borderRadius: 4,
                                        bgcolor: "rgba(0,0,0,0.1)",
                                        "& .MuiLinearProgress-bar": {
                                            bgcolor: "#ffc107",
                                            borderRadius: 4,
                                        },
                                    }}
                                />
                                <Typography
                                    variant="body2"
                                    sx={{ width: 30, color: "text.secondary" }}
                                >
                                    {stats.rating_distribution[rating] || 0}
                                </Typography>
                            </Stack>
                        ))}
                    </Box>
                </Stack>
            </Paper>

            {/* Write Review Section (Members Only) */}
            {isAuthenticated && myRole === EUserRole.MEMBER && (
                <Paper
                    elevation={0}
                    sx={(theme) => ({
                        p: 3,
                        mb: 3,
                        borderRadius: 3,
                        border: "1px solid",
                        borderColor: theme.palette.divider,
                    })}
                >
                    <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                        {existingReviewId && !isEditing
                            ? "Your Review"
                            : existingReviewId && isEditing
                                ? "Edit Your Review"
                                : "Write a Review"}
                    </Typography>

                    {existingReviewId && !isEditing ? (
                        // Show existing review with edit button
                        <Box>
                            <Stack direction="row" alignItems="center" spacing={2} mb={1}>
                                <Rating
                                    value={userRating}
                                    readOnly
                                    icon={<StarIcon sx={{ color: "#ffc107" }} />}
                                    emptyIcon={<StarIcon />}
                                />
                                <Chip label="Your Review" size="small" color="primary" />
                            </Stack>
                            <Typography variant="body1" sx={{ mb: 2, color: "text.secondary" }}>
                                {userComment || "No comment provided."}
                            </Typography>
                            <Button
                                variant="outlined"
                                startIcon={<EditIcon />}
                                onClick={() => setIsEditing(true)}
                                sx={{ textTransform: "none" }}
                            >
                                Edit Review
                            </Button>
                        </Box>
                    ) : (
                        // Show review form
                        <Box>
                            <Stack direction="row" alignItems="center" spacing={2} mb={2}>
                                <Typography variant="body2" color="text.secondary">
                                    Your rating:
                                </Typography>
                                <Rating
                                    value={userRating}
                                    onChange={(_event, newValue) => setUserRating(newValue)}
                                    onChangeActive={(_event, newHover) => setHoverRating(newHover)}
                                    icon={<StarIcon sx={{ color: "#ffc107" }} />}
                                    emptyIcon={<StarIcon />}
                                    size="large"
                                />
                                {userRating !== null && (
                                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                        {ratingLabels[hoverRating !== -1 ? hoverRating : userRating]}
                                    </Typography>
                                )}
                            </Stack>

                            <TextField
                                fullWidth
                                multiline
                                rows={3}
                                placeholder="Share your thoughts about this book... (optional)"
                                value={userComment}
                                onChange={(e) => setUserComment(e.target.value)}
                                sx={{
                                    mb: 2,
                                    "& .MuiOutlinedInput-root": {
                                        borderRadius: 2,
                                    },
                                }}
                            />

                            <Stack direction="row" spacing={2}>
                                <Button
                                    variant="contained"
                                    startIcon={submitting ? <CircularProgress size={20} /> : <SendIcon />}
                                    onClick={handleSubmitReview}
                                    disabled={submitting || !userRating}
                                    sx={{
                                        textTransform: "none",
                                        fontWeight: 600,
                                        borderRadius: 2,
                                        bgcolor: "var(--blue-500)",
                                        "&:hover": { bgcolor: "var(--blue-700)" },
                                    }}
                                >
                                    {submitting
                                        ? "Submitting..."
                                        : existingReviewId
                                            ? "Update Review"
                                            : "Submit Review"}
                                </Button>
                                {isEditing && (
                                    <Button
                                        variant="outlined"
                                        onClick={() => setIsEditing(false)}
                                        sx={{ textTransform: "none", borderRadius: 2 }}
                                    >
                                        Cancel
                                    </Button>
                                )}
                            </Stack>
                        </Box>
                    )}
                </Paper>
            )}

            {/* Login Prompt for Non-Members */}
            {!isAuthenticated && (
                <Alert severity="info" sx={{ mb: 3, borderRadius: 2 }}>
                    Please log in to write a review.
                </Alert>
            )}

            {isAuthenticated && myRole !== EUserRole.MEMBER && (
                <Alert severity="info" sx={{ mb: 3, borderRadius: 2 }}>
                    Only library members can write reviews.
                </Alert>
            )}

            {/* Reviews List */}
            <Box>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                    Reviews ({stats.review_count})
                </Typography>

                {loading ? (
                    // Loading skeletons
                    [...Array(3)].map((_, index) => (
                        <Paper
                            key={index}
                            elevation={0}
                            sx={(theme) => ({
                                p: 2,
                                mb: 2,
                                borderRadius: 2,
                                bgcolor:
                                    theme.palette.mode === "dark"
                                        ? "rgba(255,255,255,0.03)"
                                        : "rgba(0,0,0,0.02)",
                            })}
                        >
                            <Stack direction="row" spacing={2}>
                                <Skeleton variant="circular" width={40} height={40} />
                                <Box sx={{ flex: 1 }}>
                                    <Skeleton width={120} height={24} />
                                    <Skeleton width={100} height={20} />
                                    <Skeleton width="80%" height={20} sx={{ mt: 1 }} />
                                </Box>
                            </Stack>
                        </Paper>
                    ))
                ) : reviews.length === 0 ? (
                    <Paper
                        elevation={0}
                        sx={(theme) => ({
                            p: 4,
                            textAlign: "center",
                            borderRadius: 2,
                            bgcolor:
                                theme.palette.mode === "dark"
                                    ? "rgba(255,255,255,0.03)"
                                    : "rgba(0,0,0,0.02)",
                        })}
                    >
                        <Typography variant="body1" color="text.secondary">
                            No reviews yet. Be the first to review this book!
                        </Typography>
                    </Paper>
                ) : (
                    reviews.map((review, index) => (
                        <Paper
                            key={review.id}
                            elevation={0}
                            sx={(theme) => ({
                                p: 2,
                                mb: 2,
                                borderRadius: 2,
                                bgcolor:
                                    theme.palette.mode === "dark"
                                        ? "rgba(255,255,255,0.03)"
                                        : "rgba(0,0,0,0.02)",
                                transition: "all 0.2s ease",
                                "&:hover": {
                                    bgcolor:
                                        theme.palette.mode === "dark"
                                            ? "rgba(255,255,255,0.05)"
                                            : "rgba(0,0,0,0.03)",
                                },
                            })}
                        >
                            <Stack direction="row" spacing={2}>
                                <Avatar
                                    src={review.member_avatar || undefined}
                                    sx={{ width: 40, height: 40, bgcolor: "var(--blue-500)" }}
                                >
                                    {review.member_name?.[0]?.toUpperCase() || "A"}
                                </Avatar>
                                <Box sx={{ flex: 1, minWidth: 0 }}>
                                    <Stack
                                        direction="row"
                                        justifyContent="space-between"
                                        alignItems="flex-start"
                                    >
                                        <Box>
                                            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                                                {review.member_id ? (
                                                    <Link
                                                        to={`/app/member/${review.member_id}`}
                                                        style={{ textDecoration: 'none', color: 'inherit' }}
                                                        onMouseEnter={(e: React.MouseEvent<HTMLAnchorElement>) => e.currentTarget.style.textDecoration = 'underline'}
                                                        onMouseLeave={(e: React.MouseEvent<HTMLAnchorElement>) => e.currentTarget.style.textDecoration = 'none'}
                                                    >
                                                        {review.member_name || "Anonymous"}
                                                    </Link>
                                                ) : (
                                                    review.member_name || "Anonymous"
                                                )}
                                            </Typography>
                                            <Stack direction="row" alignItems="center" spacing={1}>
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
                                        </Box>

                                        {/* Menu for own review or admin/librarian */}
                                        {(review.id === existingReviewId || myRole === "admin" || myRole === "librarian") && (
                                            <IconButton
                                                size="small"
                                                onClick={(e) => handleMenuOpen(e, review.id)}
                                            >
                                                <MoreVertIcon fontSize="small" />
                                            </IconButton>
                                        )}
                                    </Stack>

                                    {review.comment && (
                                        <Typography
                                            variant="body2"
                                            sx={{ mt: 1, color: "text.secondary", wordBreak: "break-word" }}
                                        >
                                            {review.comment}
                                        </Typography>
                                    )}
                                </Box>
                            </Stack>

                            {index < reviews.length - 1 && <Divider sx={{ mt: 2 }} />}
                        </Paper>
                    ))
                )}
            </Box>

            {/* Review Actions Menu */}
            <Menu
                anchorEl={menuAnchor}
                open={Boolean(menuAnchor)}
                onClose={handleMenuClose}
            >
                {selectedReviewId === existingReviewId && (
                    <MenuItem
                        onClick={() => {
                            setIsEditing(true);
                            handleMenuClose();
                        }}
                    >
                        <EditIcon fontSize="small" sx={{ mr: 1 }} />
                        Edit
                    </MenuItem>
                )}
                <MenuItem
                    onClick={() => {
                        setDeleteDialogOpen(true);
                        handleMenuClose();
                    }}
                    sx={{ color: "error.main" }}
                >
                    <DeleteIcon fontSize="small" sx={{ mr: 1 }} />
                    Delete
                </MenuItem>
            </Menu>

            {/* Delete Confirmation Dialog */}
            <Dialog
                open={deleteDialogOpen}
                onClose={() => setDeleteDialogOpen(false)}
                PaperProps={{ sx: { borderRadius: 3 } }}
            >
                <DialogTitle>Delete Review</DialogTitle>
                <DialogContent>
                    <Typography>
                        Are you sure you want to delete this review? This action cannot be undone.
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
                        startIcon={deleting ? <CircularProgress size={16} /> : <DeleteIcon />}
                        sx={{ textTransform: "none" }}
                    >
                        {deleting ? "Deleting..." : "Delete"}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default ReviewSection;
