import { useForm } from "react-hook-form";
import {
  useRef,
  useState,
  useEffect as useEffectReact,
  useCallback,
  useEffect,
} from "react";
import {
  Box,
  Button,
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
  // Grid,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  // useTheme,
  // useMediaQuery,
  Card,
  CardContent,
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
  Warning as WarningIcon,
  // Logout as LogoutIcon,
  ChevronRight,
} from "@mui/icons-material";
import type { AccountUpdateRequest } from "../types/account.type";
import { useAppDispatch, useAppSelector } from "../../../store/hooks";
import { getAccountById } from "../slice/accountSlice";
import { updateAccountById } from "../api/account.api";
import { uploadUserAvatar } from "../../auth/slice/authSlice";
import { toast } from "react-toastify";
import { EUserRole } from "../../../constants/enum";
import { shallowEqual } from "react-redux";
import { getMemberBalance } from "../../balance/api/balance.api";
import { TopUpDialog } from "../../balance/components/TopUpDialog";
import { PaymentDialog } from "../../payments/components/PaymentDialog";
import type { MemberBalance } from "../../balance/type/balance.type";

import ChangePasswordDialog from "../components/ChangePasswordDialog";
import { useNavigate } from "react-router-dom";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

type TabType = "profile" | "wallet" | "security";

