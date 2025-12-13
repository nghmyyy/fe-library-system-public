import { Box, Typography, CircularProgress, Button } from "@mui/material";
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { verifyEmail } from "../api/auth.api";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorIcon from "@mui/icons-material/Error";
import LoginIcon from "@mui/icons-material/Login";
import MenuBookIcon from "@mui/icons-material/MenuBook";

type VerificationStatus = "loading" | "success" | "error";

const VerifyEmail = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [status, setStatus] = useState<VerificationStatus>("loading");
    const [message, setMessage] = useState("");

    useEffect(() => {
        const token = searchParams.get("token");

        if (!token) {
            setStatus("error");
            setMessage("Verification token is missing. Please check your email link.");
            return;
        }

        const verify = async () => {
            try {
                const response = await verifyEmail({ token });
                setStatus("success");
                setMessage(response.message || "Email verified successfully!");
            } catch (error: any) {
                setStatus("error");
                setMessage(
                    error?.response?.data?.message ||
                    "Email verification failed. The token may be invalid or expired."
                );
            }
        };

        verify();
    }, [searchParams]);

    const handleNavigateToLogin = () => {
        navigate("/auth/login");
    };

    return (
        <Box
            sx={{
                minHeight: "100vh",
                width: "100vw",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                background: "var(--bg-secondary)",
                py: 4,
            }}
        >
            <Box
                sx={{
                    boxShadow: "var(--shadow-xl)",
                    maxWidth: "500px",
                    width: "100%",
                    backdropFilter: "blur(10px)",
                    background: "rgba(255, 255, 255, 0.95)",
                    borderRadius: "1.5rem",
                    my: 2,
                }}
            >
                {/* Header */}
                <Box
                    sx={{
                        textAlign: "center",
                        p: 4,
                        borderTopLeftRadius: "1.5rem",
                        borderTopRightRadius: "1.5rem",
                        background:
                            "linear-gradient(135deg, var(--blue-500) 0%, var(--blue-600) 100%)",
                        zIndex: 1,
                    }}
                >
                    <MenuBookIcon sx={{ fontSize: 48, color: "white", mb: 1 }} />
                    <Typography variant="h4" fontWeight="bold" sx={{ color: "white" }}>
                        Email Verification
                    </Typography>
                </Box>

                {/* Content */}
                <Box sx={{ p: 4, textAlign: "center" }}>
                    {status === "loading" && (
                        <>
                            <CircularProgress size={60} sx={{ mb: 3 }} />
                            <Typography variant="h6" color="text.secondary">
                                Verifying your email...
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                                Please wait while we verify your email address.
                            </Typography>
                        </>
                    )}

                    {status === "success" && (
                        <>
                            <CheckCircleIcon
                                sx={{ fontSize: 80, color: "success.main", mb: 2 }}
                            />
                            <Typography
                                variant="h5"
                                fontWeight="bold"
                                color="success.main"
                                sx={{ mb: 2 }}
                            >
                                Verification Successful!
                            </Typography>
                            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                                {message}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                                You can now log in to your account.
                            </Typography>
                            <Button
                                variant="contained"
                                color="primary"
                                fullWidth
                                onClick={handleNavigateToLogin}
                                startIcon={<LoginIcon />}
                                sx={{
                                    py: 1.5,
                                    textTransform: "none",
                                    fontSize: "1rem",
                                    fontWeight: 600,
                                }}
                            >
                                Go to Login
                            </Button>
                        </>
                    )}

                    {status === "error" && (
                        <>
                            <ErrorIcon sx={{ fontSize: 80, color: "error.main", mb: 2 }} />
                            <Typography
                                variant="h5"
                                fontWeight="bold"
                                color="error.main"
                                sx={{ mb: 2 }}
                            >
                                Verification Failed
                            </Typography>
                            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                                {message}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                                Please try registering again or contact support if the problem
                                persists.
                            </Typography>
                            <Button
                                variant="outlined"
                                color="primary"
                                fullWidth
                                onClick={handleNavigateToLogin}
                                startIcon={<LoginIcon />}
                                sx={{
                                    py: 1.5,
                                    textTransform: "none",
                                    fontSize: "1rem",
                                    fontWeight: 600,
                                    borderWidth: 2,
                                    "&:hover": {
                                        borderWidth: 2,
                                        bgcolor: "primary.light",
                                        color: "white",
                                    },
                                }}
                            >
                                Back to Login
                            </Button>
                        </>
                    )}
                </Box>
            </Box>
        </Box>
    );
};

export default VerifyEmail;
