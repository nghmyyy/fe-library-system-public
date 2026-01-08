import {
    Box,
    Button,
    Container,
    Typography,
    Stack,
    Paper,
    Grid,
    useTheme,
    alpha,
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
                        ? `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.background.default} 100%)`
                        : `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
                color: "white",
                overflow: "hidden",
                position: "relative",
            }}
        >
            {/* Background Texture/Blob */}
            <Box
                sx={{
                    position: "absolute",
                    top: -100,
                    right: -100,
                    width: 600,
                    height: 600,
                    background: alpha(theme.palette.secondary.main, 0.3),
                    filter: "blur(100px)",
                    borderRadius: "50%",
                    zIndex: 0,
                }}
            />

            {/* Hero Section */}
            <Container maxWidth="lg" sx={{ py: { xs: 8, md: 16 }, position: "relative", zIndex: 1 }}>
                <Stack
                    direction={{ xs: "column", md: "row" }}
                    alignItems="center"
                    spacing={8}
                >
                    <Box flex={1} textAlign={{ xs: "center", md: "left" }}>
                        <Typography
                            variant="h1"
                            sx={{
                                fontWeight: 800,
                                fontSize: { xs: "2.5rem", md: "4.5rem" },
                                lineHeight: 1.1,
                                mb: 3,
                                textShadow: "0 10px 30px rgba(0,0,0,0.2)",
                                color: "white",
                            }}
                        >
                            Your Modern
                            <br />
                            <Box
                                component="span"
                                sx={{
                                    background: `linear-gradient(90deg, #ffcc00, ${theme.palette.secondary.light})`,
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
                                mb: 5,
                                fontWeight: 400,
                                lineHeight: 1.6,
                                color: "rgba(255,255,255,0.9)",
                                maxWidth: 600,
                                mx: { xs: "auto", md: 0 },
                            }}
                        >
                            Discover, borrow, and manage books with ease. Powered by
                            artificial intelligence for a smarter reading experience.
                        </Typography>
                        <Stack
                            direction={{ xs: "column", sm: "row" }}
                            spacing={3}
                            justifyContent={{ xs: "center", md: "flex-start" }}
                        >
                            <Button
                                variant="contained"
                                size="large"
                                onClick={() => navigate("/auth/login")}
                                sx={{
                                    px: 5,
                                    py: 1.8,
                                    fontSize: "1.1rem",
                                    fontWeight: 700,
                                    borderRadius: "99px",
                                    background: "white",
                                    color: theme.palette.primary.main,
                                    boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
                                    "&:hover": {
                                        background: "#f8fafc",
                                        transform: "translateY(-2px)",
                                        boxShadow: "0 15px 40px rgba(0,0,0,0.3)",
                                    },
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
                                    py: 1.8,
                                    fontSize: "1.1rem",
                                    fontWeight: 700,
                                    borderRadius: "99px",
                                    borderColor: "rgba(255,255,255,0.5)",
                                    borderWidth: 2,
                                    color: "white",
                                    backdropFilter: "blur(10px)",
                                    "&:hover": {
                                        borderColor: "white",
                                        background: "rgba(255,255,255,0.1)",
                                        borderWidth: 2,
                                        transform: "translateY(-2px)",
                                    },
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
                                width: { xs: 280, md: 450 },
                                height: { xs: 280, md: 450 },
                                borderRadius: "40% 60% 70% 30% / 40% 50% 60% 50%",
                                background: "rgba(255,255,255,0.1)",
                                backdropFilter: "blur(12px)",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
                                border: "1px solid rgba(255,255,255,0.2)",
                                animation: "float 8s ease-in-out infinite alternate",
                                "@keyframes float": {
                                    "0%": { borderRadius: "40% 60% 70% 30% / 40% 50% 60% 50%", transform: "translateY(0px)" },
                                    "100%": { borderRadius: "60% 40% 30% 70% / 60% 30% 70% 40%", transform: "translateY(-20px)" },
                                },
                            }}
                        >
                            <AutoStoriesIcon
                                sx={{
                                    fontSize: { xs: 120, md: 200 },
                                    color: "white",
                                    filter: "drop-shadow(0 10px 20px rgba(0,0,0,0.2))",
                                }}
                            />
                        </Box>
                    </Box>
                </Stack>
            </Container>

            {/* Features Section */}
            <Box
                sx={{
                    background: "rgba(0,0,0,0.2)",
                    backdropFilter: "blur(20px)",
                    py: { xs: 8, md: 12 },
                    mt: 4,
                }}
            >
                <Container maxWidth="lg">
                    <Typography
                        variant="h2"
                        textAlign="center"
                        sx={{ fontWeight: 700, mb: 8, color: "white", fontSize: { xs: "2rem", md: "3rem" } }}
                    >
                        Why Choose Us?
                    </Typography>

                    <Grid container spacing={4}>
                        {features.map((feature, index) => (
                            <Grid size={{ xs: 12, sm: 6, md: 3 }} key={index}>
                                <Paper
                                    elevation={0}
                                    sx={{
                                        p: 4,
                                        height: "100%",
                                        background: "rgba(255,255,255,0.05)",
                                        backdropFilter: "blur(12px)",
                                        borderRadius: 6,
                                        textAlign: "center",
                                        border: "1px solid rgba(255,255,255,0.1)",
                                        transition: "all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)",
                                        display: "flex",
                                        flexDirection: "column",
                                        alignItems: "center",
                                        "&:hover": {
                                            transform: "translateY(-10px)",
                                            background: "rgba(255,255,255,0.1)",
                                            boxShadow: "0 20px 40px rgba(0,0,0,0.2)",
                                            borderColor: theme.palette.secondary.main,
                                        },
                                    }}
                                >
                                    <Box
                                        sx={{
                                            color: theme.palette.secondary.light,
                                            mb: 3,
                                            p: 2,
                                            borderRadius: "50%",
                                            background: "rgba(255,255,255,0.05)",
                                        }}
                                    >
                                        {feature.icon}
                                    </Box>
                                    <Typography
                                        variant="h6"
                                        sx={{ fontWeight: 700, mb: 2, color: "white" }}
                                    >
                                        {feature.title}
                                    </Typography>
                                    <Typography
                                        variant="body1"
                                        sx={{ opacity: 0.7, color: "white", lineHeight: 1.7 }}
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
            <Container maxWidth="md" sx={{ py: { xs: 10, md: 20 }, textAlign: "center" }}>
                <Typography
                    variant="h3"
                    sx={{ fontWeight: 800, mb: 3, color: "white" }}
                >
                    Ready to Start Reading?
                </Typography>
                <Typography
                    variant="h6"
                    sx={{ opacity: 0.8, mb: 6, maxWidth: 600, mx: "auto", color: "white", fontWeight: 400 }}
                >
                    Join thousands of readers who have transformed their library
                    experience. Sign up today and get access to our entire collection.
                </Typography>
                <Button
                    variant="contained"
                    size="large"
                    onClick={() => navigate("/auth/register")}
                    sx={{
                        px: 8,
                        py: 2,
                        fontSize: "1.25rem",
                        fontWeight: 700,
                        borderRadius: "99px",
                        background: `linear-gradient(90deg, #ffcc00, ${theme.palette.secondary.main})`,
                        color: theme.palette.primary.dark,
                        boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
                        "&:hover": {
                            transform: "translateY(-2px)",
                            boxShadow: "0 20px 40px rgba(0,0,0,0.3)",
                            filter: "brightness(1.1)",
                        },
                    }}
                >
                    Join Now - It's Free
                </Button>
            </Container>

            {/* Footer */}
            <Box
                sx={{
                    py: 4,
                    textAlign: "center",
                    borderTop: "1px solid rgba(255,255,255,0.1)",
                    background: "rgba(0,0,0,0.2)",
                    backdropFilter: "blur(5px)",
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
