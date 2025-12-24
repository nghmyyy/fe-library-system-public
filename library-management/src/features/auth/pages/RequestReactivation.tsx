import { Box, TextField, Typography, Button } from "@mui/material";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { requestReactivation } from "../api/auth.api";
import { toast } from "react-toastify";
import EmailIcon from "@mui/icons-material/Email";
import SendIcon from "@mui/icons-material/Send";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import MenuBookIcon from "@mui/icons-material/MenuBook";

interface RequestReactivationForm {
    identifier: string;
}

const RequestReactivation = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<RequestReactivationForm>();

    const onSubmit = async (data: RequestReactivationForm) => {
        try {
            setLoading(true);
            await requestReactivation({ username: data.identifier });
            setSubmitted(true);
        } catch (error: any) {
            toast.error(error?.response?.data?.message || "Request failed");
        } finally {
            setLoading(false);
        }
    };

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
                    maxWidth: "450px",
                    width: "100%",
                    backdropFilter: "blur(10px)",
                    background: "var(--bg-muted)",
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
                    }}
                >
                    <MenuBookIcon sx={{ fontSize: 48, color: "white", mb: 1 }} />
                    <Typography variant="h4" fontWeight="bold" sx={{ color: "white" }}>
                        Reactivate Account
                    </Typography>
                </Box>

                {/* Content */}
                <Box sx={{ p: 4 }}>
                    {!submitted ? (
                        <>
                            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                                Enter your username or email to receive a reactivation link.
                            </Typography>
                            <form onSubmit={handleSubmit(onSubmit)}>
                                <TextField
                                    fullWidth
                                    sx={{ mb: 3 }}
                                    label="Username or Email"
                                    {...register("identifier", {
                                        required: "Username or email is required!",
                                    })}
                                    error={!!errors.identifier}
                                    helperText={errors.identifier?.message}
                                    InputProps={{
                                        startAdornment: (
                                            <EmailIcon sx={{ mr: 1, color: "action.active" }} />
                                        ),
                                    }}
                                />

                                <Button
                                    type="submit"
                                    variant="contained"
                                    color="primary"
                                    fullWidth
                                    disabled={loading}
                                    startIcon={<SendIcon />}
                                    sx={{
                                        py: 1.5,
                                        mb: 2,
                                        textTransform: "none",
                                        fontSize: "1rem",
                                        fontWeight: 600,
                                    }}
                                >
                                    {loading ? "Sending..." : "Send Reactivation Link"}
                                </Button>

                                <Button
                                    variant="outlined"
                                    color="primary"
                                    fullWidth
                                    onClick={handleNavigateToLogin}
                                    startIcon={<ArrowBackIcon />}
                                    sx={{
                                        py: 1.5,
                                        textTransform: "none",
                                        fontSize: "1rem",
                                        fontWeight: 600,
                                        borderWidth: 2,
                                        "&:hover": {
                                            borderWidth: 2,
                                        },
                                    }}
                                >
                                    Back to Login
                                </Button>
                            </form>
                        </>
                    ) : (
                        <>
                            <Typography
                                variant="h6"
                                color="success.main"
                                textAlign="center"
                                sx={{ mb: 2 }}
                            >
                                Request Sent!
                            </Typography>
                            <Typography
                                variant="body1"
                                color="text.secondary"
                                textAlign="center"
                                sx={{ mb: 3 }}
                            >
                                If your account is eligible for reactivation, you will receive
                                an email shortly.
                            </Typography>
                            <Button
                                variant="contained"
                                color="primary"
                                fullWidth
                                onClick={handleNavigateToLogin}
                                sx={{
                                    py: 1.5,
                                    textTransform: "none",
                                    fontSize: "1rem",
                                    fontWeight: 600,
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

export default RequestReactivation;
