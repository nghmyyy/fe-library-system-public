import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import {
    Box,
    Container,
    Typography,
    Avatar,
    Paper,
    Chip,
    Stack,
    Divider,
    Card,
    CardMedia,
    CardContent,
    Skeleton,
} from "@mui/material"; // Removed Grid because of lint issues
import PersonIcon from "@mui/icons-material/Person";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import apiClient from "../../../api/apiClient"; // Fixed default import
import { API_ENDPOINTS } from "../../../constants/endPoints"; // Fixed casing
import { toast } from "react-toastify";
import { Rating as MuiRating } from "@mui/material";

interface PublicProfile {
    id: string;
    name: string;
    avatar_url: string | null;
    date_of_membership: string;
    bio: string;
}

interface Book {
    id: string;
    title: string;
    author: string;
    cover_url: string;
}

interface Review {
    id: string;
    rating: number;
    comment: string;
    created_at: string;
    book: Book;
    member_name: string;
}

export const MemberProfile = () => {
    const { id } = useParams<{ id: string }>();

    const [profile, setProfile] = useState<PublicProfile | null>(null);
    const [reviews, setReviews] = useState<Review[]>([]);
    const [favorites, setFavorites] = useState<Book[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                setLoading(true);
                if (!id) return;

                const response = await apiClient.get(
                    API_ENDPOINTS.MEMBERS.GET_PUBLIC_PROFILE(id)
                );

                setProfile(response.data.profile);
                setReviews(response.data.reviews);
                setFavorites(response.data.favorites);
            } catch (error) {
                console.error("Failed to fetch profile:", error);
                toast.error("Failed to load member profile");
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [id]);

    if (loading) {
        return (
            <Container maxWidth="lg" sx={{ py: 4 }}>
                <Stack direction={{ xs: "column", md: "row" }} spacing={4}>
                    <Box sx={{ width: { xs: "100%", md: "33%" } }}>
                        <Skeleton variant="rectangular" height={300} sx={{ borderRadius: 2 }} />
                    </Box>
                    <Box sx={{ flex: 1 }}>
                        <Skeleton height={40} width="60%" />
                        <Skeleton height={20} width="40%" sx={{ mb: 4 }} />
                        <Skeleton variant="rectangular" height={200} sx={{ borderRadius: 2 }} />
                    </Box>
                </Stack>
            </Container>
        );
    }

    if (!profile) {
        return (
            <Container maxWidth="lg" sx={{ py: 4, textAlign: "center" }}>
                <Typography variant="h5" color="text.secondary">
                    Member not found
                </Typography>
            </Container>
        );
    }

    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            <Stack direction={{ xs: "column", md: "row" }} spacing={4}>
                {/* Left Sidebar - Profile Info */}
                <Box sx={{ width: { xs: "100%", md: "300px" }, flexShrink: 0 }}>
                    <Paper
                        elevation={0}
                        sx={{
                            p: 4,
                            borderRadius: 3,
                            textAlign: "center",
                            bgcolor: "var(--background-paper)",
                            border: "1px solid var(--divider)",
                        }}
                    >
                        <Avatar
                            src={profile.avatar_url || undefined}
                            sx={{
                                width: 120,
                                height: 120,
                                mx: "auto",
                                mb: 2,
                                bgcolor: "primary.main",
                                fontSize: 48,
                            }}
                        >
                            {profile.name?.[0]?.toUpperCase() || <PersonIcon fontSize="large" />}
                        </Avatar>
                        <Typography variant="h5" gutterBottom sx={{ fontWeight: 700 }}>
                            {profile.name}
                        </Typography>
                        <Chip
                            label="Member"
                            color="primary"
                            size="small"
                            sx={{ mb: 2, fontWeight: 600 }}
                        />

                        <Stack
                            direction="row"
                            justifyContent="center"
                            alignItems="center"
                            spacing={1}
                            sx={{ color: "text.secondary", mb: 2 }}
                        >
                            <CalendarTodayIcon fontSize="small" />
                            <Typography variant="body2">
                                Member since {new Date(profile.date_of_membership).toLocaleDateString()}
                            </Typography>
                        </Stack>

                        <Divider sx={{ my: 2 }} />

                        <Typography variant="body2" color="text.secondary">
                            {profile.bio}
                        </Typography>
                    </Paper>
                </Box>

                {/* Right Content - Reviews & Favorites */}
                <Box sx={{ flex: 1 }}>
                    {/* Reviews Section */}
                    <Box sx={{ mb: 5 }}>
                        <Typography variant="h5" sx={{ fontWeight: 700, mb: 3 }}>
                            Recent Reviews
                        </Typography>

                        {reviews.length === 0 ? (
                            <Paper sx={{ p: 3, textAlign: 'center' }}>
                                <Typography color="text.secondary">No reviews yet.</Typography>
                            </Paper>
                        ) : (
                            <Stack spacing={2}>
                                {reviews.map((review) => (
                                    <Paper
                                        key={review.id}
                                        elevation={0}
                                        sx={{
                                            p: 3,
                                            borderRadius: 2,
                                            border: "1px solid var(--divider)",
                                            transition: "transform 0.2s",
                                            "&:hover": { transform: "translateY(-2px)" },
                                        }}
                                    >
                                        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                                            <Box sx={{ width: { xs: '100%', sm: 80, md: 100 }, flexShrink: 0 }}>
                                                {review.book && (
                                                    <Box
                                                        component="img"
                                                        src={review.book.cover_url || "https://placehold.co/100x150?text=No+Cover"}
                                                        alt={review.book.title}
                                                        sx={{
                                                            width: "100%",
                                                            borderRadius: 1,
                                                            aspectRatio: "2/3",
                                                            objectFit: "cover",
                                                        }}
                                                    />
                                                )}
                                            </Box>
                                            <Box sx={{ flex: 1 }}>
                                                <Link to={`/app/book/${review.book.id}/preview`} style={{ textDecoration: 'none', color: 'inherit' }}>
                                                    <Typography variant="subtitle1" sx={{ fontWeight: 700, '&:hover': { color: 'primary.main' } }}>
                                                        {review.book?.title}
                                                    </Typography>
                                                </Link>
                                                <Typography variant="body2" color="text.secondary" gutterBottom>
                                                    by {review.book?.author}
                                                </Typography>
                                                <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                                                    <MuiRating value={review.rating} readOnly size="small" />
                                                    <Typography variant="caption" sx={{ ml: 1, color: "text.secondary" }}>
                                                        {new Date(review.created_at).toLocaleDateString()}
                                                    </Typography>
                                                </Box>
                                                <Typography variant="body2">
                                                    {review.comment}
                                                </Typography>
                                            </Box>
                                        </Stack>
                                    </Paper>
                                ))}
                            </Stack>
                        )}
                    </Box>

                    {/* Favorite Books Section */}
                    <Box>
                        <Typography variant="h5" sx={{ fontWeight: 700, mb: 3 }}>
                            Favorite Books
                        </Typography>
                        <Box
                            sx={{
                                display: 'grid',
                                gridTemplateColumns: { xs: '1fr 1fr', sm: '1fr 1fr 1fr', md: '1fr 1fr 1fr 1fr' },
                                gap: 2
                            }}
                        >
                            {favorites.map((book) => (
                                <Card
                                    key={book.id}
                                    elevation={0}
                                    sx={{
                                        height: "100%",
                                        borderRadius: 2,
                                        border: "1px solid var(--divider)",
                                        "&:hover": { transform: "translateY(-4px)", transition: "all 0.2s" },
                                    }}
                                >
                                    <Link to={`/app/book/${book.id}/preview`} style={{ textDecoration: 'none', color: 'inherit' }}>
                                        <CardMedia
                                            component="img"
                                            image={book.cover_url || "https://placehold.co/150x220?text=No+Cover"}
                                            alt={book.title}
                                            sx={{ aspectRatio: "2/3" }}
                                        />
                                        <CardContent sx={{ p: 1.5 }}>
                                            <Typography
                                                variant="subtitle2"
                                                noWrap
                                                sx={{ fontWeight: 600, mb: 0.5 }}
                                                title={book.title}
                                            >
                                                {book.title}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary" noWrap display="block">
                                                {book.author}
                                            </Typography>
                                        </CardContent>
                                    </Link>
                                </Card>
                            ))}
                        </Box>
                        {favorites.length === 0 && (
                            <Typography color="text.secondary">No favorite books yet.</Typography>
                        )}
                    </Box>
                </Box>
            </Stack>
        </Container>
    );
};

export default MemberProfile;