const MyAccount = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  // const theme = useTheme();
  // const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  // Redux State
  const currentAccount = useAppSelector(
    (state) => state.account.account,
    shallowEqual
  );
  const currentUser = useAppSelector((state) => state.auth.user);
  const loading = useAppSelector((state) => state.account.loading);
  const avatarUploading = useAppSelector((state) => state.auth.avatarUploading);

  // Local State
  const [activeTab, setActiveTab] = useState<TabType>("profile");
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [balance, setBalance] = useState<MemberBalance | null>(null);
  const [loadingBalance, setLoadingBalance] = useState(false);
  const [showTopUp, setShowTopUp] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [selectedFineId, setSelectedFineId] = useState<string>("");
  const [fines, setFines] = useState<any[]>([]);
  const [showChangePassword, setShowChangePassword] = useState(false);

  // Form Hooks
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty, isSubmitting },
    reset,
  } = useForm<AccountUpdateRequest>();

  // --- Effects ---

  useEffect(() => {
    if (currentAccount) {
      reset({
        status: currentAccount.status || "ACTIVE",
        phone: currentAccount.phone || "",
        address: currentAccount.address || "",
      });
    }
  }, [currentAccount, reset]);

  const loadBalance = useCallback(async () => {
    if (!currentAccount?.member_id) {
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
        `${import.meta.env.VITE_API_URL}/fines?member_id=${currentAccount.member_id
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
    if (activeTab === "wallet") {
      loadBalance();
    }
  }, [activeTab, loadBalance]);

  // --- Handlers ---

  const onSubmit = async (data: AccountUpdateRequest) => {
    try {
      if (!currentAccount?.id) return;
      // Filter out status from data if it's there, although user can't edit it now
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

    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.error("Please select a valid image file (JPEG, PNG, or WebP)");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      toast.error("File size must be less than 5MB");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setAvatarPreview(reader.result as string);
    };
    reader.readAsDataURL(file);

    try {
      await dispatch(uploadUserAvatar(file)).unwrap();
      setAvatarPreview(null);
      toast.success("Avatar updated successfully");
    } catch (error) {
      console.error("Upload failed:", error);
      setAvatarPreview(null);
      toast.error("Failed to upload avatar");
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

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

  // --- Render Helpers ---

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
        <CircularProgress size={60} sx={{ color: "primary.main" }} />
      </Box>
    );
  }

  if (!currentAccount) {
    return (
      <Box sx={{ p: 4, maxWidth: 900, mx: "auto" }}>
        <Alert severity="warning">No account data found.</Alert>
      </Box>
    );
  }

  const isCurrentUser = currentUser?.id === currentAccount.id;
  const displayAvatar = isCurrentUser
    ? avatarPreview || currentUser?.avatar_url
    : null;

  const NavItem = ({
    tab,
    icon: Icon,
    label,
  }: {
    tab: TabType;
    icon: any;
    label: string;
  }) => (
    <ListItem disablePadding sx={{ mb: 1 }}>
      <ListItemButton
        selected={activeTab === tab}
        onClick={() => setActiveTab(tab)}
        sx={{
          borderRadius: 2,
          "&.Mui-selected": {
            bgcolor: "primary.light",
            color: "primary.main",
            "&:hover": { bgcolor: "primary.light" },
            "& .MuiListItemIcon-root": { color: "primary.main" },
          },
        }}
      >
        <ListItemIcon sx={{ minWidth: 40, color: "text.secondary" }}>
          <Icon fontSize="small" />
        </ListItemIcon>
        <ListItemText
          primary={label}
          primaryTypographyProps={{ fontWeight: 600 }}
        />
        {activeTab === tab && <ChevronRight fontSize="small" />}
      </ListItemButton>
    </ListItem>
  );

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "background.default",
        py: 4,
        px: { xs: 2, md: 4 },
      }}
    >
      <Box sx={{ maxWidth: 1200, mx: "auto" }}>
        {/* Main Layout Stack: Sidebar (Left) - Content (Right) */}
        <Stack direction={{ xs: "column", md: "row" }} spacing={4} alignItems="flex-start">

          {/* Left Column: Sidebar with Fixed Width on Desktop */}
          <Box sx={{ width: { xs: "100%", md: 300, lg: 320 }, flexShrink: 0 }}>
            <Stack spacing={3}>
              {/* Profile Card Summary */}
              <Card
                elevation={0}
                sx={{
                  border: "none",
                  borderRadius: 4,
                  position: "relative",
                  overflow: "visible",
                  mt: 5,
                  boxShadow: "var(--shadow-lg)",
                  bgcolor: "var(--surface)",
                }}
              >
                <Box
                  sx={{
                    position: "absolute",
                    top: -50,
                    left: 0,
                    right: 0,
                    display: "flex",
                    justifyContent: "center",
                    zIndex: 2,
                  }}
                >
                  <Box position="relative">
                    <Avatar
                      src={displayAvatar || undefined}
                      sx={{
                        width: 120,
                        height: 120,
                        fontSize: "3rem",
                        fontWeight: 700,
                        border: "6px solid",
                        borderColor: "var(--surface)",
                        boxShadow: "var(--shadow-md)",
                        background: displayAvatar
                          ? undefined
                          : "linear-gradient(135deg, var(--gradient-primary-start) 0%, var(--gradient-primary-end) 100%)",
                        color: "white",
                      }}
                    >
                      {!displayAvatar &&
                        currentAccount.username?.charAt(0).toUpperCase()}
                    </Avatar>

                    {isCurrentUser && (
                      <>
                        <Tooltip title="Change photo">
                          <IconButton
                            onClick={handleAvatarClick}
                            disabled={avatarUploading}
                            sx={{
                              position: "absolute",
                              bottom: 5,
                              right: 5,
                              bgcolor: "var(--surface)",
                              color: "primary.main",
                              width: 36,
                              height: 36,
                              boxShadow: "var(--shadow-sm)",
                              border: "1px solid",
                              borderColor: "divider",
                              "&:hover": { bgcolor: "var(--surface-hover)" },
                            }}
                          >
                            {avatarUploading ? (
                              <CircularProgress size={18} />
                            ) : (
                              <PhotoCameraIcon sx={{ fontSize: 20 }} />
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
                </Box>

                <CardContent sx={{ pt: 10, textAlign: "center", pb: 4 }}>
                  <Typography variant="h5" fontWeight={800} gutterBottom sx={{ letterSpacing: "-0.5px" }}>
                    {currentAccount.username}
                  </Typography>
                  <Chip
                    label={currentAccount.role}
                    size="small"
                    sx={{
                      fontWeight: 700,
                      mb: 2,
                      bgcolor: currentAccount.role === EUserRole.ADMIN ? 'var(--gradient-purple-start)' : 'var(--blue-100)',
                      color: currentAccount.role === EUserRole.ADMIN ? 'white' : 'var(--blue-700)',
                      px: 1
                    }}
                  />
                  <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                    <EmailIcon fontSize="small" color="action" />
                    {currentAccount.email}
                  </Typography>
                </CardContent>
              </Card>

              {/* Navigation Menu */}
              <Card
                elevation={0}
                sx={{
                  border: "1px solid",
                  borderColor: "divider",
                  borderRadius: 3,
                }}
              >
                <List component="nav" sx={{ p: 2 }}>
                  <NavItem
                    tab="profile"
                    icon={PersonIcon}
                    label="Personal Info"
                  />
                  <NavItem tab="wallet" icon={WalletIcon} label="My Wallet" />
                  {isCurrentUser && (
                    <NavItem
                      tab="security"
                      icon={SecurityIcon}
                      label="Security"
                    />
                  )}
                </List>
              </Card>
            </Stack>
          </Box>

          {/* Right Column: Content Area */}
          <Box sx={{ flex: 1, width: "100%", minWidth: 0 }}>
            {/* PROFILE TAB */}
            {activeTab === "profile" && (
              <Stack spacing={3}>
                <Box>
                  <Typography variant="h5" fontWeight={700} gutterBottom>
                    Personal Information
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Manage your personal details and contact information.
                  </Typography>
                </Box>

                <Card
                  elevation={0}
                  sx={{
                    border: "1px solid",
                    borderColor: "divider",
                    borderRadius: 3,
                  }}
                >
                  <CardContent sx={{ p: 4 }}>
                    <Box
                      component="form"
                      onSubmit={handleSubmit(onSubmit)}
                      noValidate
                    >
                      <Stack spacing={3}>
                        <Stack direction={{ xs: "column", sm: "row" }} spacing={3}>
                          <TextField
                            label="Username"
                            fullWidth
                            value={currentAccount.username}
                            disabled
                            InputProps={{
                              startAdornment: (
                                <PersonIcon
                                  color="action"
                                  sx={{ mr: 1, fontSize: 20 }}
                                />
                              ),
                            }}
                          />
                          <TextField
                            label="Email Address"
                            fullWidth
                            value={currentAccount.email}
                            disabled
                            InputProps={{
                              startAdornment: (
                                <EmailIcon
                                  color="action"
                                  sx={{ mr: 1, fontSize: 20 }}
                                />
                              ),
                            }}
                          />
                        </Stack>

                        <Divider sx={{ my: 1 }} />

                        <Stack direction={{ xs: "column", sm: "row" }} spacing={3}>
                          <TextField
                            label="Phone Number"
                            fullWidth
                            {...register("phone", {
                              required: "Phone number is required",
                              pattern: {
                                value:
                                  /^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,9}$/,
                                message: "Invalid phone number format",
                              },
                            })}
                            error={!!errors.phone}
                            helperText={errors.phone?.message}
                            InputProps={{
                              startAdornment: (
                                <PhoneIcon
                                  color="action"
                                  sx={{ mr: 1, fontSize: 20 }}
                                />
                              ),
                            }}
                          />
                        </Stack>

                        <TextField
                          label="Address"
                          fullWidth
                          multiline
                          rows={3}
                          {...register("address", {
                            required: "Address is required",
                            minLength: {
                              value: 10,
                              message: "Address must be at least 10 characters",
                            },
                          })}
                          error={!!errors.address}
                          helperText={errors.address?.message}
                          InputProps={{
                            startAdornment: (
                              <HomeIcon
                                color="action"
                                sx={{
                                  mr: 1,
                                  fontSize: 20,
                                  mt: 1.5,
                                  alignSelf: 'start'
                                }}
                              />
                            ),
                          }}
                        />

                        <Stack
                          direction="row"
                          justifyContent="flex-end"
                          alignItems="center"
                          spacing={2}
                        >
                          {isDirty && !isSubmitting && (
                            <Typography
                              variant="body2"
                              color="warning.main"
                              sx={{ fontWeight: 500 }}
                            >
                              Unsaved changes
                            </Typography>
                          )}
                          <Button
                            type="submit"
                            variant="contained"
                            disabled={!isDirty || isSubmitting}
                            startIcon={
                              isSubmitting ? (
                                <CircularProgress
                                  size={20}
                                  color="inherit"
                                />
                              ) : (
                                <SaveIcon />
                              )
                            }
                            sx={{ px: 4 }}
                          >
                            Save Changes
                          </Button>
                        </Stack>
                      </Stack>
                    </Box>
                  </CardContent>
                </Card>
              </Stack>
            )}

            {/* WALLET TAB */}
            {activeTab === "wallet" && (
              <Stack spacing={3}>
                <Box>
                  <Typography variant="h5" fontWeight={700} gutterBottom>
                    Wallet & Balance
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    View your balance, fines, and transaction history.
                  </Typography>
                </Box>

                {loadingBalance ? (
                  <Box sx={{ display: "flex", justifyContent: "center", p: 5 }}>
                    <CircularProgress />
                  </Box>
                ) : (
                  <>
                    <Stack direction={{ xs: "column", md: "row" }} spacing={3}>
                      {/* Current Balance Card */}
                      <Box sx={{ flex: 1, width: "100%" }}>
                        <Paper
                          elevation={0}
                          sx={{
                            p: 3,
                            borderRadius: 3,
                            background:
                              "linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)",
                            color: "white",
                            height: "100%",
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "space-between",
                          }}
                        >
                          <Box>
                            <Typography
                              variant="subtitle2"
                              sx={{ opacity: 0.8, mb: 1 }}
                            >
                              Current Balance
                            </Typography>
                            <Typography variant="h3" fontWeight={700}>
                              {balance
                                ? formatCurrency(balance.current)
                                : "..."}
                            </Typography>
                          </Box>
                          <Button
                            variant="contained"
                            color="inherit"
                            startIcon={<AddIcon />}
                            onClick={() => setShowTopUp(true)}
                            sx={{
                              mt: 3,
                              bgcolor: "rgba(255,255,255,0.2)",
                              color: "white",
                              backdropFilter: "blur(10px)",
                              "&:hover": { bgcolor: "rgba(255,255,255,0.3)" },
                            }}
                          >
                            Top Up Balance
                          </Button>
                        </Paper>
                      </Box>

                      {/* Stats Cards */}
                      <Box sx={{ flex: 1, width: "100%" }}>
                        <Stack spacing={3} height="100%">
                          <Card
                            elevation={0}
                            sx={{
                              flex: 1,
                              border: "1px solid",
                              borderColor: "divider",
                              borderRadius: 3,
                              p: 2,
                              display: "flex",
                              alignItems: "center",
                              gap: 2,
                            }}
                          >
                            <Avatar sx={{ bgcolor: "info.light", color: "info.main" }}>
                              <BadgeIcon />
                            </Avatar>
                            <Box>
                              <Typography variant="caption" color="text.secondary">Borrowed Books</Typography>
                              <Typography variant="h6" fontWeight={700}>
                                {balance?.borrowed_books_count || 0}/10
                              </Typography>
                            </Box>
                          </Card>
                          <Card
                            elevation={0}
                            sx={{
                              flex: 1,
                              border: "1px solid",
                              borderColor: "divider",
                              borderRadius: 3,
                              p: 2,
                              display: "flex",
                              alignItems: "center",
                              gap: 2,
                            }}
                          >
                            <Avatar sx={{ bgcolor: "warning.light", color: "warning.main" }}>
                              <WarningIcon />
                            </Avatar>
                            <Box>
                              <Typography variant="caption" color="text.secondary">Unpaid Fines</Typography>
                              <Typography variant="h6" fontWeight={700}>
                                {balance ? formatCurrency(balance.unpaid_fines) : "..."}
                              </Typography>
                            </Box>
                          </Card>
                        </Stack>
                      </Box>
                    </Stack>

                    {/* Unpaid Fines List */}
                    <Card
                      elevation={0}
                      sx={{
                        border: "1px solid",
                        borderColor: "divider",
                        borderRadius: 3,
                      }}
                    >
                      <CardContent>
                        <Typography variant="h6" fontWeight={600} gutterBottom>
                          Unpaid Fines
                        </Typography>
                        {fines.length === 0 ? (
                          <Box sx={{ py: 4, textAlign: "center" }}>
                            <Typography color="text.secondary">
                              You have no unpaid fines. Great job!
                            </Typography>
                          </Box>
                        ) : (
                          <Stack spacing={2}>
                            {fines.map((fine) => (
                              <Paper
                                key={fine.id}
                                variant="outlined"
                                sx={{
                                  p: 2,
                                  borderRadius: 2,
                                  display: "flex",
                                  justifyContent: "space-between",
                                  alignItems: "center",
                                  bgcolor: "error.lighter", // Ensure this color exists or use generic
                                }}
                              >
                                <Box>
                                  <Typography variant="subtitle1" fontWeight={700} color="error.main">
                                    {formatCurrency(fine.amount)}
                                  </Typography>
                                  <Typography variant="body2" color="text.secondary">
                                    {fine.reason || "Library fine"}
                                  </Typography>
                                </Box>
                                <Button
                                  variant="contained"
                                  color="error"
                                  size="small"
                                  onClick={() => handlePayFine(fine.id)}
                                >
                                  Pay Now
                                </Button>
                              </Paper>
                            ))}
                          </Stack>
                        )}
                      </CardContent>
                    </Card>
                  </>
                )}
              </Stack>
            )}

            {/* SECURITY TAB */}
            {activeTab === "security" && isCurrentUser && (
              <Stack spacing={3}>
                <Box>
                  <Typography variant="h5" fontWeight={700} gutterBottom>
                    Security Settings
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Update password and secure your account.
                  </Typography>
                </Box>

                <Card
                  elevation={0}
                  sx={{
                    border: "1px solid",
                    borderColor: "divider",
                    borderRadius: 3,
                  }}
                >
                  <List>
                    <ListItem>
                      <ListItemText
                        primary="Change Password"
                        secondary="Update your password regularly to keep your account secure"
                      />
                      <Button
                        variant="outlined"
                        startIcon={<LockResetIcon />}
                        onClick={() => setShowChangePassword(true)}
                      >
                        Update
                      </Button>
                    </ListItem>
                    <Divider variant="middle" component="li" />
                    <ListItem>
                      <ListItemText
                        primary="Two-Factor Authentication"
                        secondary="Add an extra layer of security to your account"
                      />
                      <Button
                        variant="outlined"
                        startIcon={<SecurityIcon />}
                        onClick={() => navigate("/app/2fa-settings")}
                      >
                        Configure
                      </Button>
                    </ListItem>
                  </List>
                </Card>

                <Card
                  elevation={0}
                  sx={{
                    border: "1px solid",
                    borderColor: "error.light",
                    borderRadius: 3,
                    bgcolor: "error.lighter", // Adjust if needed
                  }}
                >
                  <CardContent>
                    <Typography
                      variant="h6"
                      fontWeight={600}
                      color="error.main"
                      gutterBottom
                    >
                      Danger Zone
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      paragraph
                    >
                      Deactivating your account will disable your access. You
                      can reactivate it later by contacting support or following
                      the reactivation process.
                    </Typography>
                    <Button
                      variant="outlined"
                      color="error"
                      onClick={() => navigate("/app/deactivate-account")}
                    >
                      Deactivate Account
                    </Button>
                  </CardContent>
                </Card>
              </Stack>
            )}
          </Box>
        </Stack>

        {/* Dialogs */}
        <ChangePasswordDialog
          open={showChangePassword}
          onClose={() => setShowChangePassword(false)}
        />

        <TopUpDialog
          open={showTopUp}
          onClose={() => setShowTopUp(false)}
          memberId={currentAccount?.member_id || ""}
          memberName={currentAccount?.username}
          onTopUpSuccess={() => {
            loadBalance();
            toast.success("Balance refreshed!");
          }}
        />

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
