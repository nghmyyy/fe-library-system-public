import { Box, TextField, Typography, Button } from "@mui/material";
import { useAppDispatch, useAppSelector } from "../../../store/hooks";
import { useForm } from "react-hook-form";
import { registerUser } from "../slice/authSlice";
import type { RegisterRequest } from "../types/auth.type";
import { useNavigate } from "react-router-dom";
import EmailIcon from "@mui/icons-material/Email";
import LockIcon from "@mui/icons-material/Lock";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import PersonIcon from "@mui/icons-material/Person";
import LoginIcon from "@mui/icons-material/Login";
import { EUserRole } from "../../../constants/enum";

const Register = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<RegisterRequest & { confirmPassword: string }>();

  const { loading } = useAppSelector((state) => state.auth);

  const password = watch("password");

  const onSubmit = async (data: RegisterRequest) => {
    const finalData = { ...data, role: EUserRole.MEMBER };
    try {
      await dispatch(registerUser(finalData)).unwrap();
      navigate("/auth/login");
    } catch {
      console.log(errors);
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
        bgcolor: "background.default",
        py: 4,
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
          my: 2,
        }}
      >
        {/* Header */}
        <Box
          sx={{
            textAlign: "center",
            p: 4,
            background: (theme) =>
              `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
          }}
        >
          <Typography variant="h4" fontWeight="bold" sx={{ color: "white" }}>
            Register new Account
          </Typography>
        </Box>

        {/* Form */}
        <Box sx={{ p: 4 }}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <TextField
              fullWidth
              sx={{ mb: 2 }}
              label="Username"
              {...register("username", {
                required: "Username is required!",
                minLength: {
                  value: 5,
                  message: "Username is at least 5 characters",
                },
              })}
              error={!!errors.username}
              helperText={errors.username?.message}
              InputProps={{
                startAdornment: (
                  <PersonIcon sx={{ mr: 1, color: "action.active" }} />
                ),
              }}
            />

            <TextField
              fullWidth
              sx={{ mb: 2 }}
              label="Email"
              type="email"
              {...register("email", {
                required: "Email is required!",
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: "Email is invalid!",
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
              sx={{ mb: 2 }}
              label="Password"
              type="password"
              {...register("password", {
                required: "Password is required!",
                minLength: {
                  value: 6,
                  message: "Password is at least 6 characters",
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

            <TextField
              fullWidth
              sx={{ mb: 3 }}
              label="Confirmed password"
              type="password"
              {...register("confirmPassword", {
                required: "Please check your password!",
                validate: (value) =>
                  value === password || "Passwords do not match!",
              })}
              error={!!errors.confirmPassword}
              helperText={errors.confirmPassword?.message}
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
              startIcon={<PersonAddIcon />}
              sx={{
                py: 1.5,
                mb: 2,
                textTransform: "none",
                fontSize: "1rem",
                fontWeight: 600,
              }}
            >
              {loading ? "Registering..." : "Register account"}
            </Button>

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
                Have your own account?
              </Typography>
            </Box>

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
                },
              }}
            >
              Log in
            </Button>
          </form>
        </Box>
      </Box>
    </Box>
  );
};

export default Register;
