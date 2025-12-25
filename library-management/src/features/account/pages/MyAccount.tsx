import { useForm } from "react-hook-form";
import {
  useRef,
  useState,
  useEffect as useEffectReact,
  useCallback,
} from "react";
import {
  Box,
  Button,
  MenuItem,
  TextField,
  Typography,
  CircularProgress,
  Paper,
  Chip,
  Divider,
  Stack,
  Avatar,
  Alert,
  IconButton,
  Tooltip,
} from "@mui/material";
import {
  Save as SaveIcon,
  Person as PersonIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Home as HomeIcon,
  Badge as BadgeIcon,
  PhotoCamera as PhotoCameraIcon,
  AccountBalanceWallet as WalletIcon,
  Add as AddIcon,
  Security as SecurityIcon,
  LockReset as LockResetIcon,
} from "@mui/icons-material";
import type { AccountUpdateRequest } from "../types/account.type";
import { useAppDispatch, useAppSelector } from "../../../store/hooks";
import { useEffect } from "react";
import { getAccountById } from "../slice/accountSlice";
import { updateAccountById } from "../api/account.api";
import { uploadUserAvatar } from "../../auth/slice/authSlice";
import { toast } from "react-toastify";
import { EUserRole, EUserStatus } from "../../../constants/enum";
import { getRoleColor } from "../../../utils";
import { shallowEqual } from "react-redux";
import { getMemberBalance } from "../../balance/api/balance.api";
import { TopUpDialog } from "../../balance/components/TopUpDialog";
import { PaymentDialog } from "../../payments/components/PaymentDialog";
import type { MemberBalance } from "../../balance/type/balance.type";
import ChangePasswordDialog from "../components/ChangePasswordDialog";
import { useNavigate } from "react-router-dom";

const statusOptions = [
  { value: "ACTIVE", label: EUserStatus.ACTIVE, color: "var(--success)" },
  { value: "INACTIVE", label: EUserStatus.INACTIVE, color: "var(--gray-500)" },
];

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

