import { Box, TextField, Typography, Button, Divider } from "@mui/material";
import { useAppDispatch, useAppSelector } from "../../../store/hooks";
import { useForm } from "react-hook-form";
import { login } from "../slice/authSlice";
import type { LoginRequest, Verify2FARequest } from "../types/auth.type";
import { useNavigate } from "react-router-dom";
import PersonIcon from "@mui/icons-material/Person";
import LockIcon from "@mui/icons-material/Lock";
import LoginIcon from "@mui/icons-material/Login";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import { useEffect, useState } from "react";
import TwoFactorVerificationDialog from "../components/TwoFactorVerificationDialog";
import { verify2FACode } from "../api/auth.api";

const Login = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginRequest>();
  const { loading, isAuthenticated } = useAppSelector((state) => state.auth);

  // 2FA state
  const [show2FADialog, setShow2FADialog] = useState(false);
  const [twoFactorMethod, setTwoFactorMethod] = useState<"email" | "totp">(
    "email"
  );
  const [tempToken, setTempToken] = useState("");
  const [verifying2FA, setVerifying2FA] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/app");
    }
  }, [isAuthenticated, navigate]);

  const onSubmit = async (data: LoginRequest) => {
    try {
      const response = await dispatch(login(data)).unwrap();

      // Check if 2FA is required
      if (response.requires_2fa && response.temp_token && response.method) {
        setShow2FADialog(true);
        setTwoFactorMethod(response.method);
        setTempToken(response.temp_token);
      }
    } catch (error: any) {
      console.log("Login error:", error);
      // Handle deactivated account
      if (error?.deactivated_by === "user" && error?.can_reactivate) {
        // Navigate to reactivation request page with username pre-filled
        navigate("/auth/request-reactivation", {
          state: { identifier: error.username }
        });
      }
      // Admin-deactivated users will see the error toast from API
    }
  };

  const handle2FAVerify = async (verifyData: Verify2FARequest) => {
    try {
      setVerifying2FA(true);
      const response = await verify2FACode(verifyData);

      // If verification successful, update auth state
      if (response.token && response.user) {
        // Store tokens and user with correct keys
        localStorage.setItem("accessToken", response.token);
        if (response.refreshToken) {
          localStorage.setItem("refreshToken", response.refreshToken);
        }
        localStorage.setItem("user", JSON.stringify(response.user));

        // Close dialog
        setShow2FADialog(false);

        // Reload page to let the app restore auth state from localStorage
        window.location.href = "/app";
      }
    } catch (error: any) {
      throw error; // Let dialog handle the error
    } finally {
      setVerifying2FA(false);
    }
  };

  const handle2FACancel = () => {
    setShow2FADialog(false);
    setTempToken("");
  };

  const handleNavigateToRegister = () => {
    navigate("/auth/register");
  };

  return (
    <Box
      sx={{
        height: "100vh",
        width: "100vw",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        bgcolor: "background.default",
      }}
    >
      <Box
        sx={{
          boxShadow: 4,
          maxWidth: "450px",
          width: "100%",
          bgcolor: "background.paper",
          borderRadius: 3,
          overflow: "hidden",
          mt: 2,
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
            Library
          </Typography>
          <Typography variant="subtitle1" color="white">
            Your digital library – Unlocking knowledge, empowering minds
          </Typography>
        </Box>

        {/* Form */}
        <Box sx={{ p: 4 }}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <TextField
              fullWidth
              sx={{ mb: 2 }}
              label="Email or Username"
              {...register("identifier", {
                required: "Email or Username is required!",
              })}
              error={!!errors.identifier}
              helperText={errors.identifier?.message}
              InputProps={{
                startAdornment: (
                  <PersonIcon sx={{ mr: 1, color: "action.active" }} />
                ),
              }}
            />
            <TextField
              fullWidth
              sx={{ mb: 3 }}
              label="Password"
              type="password"
              {...register("password", { required: "Password is required!" })}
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
              startIcon={<LoginIcon />}
              sx={{
                py: 1.5,
                mb: 2,
                textTransform: "none",
                fontSize: "1rem",
                fontWeight: 600,
              }}
            >
              {loading ? "Logging in..." : "Log in"}
            </Button>

            <Divider sx={{ mb: 2 }}>or</Divider>

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 1,
                mb: 2,
              }}
            >
              <Typography variant="body2" color="text.secondary">
                Don't have an account?
              </Typography>
            </Box>

            <Button
              variant="outlined"
              color="primary"
              fullWidth
              onClick={handleNavigateToRegister}
              startIcon={<PersonAddIcon />}
              sx={{
                py: 1.5,
                textTransform: "none",
                fontSize: "1rem",
                fontWeight: 600,
                borderWidth: 2,
                "&:hover": {
                  borderWidth: 2,
                  bgcolor: (theme) =>
                    theme.palette.mode === "dark"
                      ? "rgba(144, 202, 249, 0.12)"
                      : theme.palette.action.hover,
                },
              }}
            >
              Register Account
            </Button>
          </form>
        </Box>
      </Box>

      {/* 2FA Verification Dialog */}
      <TwoFactorVerificationDialog
        open={show2FADialog}
        method={twoFactorMethod}
        tempToken={tempToken}
        onVerify={handle2FAVerify}
        onCancel={handle2FACancel}
        loading={verifying2FA}
      />
    </Box>
  );
};

export default Login;
