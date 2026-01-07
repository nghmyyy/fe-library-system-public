import { useEffect, useState } from "react";
import { Box, Container, Typography, Breadcrumbs, Link } from "@mui/material";
import { ListBook } from "../components/ListBook";
import { EUserRole } from "../../../constants/enum";
import LibraryBooksIcon from "@mui/icons-material/LibraryBooks";
import HomeIcon from "@mui/icons-material/Home";
import NewReleasesIcon from "@mui/icons-material/NewReleases";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import LocalLibraryIcon from "@mui/icons-material/LocalLibrary";
import RecommendIcon from "@mui/icons-material/Recommend";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAppSelector } from "../../../store/hooks";
import { BookItems } from "../components/BookItems";
import { fetchNewBooks, fetchPopularBooks } from "../api/books.api";
import { useNewBooks, usePopularBooks } from "../api/books.hooks";
import { socketService } from "../../../services/socket.service";
import { queryClient } from "../../../lib/react-query";
import type { Book } from "../types/books.type";
import { logBookEvent } from "../../../services/events.service";
import { syncAddToCart } from "../slice/booksCartSlice";
import { useAppDispatch } from "../../../store/hooks";
import { toast } from "react-toastify";
import { CircularProgress, Pagination } from "@mui/material";

// Category configuration
const CATEGORIES: Record<string, { title: string; subtitle: string; icon: React.ReactNode; color: string }> = {
    all: {
        title: "Browse All Books",
        subtitle: "Explore our complete library collection",
        icon: <LibraryBooksIcon sx={{ fontSize: 32, color: "white" }} />,
        color: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    },
    recommended: {
        title: "Recommended for You",
        subtitle: "AI-powered personalized recommendations",
        icon: <RecommendIcon sx={{ fontSize: 32, color: "white" }} />,
        color: "linear-gradient(135deg, #ec4899 0%, #f43f5e 100%)",
    },
    new: {
        title: "New Arrivals",
        subtitle: "Recently added to our collection",
        icon: <NewReleasesIcon sx={{ fontSize: 32, color: "white" }} />,
        color: "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)",
    },
    trending: {
        title: "Trending Now",
        subtitle: "Most viewed books this week",
        icon: <TrendingUpIcon sx={{ fontSize: 32, color: "white" }} />,
        color: "linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)",
    },
    borrowed: {
        title: "Most Borrowed",
        subtitle: "Popular picks from our readers",
        icon: <LocalLibraryIcon sx={{ fontSize: 32, color: "white" }} />,
        color: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
    },
};

