import {
    Box,
    Button,
    Container,
    Typography,
    Stack,
    Paper,
    Grid,
    useTheme,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import AutoStoriesIcon from "@mui/icons-material/AutoStories";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import QrCodeScannerIcon from "@mui/icons-material/QrCodeScanner";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import { useEffect } from "react";
import { useAppSelector } from "../store/hooks";

const features = [
    {
        icon: <SmartToyIcon sx={{ fontSize: 48 }} />,
        title: "AI-Powered Recommendations",
        description:
            "Get personalized book suggestions based on your reading habits and preferences.",
    },
    {
        icon: <QrCodeScannerIcon sx={{ fontSize: 48 }} />,
        title: "Quick Checkout with QR",
        description:
            "Scan your QR code at the counter for instant book checkout. No waiting in lines.",
    },
    {
        icon: <AutoStoriesIcon sx={{ fontSize: 48 }} />,
        title: "Digital Preview",
        description:
            "Preview the first pages of any book online before deciding to borrow.",
    },
    {
        icon: <NotificationsActiveIcon sx={{ fontSize: 48 }} />,
        title: "Smart Notifications",
        description:
            "Get real-time alerts for due dates, new arrivals, and lending updates.",
    },
];

export const LandingPage = () => {
    const theme = useTheme();
    const navigate = useNavigate();
    const isAuthenticated = useAppSelector((s) => s.auth.isAuthenticated);

    useEffect(() => {
        if (isAuthenticated) {
            navigate("/app", { replace: true });
        }
    }, [isAuthenticated, navigate]);

    return (
        <Box
            sx={{
                minHeight: "100vh",
                background:
                    theme.palette.mode === "dark"
                        ? "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)"
                        : "linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)",
                color: "white",
                overflow: "hidden",
            }}
        >
            {/* Hero Section */}
            <Container maxWidth="lg" sx={{ py: { xs: 6, md: 12 } }}>
                <Stack
                    direction={{ xs: "column", md: "row" }}
                    alignItems="center"
                    spacing={6}
                >
                    <Box flex={1} textAlign={{ xs: "center", md: "left" }}>
                        <Typography
                            variant="h1"
                            sx={{
                                fontWeight: 900,
                                fontSize: { xs: "2.5rem", md: "4rem" },
                                lineHeight: 1.1,
                                mb: 2,
                                textShadow: "0 4px 20px rgba(0,0,0,0.3)",
                                color: "white",
                            }}
                        >
                            Your Modern
                            <br />
                            <Box
                                component="span"
                                sx={{
                                    background:
                                        "linear-gradient(90deg, #ffd700, #ff6b6b, #c56cf0)",
                                    WebkitBackgroundClip: "text",
                                    WebkitTextFillColor: "transparent",
                                }}
                            >
                                AI Library
                            </Box>
                        </Typography>
                        <Typography
                            variant="h5"
                            sx={{
                                opacity: 0.9,
                                mb: 4,
                                fontWeight: 400,
                                lineHeight: 1.6,
                                color: "white",
                            }}
                        >
                            Discover, borrow, and manage books with ease. Powered by
                            artificial intelligence for a smarter reading experience.
                        </Typography>
                        <Stack
                            direction={{ xs: "column", sm: "row" }}
                            spacing={2}
                            justifyContent={{ xs: "center", md: "flex-start" }}
                        >
                            <Button
                                variant="contained"
                                size="large"
                                onClick={() => navigate("/auth/login")}
                                sx={{
                                    px: 5,
                                    py: 1.5,
                                    fontSize: "1.1rem",
                                    fontWeight: 600,
                                    borderRadius: 3,
                                    background: "white",
                                    color: "#667eea",
                                    "&:hover": {
                                        background: "rgba(255,255,255,0.9)",
                                        transform: "translateY(-2px)",
                                        boxShadow: "0 8px 25px rgba(0,0,0,0.2)",
                                    },
                                    transition: "all 0.3s ease",
                                }}
                            >
                                Get Started
                            </Button>
                            <Button
                                variant="outlined"
                                size="large"
                                onClick={() => navigate("/auth/register")}
                                sx={{
                                    px: 5,
                                    py: 1.5,
                                    fontSize: "1.1rem",
                                    fontWeight: 600,
                                    borderRadius: 3,
                                    borderColor: "white",
                                    color: "white",
                                    "&:hover": {
                                        borderColor: "white",
                                        background: "rgba(255,255,255,0.1)",
                                        transform: "translateY(-2px)",
                                    },
                                    transition: "all 0.3s ease",
                                }}
                            >
                                Create Account
                            </Button>
                        </Stack>
                    </Box>

                    {/* Hero illustration */}
                    <Box
                        flex={1}
                        sx={{
                            position: "relative",
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center",
                        }}
                    >
                        <Box
                            sx={{
                                width: { xs: 250, md: 350 },
                                height: { xs: 250, md: 350 },
                                borderRadius: "50%",
                                background: "rgba(255,255,255,0.15)",
                                backdropFilter: "blur(10px)",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
                                animation: "float 6s ease-in-out infinite",
                                "@keyframes float": {
                                    "0%, 100%": { transform: "translateY(0px)" },
                                    "50%": { transform: "translateY(-20px)" },
                                },
                            }}
                        >
                            <AutoStoriesIcon
                                sx={{
                                    fontSize: { xs: 120, md: 180 },
                                    color: "white",
                                    filter: "drop-shadow(0 10px 30px rgba(0,0,0,0.3))",
                                }}
                            />
                        </Box>
                    </Box>
                </Stack>
            </Container>

            {/* Features Section */}
            <Box
                sx={{
                    background:
                        theme.palette.mode === "dark"
                            ? "rgba(0,0,0,0.3)"
                            : "rgba(0,0,0,0.1)",
                    py: { xs: 6, md: 10 },
                }}
            >
                <Container maxWidth="lg">
                    <Typography
                        variant="h3"
                        textAlign="center"
                        sx={{ fontWeight: 700, mb: 6, color: "white" }}
                    >
                        Why Choose Us?
                    </Typography>

                    <Grid container spacing={4}>
                        {features.map((feature, index) => (
                            <Grid size={{ xs: 12, sm: 6, md: 3 }} key={index}>
                                <Paper
                                    elevation={0}
                                    sx={{
                                        p: 3,
                                        height: "100%",
                                        background: "rgba(255,255,255,0.1)",
                                        backdropFilter: "blur(10px)",
                                        borderRadius: 4,
                                        textAlign: "center",
                                        transition: "all 0.3s ease",
                                        "&:hover": {
                                            transform: "translateY(-8px)",
                                            background: "rgba(255,255,255,0.15)",
                                            boxShadow: "0 20px 40px rgba(0,0,0,0.2)",
                                        },
                                    }}
                                >
                                    <Box
                                        sx={{
                                            color: "#ffd700",
                                            mb: 2,
                                        }}
                                    >
                                        {feature.icon}
                                    </Box>
                                    <Typography
                                        variant="h6"
                                        sx={{ fontWeight: 600, mb: 1, color: "white" }}
                                    >
                                        {feature.title}
                                    </Typography>
                                    <Typography
                                        variant="body2"
                                        sx={{ opacity: 0.8, color: "white" }}
                                    >
                                        {feature.description}
                                    </Typography>
                                </Paper>
                            </Grid>
                        ))}
                    </Grid>
                </Container>
            </Box>

            {/* CTA Section */}
            <Container maxWidth="md" sx={{ py: { xs: 6, md: 10 }, textAlign: "center" }}>
                <Typography
                    variant="h4"
                    sx={{ fontWeight: 700, mb: 2, color: "white" }}
                >
                    Ready to Start Reading?
                </Typography>
                <Typography
                    variant="body1"
                    sx={{ opacity: 0.9, mb: 4, maxWidth: 500, mx: "auto", color: "white" }}
                >
                    Join thousands of readers who have transformed their library
                    experience. Sign up today and get access to our entire collection.
                </Typography>
                <Button
                    variant="contained"
                    size="large"
                    onClick={() => navigate("/auth/register")}
                    sx={{
                        px: 6,
                        py: 1.5,
                        fontSize: "1.1rem",
                        fontWeight: 600,
                        borderRadius: 3,
                        background: "linear-gradient(90deg, #ffd700, #ff6b6b)",
                        "&:hover": {
                            background: "linear-gradient(90deg, #ffdd33, #ff8080)",
                            transform: "translateY(-2px)",
                            boxShadow: "0 8px 25px rgba(255,215,0,0.3)",
                        },
                        transition: "all 0.3s ease",
                    }}
                >
                    Join Now - It's Free
                </Button>
            </Container>

            {/* Footer */}
            <Box
                sx={{
                    py: 3,
                    textAlign: "center",
                    borderTop: "1px solid rgba(255,255,255,0.1)",
                }}
            >
                <Typography variant="body2" sx={{ opacity: 0.6, color: "white" }}>
                    © 2026 AI Library Management System. All rights reserved.
                </Typography>
            </Box>
        </Box>
    );
};

export default LandingPage;
