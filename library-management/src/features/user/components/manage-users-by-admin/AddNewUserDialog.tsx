import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  MenuItem,
  Box,
  CircularProgress,
  Alert,
} from "@mui/material";
import { useForm, Controller } from "react-hook-form";
import { useAppDispatch, useAppSelector } from "../../../../store/hooks";
import { createSystemUser } from "../../slice/users.slice";
import { EUserRole } from "../../../../constants/enum";
import { useState } from "react";

type AddNewUserDialogProps = {
  open: boolean;
  onClose: () => void;
};

type FormData = {
  username: string;
  password: string;
  confirmPassword: string;
  role: EUserRole;
};

const roleOptions = [
  { value: EUserRole.MEMBER, label: "Member" },
  { value: EUserRole.LIBRARIAN, label: "Librarian" },
  { value: EUserRole.ADMIN, label: "Admin" },
];

export const AddNewUserDialog = ({ open, onClose }: AddNewUserDialogProps) => {
  const dispatch = useAppDispatch();
  const loading = useAppSelector((state) => state.user.loading);

  const [apiError, setApiError] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    defaultValues: {
      username: "",
      password: "",
      confirmPassword: "",
      role: EUserRole.MEMBER,
    },
  });

  const password = watch("password");

  const onSubmit = async (data: FormData) => {
    setApiError("");
    setSuccessMessage("");

    try {
      const result = await dispatch(
        createSystemUser({
          username: data.username.trim(),
          password: data.password,
          role: data.role,
        })
      ).unwrap();

      setSuccessMessage(result.message || "User created successfully!");

      setTimeout(() => {
        handleClose();
      }, 1500);
    } catch (error: any) {
      setApiError(error?.message || "Failed to create user. Please try again.");
    }
  };

  const handleClose = () => {
    reset();
    setApiError("");
    setSuccessMessage("");
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>Add New User</DialogTitle>
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 2 }}>
            {apiError && (
              <Alert severity="error" onClose={() => setApiError("")}>
                {apiError}
              </Alert>
            )}

            {successMessage && (
              <Alert severity="success">{successMessage}</Alert>
            )}

            <Controller
              name="username"
              control={control}
              rules={{
                required: "Username is required",
                minLength: {
                  value: 3,
                  message: "Username must be at least 3 characters",
                },
                pattern: {
                  value: /^[a-zA-Z0-9_]+$/,
                  message:
                    "Username can only contain letters, numbers, and underscores",
                },
              }}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Username"
                  error={!!errors.username}
                  helperText={errors.username?.message}
                  fullWidth
                  required
                  disabled={loading}
                  autoFocus
                />
              )}
            />

            <Controller
              name="password"
              control={control}
              rules={{
                required: "Password is required",
                minLength: {
                  value: 6,
                  message: "Password must be at least 6 characters",
                },
              }}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Password"
                  type="password"
                  error={!!errors.password}
                  helperText={errors.password?.message}
                  fullWidth
                  required
                  disabled={loading}
                />
              )}
            />

            <Controller
              name="confirmPassword"
              control={control}
              rules={{
                required: "Please confirm password",
                validate: (value) =>
                  value === password || "Passwords do not match",
              }}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Confirm Password"
                  type="password"
                  error={!!errors.confirmPassword}
                  helperText={errors.confirmPassword?.message}
                  fullWidth
                  required
                  disabled={loading}
                />
              )}
            />

            <Controller
              name="role"
              control={control}
              rules={{
                required: "Role is required",
              }}
              render={({ field }) => (
                <TextField
                  {...field}
                  select
                  label="Role"
                  error={!!errors.role}
                  helperText={errors.role?.message}
                  fullWidth
                  required
                  disabled={loading}
                >
                  {roleOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={handleClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={loading}
            startIcon={loading && <CircularProgress size={20} />}
          >
            {loading ? "Creating..." : "Create User"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};