export const BrowseBooks = () => {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const [searchParams] = useSearchParams();
    const category = searchParams.get("category") || "all";
    const categoryConfig = CATEGORIES[category] || CATEGORIES.all;

    // Get recommendations from Redux
    const recommendedBooks = useAppSelector((s) => s.books.recommendBooks);
    const cartItems = useAppSelector((s) => s.bookCart?.items || []);

    // State for fetched books
    // React Query for categories
    const { data: newBooksData, isLoading: loadingNew } = useNewBooks(50);
    const { data: trendingBooksData, isLoading: loadingTrending } = usePopularBooks("views", 50);
    const { data: borrowedBooksData, isLoading: loadingBorrowed } = usePopularBooks("borrows", 50);

    const [categoryBooks, setCategoryBooks] = useState<Book[]>([]);
    const loading = category === "new" ? loadingNew : category === "trending" ? loadingTrending : category === "borrowed" ? loadingBorrowed : false;

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 12;

    useEffect(() => {
        // Reset page when category changes
        setCurrentPage(1);
    }, [category]);

    useEffect(() => {
        if (category === "recommended") {
            setCategoryBooks(recommendedBooks);
        } else if (category === "new") {
            setCategoryBooks(newBooksData?.books || []);
        } else if (category === "trending") {
            setCategoryBooks(trendingBooksData?.books || []);
        } else if (category === "borrowed") {
            setCategoryBooks(borrowedBooksData?.books || []);
        } else {
            setCategoryBooks([]);
        }
    }, [category, recommendedBooks, newBooksData, trendingBooksData, borrowedBooksData]);

    // Real-time updates listener
    useEffect(() => {
        // In BrowseBooks, we might not need to invalidate specifically if we use the same query keys as cache.
        // But adding the listener ensures this page also stays fresh if it's open.
        const cleanup = socketService.onBookUpdated(({ book_id }) => {
            console.log("Book updated in Browse:", book_id);
            queryClient.invalidateQueries({ queryKey: ["books"] });
        });
        return cleanup;
    }, []);


    const handleViewDetail = (book: Book) => {
        logBookEvent({
            book_id: book.id,
            event_type: "click",
            source: `browse_${category}`,
        });
        navigate(`/app/book/${book.id}/preview`, { state: { lastPage: "/app/browse" } });
    };

    const handleBorrow = async (book: Book) => {
        logBookEvent({
            book_id: book.id,
            event_type: "click",
            source: `browse_${category}`,
        });
        const isInCart = cartItems.some((item) => item.id === book.id);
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

    const handlePageChange = (_event: React.ChangeEvent<unknown>, page: number) => {
        setCurrentPage(page);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const totalPages = Math.ceil(categoryBooks.length / itemsPerPage);
    const paginatedBooks = categoryBooks.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    return (
        <Box sx={{ minHeight: "100vh", bgcolor: "var(--bg-secondary)" }}>
            {/* Enhanced Header Section */}
            <Box
                sx={{
                    background: categoryConfig.color,
                    color: "white",
                    py: { xs: 4, md: 6 },
                    mb: category === "all" ? -2 : 3,
                    position: "relative",
                    overflow: "hidden",
                    "&::before": {
                        content: '""',
                        position: "absolute",
                        top: "-30%",
                        right: "-10%",
                        width: "400px",
                        height: "400px",
                        background: "radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%)",
                        borderRadius: "50%",
                    },
                    "&::after": {
                        content: '""',
                        position: "absolute",
                        bottom: "-40%",
                        left: "-5%",
                        width: "300px",
                        height: "300px",
                        background: "radial-gradient(circle, rgba(255,255,255,0.08) 0%, transparent 70%)",
                        borderRadius: "50%",
                    },
                }}
            >
                <Container maxWidth="lg" sx={{ position: "relative", zIndex: 1 }}>
                    {/* Breadcrumbs */}
                    <Breadcrumbs
                        sx={{
                            mb: 3,
                            "& .MuiBreadcrumbs-separator": { color: "rgba(255,255,255,0.5)" },
                        }}
                    >
                        <Link
                            onClick={() => navigate("/app")}
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 0.5,
                                color: "rgba(255,255,255,0.7)",
                                textDecoration: "none",
                                cursor: "pointer",
                                fontSize: "0.9rem",
                                "&:hover": { color: "white" },
                            }}
                        >
                            <HomeIcon fontSize="small" />
                            Home
                        </Link>
                        <Typography
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 0.5,
                                color: "white",
                                fontWeight: 500,
                                fontSize: "0.9rem",
                            }}
                        >
                            {categoryConfig.title}
                        </Typography>
                    </Breadcrumbs>

                    {/* Main Title Section - Centered */}
                    <Box sx={{ textAlign: "center", mb: 4 }}>
                        <Typography
                            variant="h3"
                            sx={{
                                fontWeight: 800,
                                color: "white",
                                mb: 1,
                                fontSize: { xs: "1.75rem", md: "2.5rem" },
                                letterSpacing: "-0.5px",
                                textShadow: "0 2px 10px rgba(0,0,0,0.1)",
                            }}
                        >
                            {categoryConfig.title}
                        </Typography>
                        <Typography
                            variant="body1"
                            sx={{
                                color: "rgba(255,255,255,0.85)",
                                fontSize: { xs: "0.95rem", md: "1.1rem" },
                            }}
                        >
                            {categoryConfig.subtitle}
                        </Typography>
                    </Box>

                    {/* Enhanced Category Tabs - Centered */}
                    <Box
                        sx={{
                            display: "flex",
                            justifyContent: "center",
                        }}
                    >
                        <Box
                            sx={{
                                display: "flex",
                                gap: 1,
                                flexWrap: "wrap",
                                justifyContent: "center",
                                p: 1,
                                borderRadius: 3,
                                background: "rgba(0,0,0,0.15)",
                                backdropFilter: "blur(10px)",
                            }}
                        >
                            {Object.entries(CATEGORIES).map(([key, config]) => {
                                const isActive = category === key;
                                return (
                                    <Box
                                        key={key}
                                        onClick={() => navigate(`/app/browse${key === "all" ? "" : `?category=${key}`}`)}
                                        sx={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: 1,
                                            px: 2,
                                            py: 1,
                                            borderRadius: 2,
                                            cursor: "pointer",
                                            transition: "all 0.2s ease",
                                            bgcolor: isActive ? "rgba(255,255,255,0.95)" : "transparent",
                                            color: isActive ? "#1e293b" : "rgba(255,255,255,0.9)",
                                            fontWeight: isActive ? 700 : 500,
                                            fontSize: "0.85rem",
                                            boxShadow: isActive ? "0 4px 12px rgba(0,0,0,0.15)" : "none",
                                            "&:hover": {
                                                bgcolor: isActive ? "rgba(255,255,255,1)" : "rgba(255,255,255,0.1)",
                                                transform: "translateY(-1px)",
                                            },
                                            "& svg": {
                                                fontSize: 18,
                                                opacity: isActive ? 1 : 0.8,
                                            },
                                        }}
                                    >
                                        {key === "all" && <LibraryBooksIcon />}
                                        {key === "recommended" && <RecommendIcon />}
                                        {key === "new" && <NewReleasesIcon />}
                                        {key === "trending" && <TrendingUpIcon />}
                                        {key === "borrowed" && <LocalLibraryIcon />}
                                        <span>{config.title.replace("for You", "").trim()}</span>
                                    </Box>
                                );
                            })}
                        </Box>
                    </Box>
                </Container>
            </Box>

            {/* Content */}
            {category === "all" ? (
                <ListBook
                    userRole={EUserRole.MEMBER}
                    showFilters={true}
                    itemsPerPage={12}
                    containerMaxWidth="lg"
                    eventSource="browse_all_books"
                />
            ) : (
                <Container maxWidth="lg" sx={{ py: 4 }}>
                    {/* Loading */}
                    {loading && (
                        <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
                            <CircularProgress size={50} sx={{ color: "var(--blue-500)" }} />
                        </Box>
                    )}

                    {/* Empty State */}
                    {!loading && categoryBooks.length === 0 && (
                        <Box sx={{ textAlign: "center", py: 8 }}>
                            <Typography variant="h2" sx={{ fontSize: "4rem", mb: 2 }}>📚</Typography>
                            <Typography variant="h5" fontWeight={600}>
                                No books found in this category
                            </Typography>
                        </Box>
                    )}

                    {/* Books Grid */}
                    {!loading && paginatedBooks.length > 0 && (
                        <>
                            <Box
                                sx={{
                                    display: "flex",
                                    flexWrap: "wrap",
                                    gap: 3,
                                    mb: 4,
                                }}
                            >
                                {paginatedBooks.map((book: Book) => (
                                    <Box
                                        key={book.id}
                                        sx={{
                                            width: {
                                                xs: "100%",
                                                sm: "calc(50% - 12px)",
                                                md: "calc(33.333% - 16px)",
                                                lg: "calc(25% - 18px)",
                                            },
                                        }}
                                    >
                                        <BookItems
                                            book={book}
                                            role={EUserRole.MEMBER}
                                            onViewDetail={handleViewDetail}
                                            onBorrow={handleBorrow}
                                        />
                                    </Box>
                                ))}
                            </Box>

                            {/* Pagination */}
                            {totalPages > 1 && (
                                <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
                                    <Pagination
                                        count={totalPages}
                                        page={currentPage}
                                        onChange={handlePageChange}
                                        color="primary"
                                        size="large"
                                        showFirstButton
                                        showLastButton
                                    />
                                </Box>
                            )}

                            {/* Results Info */}
                            <Box sx={{ display: "flex", justifyContent: "center", mt: 2 }}>
                                <Typography variant="body2" color="text.secondary">
                                    Showing{" "}
                                    <strong>
                                        {(currentPage - 1) * itemsPerPage + 1} -{" "}
                                        {Math.min(currentPage * itemsPerPage, categoryBooks.length)}
                                    </strong>{" "}
                                    of <strong>{categoryBooks.length}</strong> books
                                </Typography>
                            </Box>
                        </>
                    )}
                </Container>
            )}
        </Box>
    );
};