const MyAccount = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const currentAccount = useAppSelector(
    (state) => state.account.account,
    shallowEqual
  );
  const currentUser = useAppSelector((state) => state.auth.user);
  const loading = useAppSelector((state) => state.account.loading);
  const avatarUploading = useAppSelector((state) => state.auth.avatarUploading);

  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [balance, setBalance] = useState<MemberBalance | null>(null);
  const [loadingBalance, setLoadingBalance] = useState(false);
  const [showTopUp, setShowTopUp] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [selectedFineId, setSelectedFineId] = useState<string>("");
  const [fines, setFines] = useState<any[]>([]);
  const [showChangePassword, setShowChangePassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty, isSubmitting },
    reset,
  } = useForm<AccountUpdateRequest>();

  useEffect(() => {
    if (currentAccount) {
      reset({
        status: currentAccount.status || "ACTIVE",
        phone: currentAccount.phone || "",
        address: currentAccount.address || "",
      });
    }
  }, [currentAccount, reset]);

  const onSubmit = async (data: AccountUpdateRequest) => {
    try {
      if (!currentAccount?.id) return;
      const updated = await updateAccountById(currentAccount.id, data);
      toast.success(updated.message);
      dispatch(getAccountById(currentAccount.id));
    } catch (error) {
      console.error("Update failed:", error);
    }
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelect = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.error("Please select a valid image file (JPEG, PNG, or WebP)");
      return;
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      toast.error("File size must be less than 5MB");
      return;
    }

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setAvatarPreview(reader.result as string);
    };
    reader.readAsDataURL(file);

    // Upload immediately
    try {
      await dispatch(uploadUserAvatar(file)).unwrap();
      setAvatarPreview(null);
      // Avatar is updated in auth state automatically, no need to refresh account
    } catch (error) {
      console.error("Upload failed:", error);
      setAvatarPreview(null);
      toast.error("Failed to upload avatar");
    }

    // Clear input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const loadBalance = useCallback(async () => {
    if (!currentAccount?.member_id) {
      console.log("No member_id available for this account");
      return;
    }
    setLoadingBalance(true);
    try {
      const response = await getMemberBalance(currentAccount.member_id);
      if (response.balance) {
        setBalance(response.balance);
      }
      // Load fines
      const finesResponse = await fetch(
        `${import.meta.env.VITE_API_URL}/fines?member_id=${
          currentAccount.member_id
        }`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      if (finesResponse.ok) {
        const finesData = await finesResponse.json();
        setFines(finesData.fines?.filter((f: any) => !f.is_paid) || []);
      }
    } catch (error) {
      console.error("Failed to load balance:", error);
    } finally {
      setLoadingBalance(false);
    }
  }, [currentAccount?.member_id]);

  useEffectReact(() => {
    loadBalance();
  }, [loadBalance]);

  const handlePayFine = (fineId: string) => {
    setSelectedFineId(fineId);
    setShowPayment(true);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "60vh",
        }}
      >
        <CircularProgress size={60} sx={{ color: "primary" }} />
      </Box>
    );
  }

  if (!currentAccount) {
    return (
      <Box sx={{ p: 4, maxWidth: 900, mx: "auto" }}>
        <Alert severity="warning">No data</Alert>
      </Box>
    );
  }

  // Avatar chỉ có trong auth.user (current logged-in user)
  // Account không có avatar_url field
  const isCurrentUser = currentUser?.id === currentAccount.id;

  // Chỉ hiển thị avatar nếu đây là account của current user
  const displayAvatar = isCurrentUser
    ? avatarPreview || currentUser?.avatar_url
    : null;

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: (theme) => theme.palette.background.paper,
        border: (theme) => `1px solid ${theme.palette.divider}`,
        py: 4,
        px: 2,
      }}
    >
      <Box sx={{ maxWidth: 700, mx: "auto" }}>
        <Paper
          elevation={2}
          sx={{
            mb: 3,
            overflow: "hidden",
            borderRadius: 2,
          }}
        >
          <Box
            sx={{
              background: (theme) =>
                theme.palette.mode === "dark"
                  ? theme.palette.background.paper
                  : `linear-gradient(135deg,
        ${theme.palette.primary.light} 0%,
        ${theme.palette.primary.main} 100%)`,
              color: "white",
              p: 3,
              position: "relative",
              overflow: "hidden",
              "&::before": {
                content: '""',
                position: "absolute",
                top: "-50%",
                right: "-10%",
                width: "300px",
                height: "300px",
                background:
                  "radial-gradient(circle, rgba(255, 255, 255, 0.1) 0%, transparent 70%)",
                borderRadius: "50%",
              },
            }}
          >
            <Stack
              direction="row"
              spacing={2}
              alignItems="center"
              position="relative"
              zIndex={1}
              ml={2}
            >
              <Box position="relative">
                <Avatar
                  {...(displayAvatar && { src: displayAvatar })}
                  sx={{
                    width: 80,
                    height: 80,
                    fontSize: "2rem",
                    fontWeight: 700,
                    background: displayAvatar
                      ? undefined
                      : "linear-gradient(135deg, var(--primary-light) 0%, var(--primary) 100%)",
                    border: "3px solid rgba(255, 255, 255, 0.3)",
                    boxShadow: "var(--shadow-md)",
                  }}
                >
                  {!displayAvatar &&
                    currentAccount.username?.charAt(0).toUpperCase()}
                </Avatar>

                {/* Only show camera button for current user's own account */}
                {isCurrentUser && (
                  <>
                    <Tooltip title="Change photo">
                      <IconButton
                        onClick={handleAvatarClick}
                        disabled={avatarUploading}
                        sx={{
                          position: "absolute",
                          bottom: -5,
                          right: -5,
                          bgcolor: "white",
                          color: "var(--blue-500)",
                          width: 32,
                          height: 32,
                          "&:hover": {
                            bgcolor: "var(--blue-50)",
                          },
                          boxShadow: (theme) => theme.shadows[3],
                        }}
                      >
                        {avatarUploading ? (
                          <CircularProgress size={16} />
                        ) : (
                          <PhotoCameraIcon sx={{ fontSize: 18 }} />
                        )}
                      </IconButton>
                    </Tooltip>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/jpg,image/png,image/webp"
                      onChange={handleFileSelect}
                      style={{ display: "none" }}
                    />
                  </>
                )}
              </Box>

              <Box>
                <Typography
                  variant="h5"
                  fontWeight={600}
                  gutterBottom
                  sx={{ color: "text.primary" }}
                >
                  {currentAccount.username}
                </Typography>
                <Stack
                  direction="row"
                  spacing={1}
                  alignItems="center"
                  flexWrap="wrap"
                >
                  <Chip
                    label={currentAccount.role}
                    size="small"
                    sx={{
                      bgcolor: "rgba(255, 255, 255, 0.2)",
                      color: "white",
                      fontWeight: 600,
                      backdropFilter: "blur(10px)",
                    }}
                  />
                </Stack>
              </Box>
            </Stack>
          </Box>

          <Box sx={{ p: 3 }}>
            <Box component="form" onSubmit={handleSubmit(onSubmit)}>
              <Box sx={{ mb: 4 }}>
                <Typography
                  variant="h6"
                  fontWeight={600}
                  color="text.primary"
                  sx={{
                    mb: 2,
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                  }}
                >
                  🔒 Information
                </Typography>

                <Paper
                  variant="outlined"
                  sx={{
                    p: 2.5,
                    bgcolor: (theme) => theme.palette.background.paper,
                    border: (theme) => `1px solid ${theme.palette.divider}`,
                    borderRadius: 2,
                  }}
                >
                  <Stack spacing={2.5}>
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "space-between",
                        width: "100%",
                      }}
                    >
                      <Stack direction="row" spacing={1} alignItems="center">
                        <PersonIcon
                          sx={{ fontSize: 18, color: "text.secondary" }}
                        />
                        <Typography
                          variant="caption"
                          fontWeight={600}
                          color="text.secondary"
                          textTransform="uppercase"
                          letterSpacing={0.5}
                        >
                          Username
                        </Typography>
                      </Stack>

                      <Typography
                        variant="body1"
                        fontWeight={500}
                        color="var(--text-primary)"
                      >
                        {currentAccount.username}
                      </Typography>
                    </Box>

                    <Divider />

                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "space-between",
                        width: "100%",
                      }}
                    >
                      <Stack
                        direction="row"
                        spacing={1}
                        alignItems="center"
                        mb={0.5}
                      >
                        <EmailIcon
                          sx={{ fontSize: 18, color: "text.secondary" }}
                        />
                        <Typography
                          variant="caption"
                          fontWeight={600}
                          color="text.secondary"
                          textTransform="uppercase"
                          letterSpacing={0.5}
                        >
                          Email
                        </Typography>
                      </Stack>
                      <Typography
                        variant="body1"
                        fontWeight={500}
                        color="var(--text-primary)"
                        sx={{ wordBreak: "break-word" }}
                      >
                        {currentAccount.email}
                      </Typography>
                    </Box>

                    <Divider />

                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "space-between",
                        width: "100%",
                      }}
                    >
                      <Stack
                        direction="row"
                        spacing={1}
                        alignItems="center"
                        mb={0.5}
                      >
                        <BadgeIcon
                          sx={{ fontSize: 18, color: "text.secondary" }}
                        />
                        <Typography
                          variant="caption"
                          fontWeight={600}
                          color="text.secondary"
                          textTransform="uppercase"
                          letterSpacing={0.5}
                        >
                          Role
                        </Typography>
                      </Stack>
                      <Chip
                        label={currentAccount.role}
                        color={getRoleColor(currentAccount.role)}
                        size="small"
                        sx={{ fontWeight: 600 }}
                      />
                    </Box>

                    <Divider />
                  </Stack>
                </Paper>
              </Box>

              {/* Security Settings Section - Only for current user */}
              {isCurrentUser && (
                <Box sx={{ mb: 4 }}>
                  <Typography
                    variant="h6"
                    fontWeight={600}
                    color="text.primary"
                    sx={{
                      mb: 2,
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                    }}
                  >
                    🔐 Security Settings
                  </Typography>

                  <Paper
                    variant="outlined"
                    sx={{
                      p: 2.5,
                      bgcolor: "var(--bg-soft)",
                      borderRadius: 2,
                      borderColor: "var(--border-light)",
                    }}
                  >
                    <Stack spacing={2}>
                      <Button
                        variant="outlined"
                        startIcon={<SecurityIcon />}
                        onClick={() => navigate("/app/2fa-settings")}
                        fullWidth
                        sx={{
                          justifyContent: "flex-start",
                          py: 1.5,
                          textTransform: "none",
                          borderColor: "var(--border-light)",
                          color: "var(--text-primary)",
                        }}
                      >
                        <Box sx={{ flex: 1, textAlign: "left" }}>
                          <Typography variant="subtitle2" fontWeight={600}>
                            Two-Factor Authentication
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Manage your 2FA settings and methods
                          </Typography>
                        </Box>
                      </Button>

                      <Button
                        variant="outlined"
                        startIcon={<LockResetIcon />}
                        onClick={() => setShowChangePassword(true)}
                        fullWidth
                        sx={{
                          justifyContent: "flex-start",
                          py: 1.5,
                          textTransform: "none",
                          borderColor: "var(--border-light)",
                          color: "var(--text-primary)",
                        }}
                      >
                        <Box sx={{ flex: 1, textAlign: "left" }}>
                          <Typography variant="subtitle2" fontWeight={600}>
                            Change Password
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Update your account password
                          </Typography>
                        </Box>
                      </Button>

                      <Divider sx={{ my: 1 }} />

                      <Button
                        variant="outlined"
                        color="error"
                        onClick={() => navigate("/app/deactivate-account")}
                        fullWidth
                        sx={{
                          justifyContent: "flex-start",
                          py: 1.5,
                          textTransform: "none",
                          borderColor: "error.main",
                        }}
                      >
                        <Box sx={{ flex: 1, textAlign: "left" }}>
                          <Typography
                            variant="subtitle2"
                            fontWeight={600}
                            color="error"
                          >
                            Deactivate Account
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Temporarily disable your account
                          </Typography>
                        </Box>
                      </Button>
                    </Stack>
                  </Paper>
                </Box>
              )}

              {/* Balance Section */}
              <Box sx={{ mb: 4 }}>
                <Typography
                  variant="h6"
                  fontWeight={600}
                  color="text.primary"
                  sx={{
                    mb: 2,
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                  }}
                >
                  💰 Balance & Fines
                </Typography>

                <Paper
                  variant="outlined"
                  sx={{
                    p: 2.5,
                    bgcolor: "var(--bg-soft)",
                    borderRadius: 2,
                    borderColor: "var(--border-light)",
                  }}
                >
                  {loadingBalance ? (
                    <Box
                      sx={{ display: "flex", justifyContent: "center", py: 3 }}
                    >
                      <CircularProgress size={30} />
                    </Box>
                  ) : (
                    <Stack spacing={2.5}>
                      {/* Balance Display */}
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          p: 2,
                          bgcolor:
                            balance && balance.current >= 0
                              ? "var(--success-light)"
                              : "var(--error-light)",
                          borderRadius: 2,
                        }}
                      >
                        <Stack direction="row" spacing={1} alignItems="center">
                          <WalletIcon
                            sx={{
                              color:
                                balance && balance.current >= 0
                                  ? "var(--success)"
                                  : "var(--error)",
                            }}
                          />
                          <Typography
                            variant="body2"
                            fontWeight={600}
                            color="text.secondary"
                          >
                            Current Balance
                          </Typography>
                        </Stack>
                        <Typography
                          variant="h6"
                          fontWeight={700}
                          color={
                            balance && balance.current >= 0
                              ? "var(--success)"
                              : "var(--error)"
                          }
                        >
                          {balance
                            ? formatCurrency(balance.current)
                            : "Loading..."}
                        </Typography>
                      </Box>

                      {/* Borrowing Stats */}
                      <Stack direction="row" spacing={2}>
                        <Box
                          sx={{
                            flex: 1,
                            p: 1.5,
                            bgcolor: "var(--info-light)",
                            borderRadius: 1,
                          }}
                        >
                          <Typography variant="caption" color="text.secondary">
                            Books Borrowed
                          </Typography>
                          <Typography
                            variant="h6"
                            fontWeight={600}
                            color="var(--info)"
                          >
                            {balance?.borrowed_books_count || 0}/10
                          </Typography>
                        </Box>
                        <Box
                          sx={{
                            flex: 1,
                            p: 1.5,
                            bgcolor: "var(--warning-light)",
                            borderRadius: 1,
                          }}
                        >
                          <Typography variant="caption" color="text.secondary">
                            Unpaid Fines
                          </Typography>
                          <Typography
                            variant="h6"
                            fontWeight={600}
                            color="var(--warning)"
                          >
                            {balance
                              ? formatCurrency(balance.unpaid_fines)
                              : "..."}
                          </Typography>
                        </Box>
                      </Stack>

                      <Divider />

                      {/* Top-up Button */}
                      <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={() => setShowTopUp(true)}
                        fullWidth
                        sx={{
                          bgcolor: "var(--success)",
                          "&:hover": { bgcolor: "#45a049" },
                          py: 1.2,
                          fontWeight: 600,
                        }}
                      >
                        Top Up Balance
                      </Button>

                      {/* Unpaid Fines List */}
                      {fines.length > 0 && (
                        <>
                          <Typography
                            variant="subtitle2"
                            fontWeight={600}
                            color="error"
                          >
                            Unpaid Fines ({fines.length})
                          </Typography>
                          <Stack spacing={1}>
                            {fines.map((fine: any) => (
                              <Paper
                                key={fine.id}
                                variant="outlined"
                                sx={{
                                  p: 1.5,
                                  bgcolor: "var(--blue-50)",
                                  borderColor: "var(--error-light)",
                                }}
                              >
                                <Stack
                                  direction="row"
                                  justifyContent="space-between"
                                  alignItems="center"
                                >
                                  <Box>
                                    <Typography
                                      variant="body2"
                                      fontWeight={600}
                                    >
                                      {formatCurrency(fine.amount)}
                                    </Typography>
                                    <Typography
                                      variant="caption"
                                      color="text.secondary"
                                    >
                                      {fine.reason || "Library fine"}
                                    </Typography>
                                  </Box>
                                  <Button
                                    size="small"
                                    variant="contained"
                                    color="primary"
                                    onClick={() => handlePayFine(fine.id)}
                                  >
                                    Pay Now
                                  </Button>
                                </Stack>
                              </Paper>
                            ))}
                          </Stack>
                        </>
                      )}

                      {balance && !balance.can_borrow && (
                        <Alert severity="warning">
                          {balance.current < 0
                            ? "⚠️ Negative balance. Please pay fines to borrow books."
                            : "⚠️ You've reached the 10-book limit. Return some books to borrow more."}
                        </Alert>
                      )}
                    </Stack>
                  )}
                </Paper>
              </Box>
              {currentUser?.role === EUserRole.MEMBER && (
                <Box>
                  <Typography
                    variant="h6"
                    fontWeight={600}
                    color="text.primary"
                    sx={{
                      mb: 2,
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                    }}
                  >
                    ✏️ Change Info
                  </Typography>

                  <Paper
                    variant="outlined"
                    sx={{
                      p: 2.5,
                      bgcolor: isDirty ? "action.selected" : "background.paper",
                      borderRadius: 2,
                      borderColor: isDirty ? "primary.main" : "divider",
                      borderWidth: isDirty ? 2 : 1,
                      transition: "all 0.3s ease",
                    }}
                  >
                    <Stack spacing={2.5}>
                      <TextField
                        select
                        label="Status"
                        fullWidth
                        defaultValue={currentAccount.status}
                        {...register("status", { required: "required" })}
                        error={!!errors.status}
                        helperText={errors.status?.message}
                        sx={{
                          "& .MuiOutlinedInput-root": {
                            "&.Mui-focused fieldset": {
                              borderColor: "primary.main",
                            },
                          },
                        }}
                      >
                        {statusOptions.map((option) => (
                          <MenuItem key={option.value} value={option.value}>
                            <Stack
                              direction="row"
                              alignItems="center"
                              spacing={1.2}
                            >
                              <Box
                                sx={{
                                  width: 10,
                                  height: 10,
                                  borderRadius: "50%",
                                  bgcolor: option.color,
                                }}
                              />
                              <Typography
                                variant="body2"
                                sx={{ fontWeight: 500 }}
                              >
                                {option.label}
                              </Typography>
                            </Stack>
                          </MenuItem>
                        ))}
                      </TextField>

                      <TextField
                        label="Phone number"
                        fullWidth
                        {...register("phone", {
                          required: "required",
                          pattern: {
                            value:
                              /^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,9}$/,
                            message: "Invalid",
                          },
                        })}
                        error={!!errors.phone}
                        helperText={errors.phone?.message}
                        InputProps={{
                          startAdornment: (
                            <PhoneIcon
                              sx={{
                                color: "action.active",
                                mr: 1,
                                fontSize: 20,
                              }}
                            />
                          ),
                        }}
                        sx={{
                          "& .MuiOutlinedInput-root": {
                            "&.Mui-focused fieldset": {
                              borderColor: "primary.main",
                            },
                          },
                        }}
                      />

                      <TextField
                        label="Address"
                        fullWidth
                        multiline
                        rows={3}
                        {...register("address", {
                          required: "required",
                          minLength: {
                            value: 10,
                            message: "At least 10 characters",
                          },
                        })}
                        error={!!errors.address}
                        helperText={errors.address?.message}
                        InputProps={{
                          startAdornment: (
                            <HomeIcon
                              sx={{
                                color: "action.active",
                                mr: 1,
                                fontSize: 20,
                                alignSelf: "flex-start",
                              }}
                            />
                          ),
                        }}
                        sx={{
                          "& .MuiOutlinedInput-root": {
                            "&.Mui-focused fieldset": {
                              borderColor: "primary.main",
                            },
                          },
                        }}
                      />

                      {isDirty && !isSubmitting && (
                        <Alert
                          severity="info"
                          sx={{
                            borderRadius: 1.5,
                            "& .MuiAlert-icon": {
                              color: "primary.main",
                            },
                          }}
                        >
                          You have unsaved changes. Click "Save Changes" to
                          update.
                        </Alert>
                      )}

                      <Button
                        type="submit"
                        variant="contained"
                        size="large"
                        disabled={!isDirty || isSubmitting}
                        startIcon={
                          isSubmitting ? (
                            <CircularProgress
                              size={20}
                              sx={{ color: "white" }}
                            />
                          ) : (
                            <SaveIcon />
                          )
                        }
                        sx={{
                          mt: 1,
                          py: 1.5,
                          bgcolor: "var(--blue-500)",
                          fontWeight: 600,
                          fontSize: "0.95rem",
                          textTransform: "none",
                          boxShadow: "0 2px 8px rgba(74, 111, 165, 0.3)",
                          "&:hover": {
                            bgcolor: "var(--blue-600)",
                            transform: "translateY(-1px)",
                            boxShadow: "0 4px 12px rgba(74, 111, 165, 0.4)",
                          },
                          "&:disabled": {
                            bgcolor: "var(--gray-300)",
                          },
                          transition: "all 0.2s ease",
                        }}
                      >
                        {isSubmitting ? "Saving..." : "Save Changes"}
                      </Button>
                    </Stack>
                  </Paper>
                </Box>
              )}
            </Box>
          </Box>
        </Paper>

        {/* Change Password Dialog */}
        <ChangePasswordDialog
          open={showChangePassword}
          onClose={() => setShowChangePassword(false)}
        />

        {/* Top-up Dialog */}
        <TopUpDialog
          open={showTopUp}
          onClose={() => setShowTopUp(false)}
          memberId={currentAccount?.member_id || ""}
          memberName={currentAccount?.username}
          onTopUpSuccess={() => {
            loadBalance(); // Auto-refresh balance
            toast.success("Balance refreshed!");
          }}
        />

        {/* Payment Dialog */}
        {selectedFineId && (
          <PaymentDialog
            open={showPayment}
            onClose={() => {
              setShowPayment(false);
              setSelectedFineId("");
            }}
            fineId={selectedFineId}
            fineAmount={fines.find((f) => f.id === selectedFineId)?.amount || 0}
            fineReason={fines.find((f) => f.id === selectedFineId)?.reason}
            onPaymentSuccess={() => {
              loadBalance();
              toast.success("Fine paid successfully!");
            }}
          />
        )}
      </Box>
    </Box>
  );
};

export default MyAccount;
