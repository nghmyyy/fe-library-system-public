import {
  Box,
  TextField,
  Typography,
  Button,
  Paper,
  Container,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  Tooltip,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import { useAppDispatch, useAppSelector } from "../../../store/hooks";
import { useForm } from "react-hook-form";
import { resetUserPassword } from "../slice/authSlice";
import type { ResetPasswordRequest } from "../types/auth.type";
import type { User } from "../../user/type/user.type";
import LockResetIcon from "@mui/icons-material/LockReset";
import EmailIcon from "@mui/icons-material/Email";
import LockIcon from "@mui/icons-material/Lock";
import PersonIcon from "@mui/icons-material/Person";
import { useState, useEffect } from "react";
import { EUserRole } from "../../../constants/enum";
import { getUser } from "../../user/slice/users.slice";
import { getRoleColor } from "../../../utils";

export const ResetPassword = () => {
  const dispatch = useAppDispatch();
  const { user, loading } = useAppSelector((state) => state.auth);
  const [resetSuccess, setResetSuccess] = useState(false);
  const systemUsers = useAppSelector((s) => s.user.systemUsers);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    dispatch(getUser());
  }, []);
  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    reset,
    setValue,
  } = useForm<ResetPasswordRequest & { confirmPassword: string }>();

  const newPassword = watch("newPassword");

  // Check if user is admin
  if (user?.role !== EUserRole.ADMIN) {
    return (
      <Container maxWidth="sm" sx={{ mt: 8 }}>
        <Alert severity="error">
          You don't have permission to access this page. Only admins can reset
          user passwords.
        </Alert>
      </Container>
    );
  }

  // Hàm chọn user từ danh sách
  const handleSelectUser = (selectedUser: User) => {
    setSelectedUser(selectedUser);
    setValue("email", selectedUser.email ?? "");
  };

  // Filter users based on search query
  const filteredUsers = systemUsers?.filter((u) => {
    const query = searchQuery.toLowerCase();
    return (
      u.username.toLowerCase().includes(query) ||
      u.email?.toLowerCase().includes(query) ||
      u.role.toLowerCase().includes(query)
    );
  });

  const onSubmit = async (data: ResetPasswordRequest) => {
    try {
      await dispatch(resetUserPassword(data)).unwrap();
      setResetSuccess(true);
      reset();
      setSelectedUser(null);

      setTimeout(() => setResetSuccess(false), 3000);
    } catch (error) {
      console.error("Reset password error:", error);
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box
        sx={{
          display: "flex",
          gap: 3,
          flexDirection: { xs: "column", md: "row" },
        }}
      >
        {/* User List Section */}
        <Box sx={{ flex: 1 }}>
          <Paper elevation={3} sx={{ p: 3, borderRadius: 2 }}>
            <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
              <PersonIcon sx={{ fontSize: 32, color: "primary.main", mr: 1 }} />
              <Typography variant="h5" fontWeight="bold">
                User List
              </Typography>
            </Box>

            {/* Search Filter */}
            <TextField
              fullWidth
              size="small"
              placeholder="Search by username, email or role..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              sx={{ mb: 3 }}
              InputProps={{
                startAdornment: (
                  <SearchIcon sx={{ mr: 1, color: "action.active" }} />
                ),
              }}
            />

            <TableContainer sx={{ maxHeight: 600 }}>
              <Table stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell
                      sx={(theme) => ({
                        fontWeight: "bold",
                        bgcolor:
                          theme.palette.mode === "light"
                            ? theme.palette.grey[100]
                            : theme.palette.background.paper,
                        color: theme.palette.text.primary,
                        borderBottom: `1px solid ${theme.palette.divider}`,
                      })}
                    >
                      Username
                    </TableCell>

                    <TableCell
                      sx={(theme) => ({
                        fontWeight: "bold",
                        bgcolor:
                          theme.palette.mode === "light"
                            ? theme.palette.grey[100]
                            : theme.palette.background.paper,
                        color: theme.palette.text.primary,
                        borderBottom: `1px solid ${theme.palette.divider}`,
                      })}
                    >
                      Email
                    </TableCell>

                    <TableCell
                      sx={(theme) => ({
                        fontWeight: "bold",
                        bgcolor:
                          theme.palette.mode === "light"
                            ? theme.palette.grey[100]
                            : theme.palette.background.paper,
                        color: theme.palette.text.primary,
                        borderBottom: `1px solid ${theme.palette.divider}`,
                      })}
                    >
                      Role
                    </TableCell>

                    <TableCell
                      sx={(theme) => ({
                        fontWeight: "bold",
                        bgcolor:
                          theme.palette.mode === "light"
                            ? theme.palette.grey[100]
                            : theme.palette.background.paper,
                        color: theme.palette.text.primary,
                        borderBottom: `1px solid ${theme.palette.divider}`,
                      })}
                    >
                      Action
                    </TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {filteredUsers && filteredUsers.length > 0 ? (
                    filteredUsers.map((u) => (
                      <TableRow
                        key={u.id}
                        hover
                        selected={selectedUser?.id === u.id}
                        sx={{
                          cursor: "pointer",
                          bgcolor:
                            selectedUser?.id === u.id
                              ? "action.selected"
                              : "inherit",
                        }}
                      >
                        <TableCell>{u.username}</TableCell>
                        <TableCell>{u.email}</TableCell>
                        <TableCell>
                          <Chip
                            label={u.role}
                            size="small"
                            color={getRoleColor(u.role)}
                          />
                        </TableCell>
                        <TableCell>
                          <Tooltip title="Select user to reset password">
                            <IconButton
                              color="primary"
                              size="small"
                              onClick={() => handleSelectUser(u)}
                            >
                              <LockResetIcon />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={4} align="center">
                        <Typography color="text.secondary">
                          {searchQuery
                            ? "No users match your search"
                            : "No users found"}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Box>

        {/* Reset Password Form Section */}
        <Box sx={{ flex: 1 }}>
          <Paper
            elevation={3}
            sx={{
              p: 4,
              borderRadius: 2,
              background:
                "linear-gradient(to bottom, var(--bg-primary), var(--bg-secondary))",
            }}
          >
            {/* Header */}
            <Box sx={{ textAlign: "center", mb: 4 }}>
              <LockResetIcon
                sx={{ fontSize: 64, color: "primary.main", mb: 2 }}
              />
              <Typography variant="h4" fontWeight="bold" gutterBottom>
                Reset User Password
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Select a user from the list or enter email manually
              </Typography>
            </Box>

            {/* Selected User Info */}
            {selectedUser && (
              <Alert
                severity="info"
                sx={(theme) => ({
                  mb: 3,
                  textAlign: "left",
                  color:
                    theme.palette.mode === "light"
                      ? theme.palette.primary.main
                      : theme.palette.common.white,
                })}
              >
                Selected user: <strong>{selectedUser.username}</strong> (
                {selectedUser.email})
              </Alert>
            )}

            {/* Success Message */}
            {resetSuccess && (
              <Alert severity="success" sx={{ mb: 3 }}>
                Password has been reset successfully! User can now login with
                the new password.
              </Alert>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit(onSubmit)}>
              <TextField
                fullWidth
                sx={{ mb: 3 }}
                label="User Email"
                type="email"
                placeholder="Enter user's email address"
                {...register("email", {
                  required: "Email is required!",
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: "Invalid email format!",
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
                sx={{ mb: 3 }}
                label="New Password"
                type="password"
                placeholder="Enter new password for user"
                {...register("newPassword", {
                  required: "New password is required!",
                  minLength: {
                    value: 6,
                    message: "Password must be at least 6 characters",
                  },
                })}
                error={!!errors.newPassword}
                helperText={errors.newPassword?.message}
                InputProps={{
                  startAdornment: (
                    <LockIcon sx={{ mr: 1, color: "action.active" }} />
                  ),
                }}
              />

              <TextField
                fullWidth
                sx={{ mb: 4 }}
                label="Confirm New Password"
                type="password"
                placeholder="Re-enter new password"
                {...register("confirmPassword", {
                  required: "Please confirm the password!",
                  validate: (value) =>
                    value === newPassword || "Passwords do not match!",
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
                startIcon={<LockResetIcon />}
                sx={{
                  py: 1.5,
                  mb: 2,
                  textTransform: "none",
                  fontSize: "1rem",
                  fontWeight: 600,
                }}
              >
                {loading ? "Resetting Password..." : "Reset Password"}
              </Button>
            </form>

            {/* Info Box */}
            <Box
              sx={{
                mt: 4,
                p: 2,
                bgcolor: "info.light",
                borderRadius: 1,
                borderLeft: "4px solid",
                borderColor: "info.main",
              }}
            >
              <Typography variant="body2" color="info.dark" fontWeight="medium">
                ⚠️ Important Notes:
              </Typography>
              <Typography variant="body2" color="info.dark" sx={{ mt: 1 }}>
                • Only admins can reset user passwords
                <br />
                • User will need to use the new password to login
                <br />
                • Make sure to inform the user about their new password securely
                <br />• Passwords must be at least 6 characters long
              </Typography>
            </Box>
          </Paper>
        </Box>
      </Box>
    </Container>
  );
};
