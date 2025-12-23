import {
  Box,
  TextField,
  Typography,
  Button,
  Paper,
  Container,
} from "@mui/material";
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import EmailIcon from "@mui/icons-material/Email";
import SendIcon from "@mui/icons-material/Send";
import LockIcon from "@mui/icons-material/Lock";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import { useNavigate, useLocation } from "react-router-dom";
import { useAppDispatch } from "../../../store/hooks";
import { setupUserEmail } from "../slice/authSlice";

interface EmailFormData {
  email: string;
  password: string;
}

interface LocationState {
  username?: string;
  requiresPassword?: boolean;
}

export const EnterEmail = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as LocationState;

  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EmailFormData>();

  // Redirect if no username provided
  useEffect(() => {
    if (!state?.username) {
      navigate("/auth/login");
    }
  }, [state, navigate]);

  const onSubmit = async (data: EmailFormData) => {
    if (!state?.username) return;

    try {
      setLoading(true);

      await dispatch(
        setupUserEmail({
          username: state.username,
          password: data.password,
          email: data.email,
        })
      ).unwrap();

      // Show success and redirect to login
      setTimeout(() => {
        navigate("/auth/login");
      }, 2000);
    } catch (error: any) {
      // Error is handled by the API toast
      console.error("Setup email error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate("/auth/login");
  };

  if (!state?.username) {
    return null;
  }

  return (
    <Box
      sx={{
        minHeight: "100vh",
        width: "100vw",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        bgcolor: "background.default",
        py: 4,
      }}
    >
      <Container maxWidth="sm">
        <Paper
          elevation={4}
          sx={{
            borderRadius: 3,
            overflow: "hidden",
          }}
        >
          {/* Header */}
          <Box
            sx={{
              textAlign: "center",
              p: 4,
              background: (theme) =>
                theme.palette.mode === "dark"
                  ? theme.palette.background.paper
                  : `linear-gradient(135deg,
              ${theme.palette.primary.main} 0%,
              ${theme.palette.primary.dark} 100%)`,
            }}
          >
            <MenuBookIcon
              sx={{ fontSize: 48, color: "primary.contrastText", mb: 1 }}
            />
            <Typography
              variant="h4"
              fontWeight="bold"
              sx={{ color: "primary.contrastText" }}
            >
              Email Setup Required
            </Typography>
            <Typography variant="subtitle1" color="white" sx={{ mt: 1 }}>
              Please provide your email to continue
            </Typography>
          </Box>

          {/* Form */}
          <Box sx={{ p: 4 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Your account requires email verification. Please enter your email
              address and password to receive a verification link.
            </Typography>

            <form onSubmit={handleSubmit(onSubmit)}>
              <TextField
                fullWidth
                label="Email Address"
                type="email"
                sx={{ mb: 3 }}
                {...register("email", {
                  required: "Email is required",
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: "Invalid email address",
                  },
                })}
                error={!!errors.email}
                helperText={errors.email?.message}
                InputProps={{
                  startAdornment: (
                    <EmailIcon sx={{ mr: 1, color: "action.active" }} />
                  ),
                }}
              />
              <TextField
                fullWidth
                label="Current Password"
                type="password"
                sx={{ mb: 2 }}
                {...register("password", {
                  required: "Password is required",
                  minLength: {
                    value: 6,
                    message: "Password must be at least 6 characters",
                  },
                })}
                error={!!errors.password}
                helperText={errors.password?.message}
                InputProps={{
                  startAdornment: (
                    <LockIcon sx={{ mr: 1, color: "action.active" }} />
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
                {loading ? "Setting up..." : "Setup Email"}
              </Button>

              <Button
                variant="text"
                color="inherit"
                fullWidth
                onClick={handleCancel}
                disabled={loading}
                sx={{
                  textTransform: "none",
                }}
              >
                Cancel
              </Button>
            </form>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
};
