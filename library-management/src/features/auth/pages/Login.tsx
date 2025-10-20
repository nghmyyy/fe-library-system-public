import { Box, TextField, Typography, Button, Divider } from "@mui/material";
import { useAppDispatch, useAppSelector } from "../../../store/hooks";
import { useForm } from "react-hook-form";
import { login } from "../slice/authSlice";
import type { LoginRequest } from "../types/auth.type";
import { useNavigate } from "react-router-dom";
import EmailIcon from "@mui/icons-material/Email";
import LockIcon from "@mui/icons-material/Lock";
import LoginIcon from "@mui/icons-material/Login";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import MenuBookIcon from "@mui/icons-material/MenuBook";

const Login = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginRequest>();
  const { loading, isAuthenticated, user } = useAppSelector(
    (state) => state.auth
  );

  const onSubmit = async (data: LoginRequest) => {
    try {
      await dispatch(login(data));
      navigate("/app");
    } catch (error) {
      console.log(error);
    }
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
        background: "var(--bg-secondary)",
      }}
    >
      <Box
        sx={{
          boxShadow: "var(--shadow-xl)",
          maxWidth: "450px",
          width: "100%",
          backdropFilter: "blur(10px)",
          background: "rgba(255, 255, 255, 0.95)",
          borderRadius: "1.5rem",
          mt: 2,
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
            Library
          </Typography>
          <Typography variant="subtitle1" color="white">
            Your digital library – Unlocking knowledge, empowering minds
          </Typography>
        </Box>

        {/* Form */}
        <Box sx={{ p: 4 }}>
          {isAuthenticated && (
            <Typography
              sx={{
                mb: 2,
                p: 2,
                bgcolor: "success.light",
                color: "success.dark",
                borderRadius: 1,
                textAlign: "center",
              }}
            >
              Xin chào, {user?.username}!
            </Typography>
          )}

          <form onSubmit={handleSubmit(onSubmit)}>
            <TextField
              fullWidth
              sx={{ mb: 2 }}
              label="Email"
              {...register("email", { required: "Email is required!" })}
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
                Do you have any account?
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
                  bgcolor: "primary.light",
                  color: "white",
                },
              }}
            >
              Register Account
            </Button>
          </form>
        </Box>
      </Box>
    </Box>
  );
};

export default Login;
