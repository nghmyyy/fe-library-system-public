import {
    Box,
    Typography,
    IconButton,
    Skeleton,
    Stack,
    Chip,
    useTheme,
    alpha,
    Button,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { useRef, useState, useEffect } from "react";
import type { Book } from "../types/books.type";

interface BookCarouselProps {
    title: string;
    books: Book[];
    loading?: boolean;
    icon?: React.ReactNode;
    viewAllLink?: string;
}

export const BookCarousel = ({
    title,
    books,
    loading = false,
    icon,
    viewAllLink,
}: BookCarouselProps) => {
    const theme = useTheme();
    const navigate = useNavigate();
    const scrollRef = useRef<HTMLDivElement>(null);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(false);

    const checkScroll = () => {
        if (scrollRef.current) {
            const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
            setCanScrollLeft(scrollLeft > 0);
            setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 10);
        }
    };

    useEffect(() => {
        checkScroll();
        window.addEventListener("resize", checkScroll);
        return () => window.removeEventListener("resize", checkScroll);
    }, [books]);

    const scroll = (direction: "left" | "right") => {
        if (scrollRef.current) {
            const scrollAmount = 400;
            scrollRef.current.scrollBy({
                left: direction === "left" ? -scrollAmount : scrollAmount,
                behavior: "smooth",
            });
            setTimeout(checkScroll, 300);
        }
    };

    const handleBookClick = (bookId: string) => {
        navigate(`/app/book/${bookId}/preview/`);
    };

    if (loading) {
        return (
            <Box sx={{ mb: 4 }}>
                <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
                    {icon}
                    <Typography variant="h5" sx={{ fontWeight: 600 }}>
                        {title}
                    </Typography>
                </Stack>
                <Stack direction="row" spacing={2} sx={{ overflow: "hidden" }}>
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                        <Box key={i} sx={{ flexShrink: 0 }}>
                            <Skeleton
                                variant="rounded"
                                width={170}
                                height={240}
                                sx={{ mb: 1, borderRadius: 2 }}
                            />
                            <Skeleton variant="text" width={140} />
                            <Skeleton variant="text" width={100} />
                        </Box>
                    ))}
                </Stack>
            </Box>
        );
    }

    if (books.length === 0) {
        return null;
    }

    return (
        <Box sx={{ mb: 4, position: "relative" }}>
            <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                sx={{ mb: 2 }}
            >
                <Stack direction="row" alignItems="center" spacing={1}>
                    {icon}
                    <Typography variant="h5" sx={{ fontWeight: 700 }}>
                        {title}
                    </Typography>
                </Stack>
                <Stack direction="row" alignItems="center" spacing={2}>
                    <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ fontWeight: 500 }}
                    >
                        {books.length} books
                    </Typography>
                    {viewAllLink && (
                        <Button
                            size="small"
                            endIcon={<ArrowForwardIcon />}
                            onClick={() => navigate(viewAllLink)}
                            sx={{
                                textTransform: "none",
                                fontWeight: 600,
                                color: "primary.main",
                                "&:hover": {
                                    bgcolor: alpha(theme.palette.primary.main, 0.08),
                                },
                            }}
                        >
                            View All
                        </Button>
                    )}
                </Stack>
            </Stack>

            <Box sx={{ position: "relative" }}>
                {/* Left fade gradient */}
                {canScrollLeft && (
                    <Box
                        sx={{
                            position: "absolute",
                            left: 0,
                            top: 0,
                            bottom: 0,
                            width: 60,
                            background: `linear-gradient(to right, ${theme.palette.background.default}, transparent)`,
                            zIndex: 1,
                            pointerEvents: "none",
                        }}
                    />
                )}

                {/* Right fade gradient */}
                {canScrollRight && (
                    <Box
                        sx={{
                            position: "absolute",
                            right: 0,
                            top: 0,
                            bottom: 0,
                            width: 60,
                            background: `linear-gradient(to left, ${theme.palette.background.default}, transparent)`,
                            zIndex: 1,
                            pointerEvents: "none",
                        }}
                    />
                )}

                {/* Left scroll button */}
                {canScrollLeft && (
                    <IconButton
                        onClick={() => scroll("left")}
                        sx={{
                            position: "absolute",
                            left: 0,
                            top: "40%",
                            transform: "translateY(-50%)",
                            zIndex: 3,
                            bgcolor: alpha(theme.palette.primary.main, 0.9),
                            color: "white",
                            width: 44,
                            height: 44,
                            boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
                            "&:hover": {
                                bgcolor: theme.palette.primary.dark,
                                transform: "translateY(-50%) scale(1.1)",
                            },
                            transition: "all 0.2s ease",
                        }}
                    >
                        <ArrowBackIosNewIcon />
                    </IconButton>
                )}

                {/* Right scroll button */}
                {canScrollRight && (
                    <IconButton
                        onClick={() => scroll("right")}
                        sx={{
                            position: "absolute",
                            right: 0,
                            top: "40%",
                            transform: "translateY(-50%)",
                            zIndex: 3,
                            bgcolor: alpha(theme.palette.primary.main, 0.9),
                            color: "white",
                            width: 44,
                            height: 44,
                            boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
                            "&:hover": {
                                bgcolor: theme.palette.primary.dark,
                                transform: "translateY(-50%) scale(1.1)",
                            },
                            transition: "all 0.2s ease",
                        }}
                    >
                        <ArrowForwardIosIcon />
                    </IconButton>
                )}

                {/* Scrollable container */}
                <Box
                    ref={scrollRef}
                    onScroll={checkScroll}
                    sx={{
                        display: "flex",
                        gap: 2.5,
                        overflowX: "auto",
                        scrollSnapType: "x mandatory",
                        scrollbarWidth: "none",
                        "&::-webkit-scrollbar": { display: "none" },
                        px: 1,
                        py: 2,
                    }}
                >
                    {books.map((book) => (
                        <Box
                            key={book.id}
                            onClick={() => handleBookClick(book.id)}
                            sx={{
                                flexShrink: 0,
                                width: 170,
                                cursor: "pointer",
                                scrollSnapAlign: "start",
                                transition: "all 0.3s ease",
                                "&:hover": {
                                    transform: "translateY(-8px) scale(1.02)",
                                },
                            }}
                        >
                            <Box
                                sx={{
                                    width: "100%",
                                    height: 240,
                                    borderRadius: 3,
                                    overflow: "hidden",
                                    boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
                                    mb: 1.5,
                                    position: "relative",
                                    transition: "all 0.3s ease",
                                    "&:hover": {
                                        boxShadow: "0 8px 30px rgba(0,0,0,0.2)",
                                    },
                                }}
                            >
                                {book.cover_url ? (
                                    <img
                                        src={book.cover_url}
                                        alt={book.title}
                                        style={{
                                            width: "100%",
                                            height: "100%",
                                            objectFit: "cover",
                                        }}
                                        loading="lazy"
                                    />
                                ) : (
                                    <Box
                                        sx={{
                                            width: "100%",
                                            height: "100%",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            background: `linear-gradient(135deg, ${theme.palette.primary.light}, ${theme.palette.secondary.light})`,
                                            color: "white",
                                            fontSize: 56,
                                        }}
                                    >
                                        📖
                                    </Box>
                                )}
                                {/* Availability badge */}
                                {book.available_copies !== undefined && (
                                    <Chip
                                        label={
                                            book.available_copies > 0
                                                ? `${book.available_copies} left`
                                                : "Borrowed"
                                        }
                                        size="small"
                                        sx={{
                                            position: "absolute",
                                            top: 8,
                                            right: 8,
                                            fontWeight: 600,
                                            fontSize: "0.7rem",
                                            bgcolor:
                                                book.available_copies > 0
                                                    ? alpha(theme.palette.success.main, 0.9)
                                                    : alpha(theme.palette.warning.main, 0.9),
                                            color: "white",
                                        }}
                                    />
                                )}
                            </Box>
                            <Typography
                                variant="body2"
                                sx={{
                                    fontWeight: 600,
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                    whiteSpace: "nowrap",
                                    mb: 0.5,
                                }}
                            >
                                {book.title}
                            </Typography>
                            <Typography
                                variant="caption"
                                color="text.secondary"
                                sx={{
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                    whiteSpace: "nowrap",
                                    display: "block",
                                }}
                            >
                                {book.author}
                            </Typography>
                        </Box>
                    ))}
                </Box>
            </Box>
        </Box>
    );
};

export default BookCarousel;

