import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  Box,
  IconButton,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import { useForm } from "react-hook-form";
import { useAppDispatch, useAppSelector } from "../../../store/hooks";
import type { CreateMemberRequest, Member } from "../type/user.type";
import { createUser, updateUser, getAllUsers } from "../slice/users.slice";
import { EUserStatus, EDialogMode } from "../../../constants/enum";
import { useEffect } from "react";
import { toast } from "react-toastify";

type CreateUserDialogProps = {
  open: boolean;
  onClose: () => void;
  mode: EDialogMode;
  userData?: Member;
};

export const AddUserDialog = ({
  open,
  onClose,
  mode,
  userData,
}: CreateUserDialogProps) => {
  const dispatch = useAppDispatch();
  const users = useAppSelector((state) => state.user.users);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<CreateMemberRequest>({
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      address: "",
      status: EUserStatus.ACTIVE,
    },
  });

  useEffect(() => {
    console.log("🔄 Dialog useEffect triggered");
    console.log("📦 Mode:", mode);
    console.log("👤 UserData:", userData);

    if (userData && mode === EDialogMode.VIEW) {
      const formData = {
        name: userData.name || "",
        email: userData.email || "",
        phone: userData.phone || "",
        address: userData.address || "",
        status: userData.status || EUserStatus.ACTIVE,
      };
      console.log("✅ Resetting form with:", formData);
      reset(formData);
    } else {
      console.log("➕ Resetting form to empty (ADD mode)");
      reset({
        name: "",
        email: "",
        phone: "",
        address: "",
        status: EUserStatus.ACTIVE,
      });
    }
  }, [userData, mode, reset, open]);

  const onSubmit = async (data: CreateMemberRequest) => {
    // Validation for ADD mode only
    if (mode === EDialogMode.ADD) {
      const nameExists = users.some(
        (u) => u.name.trim().toLowerCase() === data.name.trim().toLowerCase()
      );
      const emailExists = users.some(
        (u) => u.email.trim().toLowerCase() === data.email.trim().toLowerCase()
      );

      if (nameExists) {
        setError("name", {
          type: "manual",
          message: "This name already exists",
        });
        return;
      }
      if (emailExists) {
        setError("email", {
          type: "manual",
          message: "This email already exists",
        });
        return;
      }
    }

    try {
      if (mode === EDialogMode.ADD) {
        await dispatch(createUser(data)).unwrap();
        await dispatch(getAllUsers());
        toast.success("User created successfully!");
      } else if (mode === EDialogMode.VIEW && userData?.id) {
        // Only update phone, address, status
        await dispatch(
          updateUser({
            memberId: userData.id,
            data: {
              phone: data.phone,
              address: data.address,
              status: data.status,
            },
          })
        ).unwrap();
        await dispatch(getAllUsers());
        toast.success("User updated successfully!");
      }
      onClose();
      reset();
    } catch (error) {
      console.error("Operation failed:", error);
      toast.error(
        mode === EDialogMode.ADD
          ? "Failed to create user"
          : "Failed to update user"
      );
    }
  };

  const isViewMode = mode === EDialogMode.VIEW;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: "16px",
          boxShadow: "var(--shadow-xl)",
        },
      }}
    >
      <DialogTitle
        sx={{
          p: 3,
          pb: 2,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          {isViewMode ? (
            <InfoOutlinedIcon sx={{ color: "var(--primary)", fontSize: 28 }} />
          ) : (
            <PersonAddIcon sx={{ color: "var(--primary)", fontSize: 28 }} />
          )}
          <Typography
            variant="h5"
            sx={{ fontWeight: 600, color: "var(--text-primary)" }}
          >
            {isViewMode ? "User Information" : "Add New User"}
          </Typography>
        </Box>
        <IconButton
          onClick={onClose}
          sx={{
            color: "var(--text-muted)",
            "&:hover": { backgroundColor: "var(--surface-hover)" },
          }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 3, pt: 2 }}>
        <Box
          component="form"
          onSubmit={handleSubmit(onSubmit)}
          sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}
        >
          <TextField
            label="Full Name"
            {...register("name", {
              required: "Name is required",
              minLength: {
                value: 3,
                message: "Name must be at least 3 characters",
              },
            })}
            fullWidth
            disabled={isViewMode}
            error={!!errors.name}
            helperText={errors.name?.message}
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: "10px",
                backgroundColor: isViewMode
                  ? "var(--bg-secondary)"
                  : "var(--surface)",
                "& fieldset": {
                  borderColor: "var(--border-light)",
                },
                "&:hover fieldset": {
                  borderColor: isViewMode
                    ? "var(--border-light)"
                    : "var(--primary)",
                },
                "&.Mui-focused fieldset": {
                  borderColor: "var(--primary)",
                },
              },
            }}
          />

          <TextField
            label="Email Address"
            type="email"
            {...register("email", {
              required: "Email is required",
              pattern: {
                value: /^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/,
                message: "Invalid email format",
              },
            })}
            fullWidth
            disabled={isViewMode}
            error={!!errors.email}
            helperText={errors.email?.message}
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: "10px",
                backgroundColor: isViewMode
                  ? "var(--bg-secondary)"
                  : "var(--surface)",
                "& fieldset": {
                  borderColor: "var(--border-light)",
                },
                "&:hover fieldset": {
                  borderColor: isViewMode
                    ? "var(--border-light)"
                    : "var(--primary)",
                },
                "&.Mui-focused fieldset": {
                  borderColor: "var(--primary)",
                },
              },
            }}
          />

          <TextField
            label="Phone Number"
            {...register("phone")}
            fullWidth
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: "10px",
                "& fieldset": {
                  borderColor: "var(--border-light)",
                },
                "&:hover fieldset": {
                  borderColor: "var(--primary)",
                },
                "&.Mui-focused fieldset": {
                  borderColor: "var(--primary)",
                },
              },
            }}
          />

          <TextField
            label="Address"
            {...register("address")}
            fullWidth
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: "10px",
                "& fieldset": {
                  borderColor: "var(--border-light)",
                },
                "&:hover fieldset": {
                  borderColor: "var(--primary)",
                },
                "&.Mui-focused fieldset": {
                  borderColor: "var(--primary)",
                },
              },
            }}
          />

          <TextField
            select
            label="Status"
            {...register("status", { required: true })}
            fullWidth
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: "10px",
                "& fieldset": {
                  borderColor: "var(--border-light)",
                },
                "&:hover fieldset": {
                  borderColor: "var(--primary)",
                },
                "&.Mui-focused fieldset": {
                  borderColor: "var(--primary)",
                },
              },
            }}
          >
            <MenuItem value={EUserStatus.ACTIVE}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Box
                  sx={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    backgroundColor: "var(--success)",
                  }}
                />
                Active
              </Box>
            </MenuItem>
            <MenuItem value={EUserStatus.INACTIVE}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Box
                  sx={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    backgroundColor: "var(--error)",
                  }}
                />
                Inactive
              </Box>
            </MenuItem>
          </TextField>
        </Box>
      </DialogContent>

      <DialogActions sx={{ p: 3, pt: 2, gap: 1 }}>
        <Button
          onClick={onClose}
          sx={{
            textTransform: "none",
            borderRadius: "8px",
            px: 3,
            py: 1,
            color: "var(--text-secondary)",
            "&:hover": {
              backgroundColor: "var(--surface-hover)",
            },
          }}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="contained"
          onClick={handleSubmit(onSubmit)}
          sx={{
            textTransform: "none",
            borderRadius: "8px",
            px: 3,
            py: 1,
            backgroundColor: "var(--primary)",
            boxShadow: "var(--shadow-md)",
            "&:hover": {
              backgroundColor: "var(--primary-hover)",
              boxShadow: "var(--shadow-lg)",
            },
          }}
        >
          {isViewMode ? "Save Changes" : "Create User"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
