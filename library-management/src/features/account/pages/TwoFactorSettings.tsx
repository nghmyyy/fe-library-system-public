import {
  Box,
  Card,
  CardContent,
  Typography,
  Switch,
  FormControlLabel,
  Radio,
  RadioGroup,
  Button,
  Alert,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  CircularProgress,
  Paper,
  Divider,
  Stack,
  IconButton,
} from "@mui/material";
import { useState, useEffect } from "react";
import SecurityIcon from "@mui/icons-material/Security";
import EmailIcon from "@mui/icons-material/Email";
import PhonelinkLockIcon from "@mui/icons-material/PhonelinkLock";
import VpnKeyIcon from "@mui/icons-material/VpnKey";
import CloseIcon from "@mui/icons-material/Close";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import { useAppSelector } from "../../../store/hooks";
import {
  setupTOTP,
  verifyTOTPSetup,
  enable2FA,
  disable2FA,
  getUserProfile,
  getBackupCodesStatus,
  regenerateBackupCodes,
} from "../../auth/api/auth.api";
import TOTPSetupDialog from "../components/TOTPSetupDialog";
import BackupCodesDialog from "../components/BackupCodesDialog";
import { toast } from "react-toastify";

const TwoFactorSettings = () => {
  const { user } = useAppSelector((state) => state.auth);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [twoFactorMethod, setTwoFactorMethod] = useState<"email" | "totp">(
    "email"
  );
  const [backupCodesStatus, setBackupCodesStatus] = useState({
    total: 0,
    used: 0,
    remaining: 0,
  });
  const [loading, setLoading] = useState(false);
  const [showTOTPSetup, setShowTOTPSetup] = useState(false);
  const [showDisableDialog, setShowDisableDialog] = useState(false);
  const [showBackupCodesDialog, setShowBackupCodesDialog] = useState(false);
  const [disablePassword, setDisablePassword] = useState("");

  useEffect(() => {
    loadUserProfile();
  }, []);

  const loadUserProfile = async () => {
    try {
      const profile = await getUserProfile();
      setTwoFactorEnabled(profile.user.two_factor_enabled);
      setTwoFactorMethod(profile.user.two_factor_method || "email");

      // Load backup codes status if TOTP is enabled
      if (
        profile.user.two_factor_enabled &&
        profile.user.two_factor_method === "totp"
      ) {
        const status = await getBackupCodesStatus();
        setBackupCodesStatus(status);
      }
    } catch (error) {
      console.error("Failed to load profile:", error);
    }
  };

  const handleToggle2FA = async (enabled: boolean) => {
    if (enabled) {
      // User wants to enable 2FA
      if (twoFactorMethod === "totp") {
        setShowTOTPSetup(true);
      } else {
        // Enable email 2FA
        try {
          setLoading(true);
          await enable2FA({ method: "email" });
          setTwoFactorEnabled(true);
          await loadUserProfile();
        } catch (error: any) {
          toast.error(error.response?.data?.message || "Failed to enable 2FA");
        } finally {
          setLoading(false);
        }
      }
    } else {
      // User wants to disable 2FA
      setShowDisableDialog(true);
    }
  };

  const handleMethodChange = async (method: "email" | "totp") => {
    if (twoFactorEnabled) {
      toast.info("Please disable 2FA first to change the method");
      return;
    }
    setTwoFactorMethod(method);
  };

  const handleDisable2FA = async () => {
    if (!disablePassword) {
      toast.error("Password is required");
      return;
    }

    try {
      setLoading(true);
      await disable2FA({ password: disablePassword });
      setTwoFactorEnabled(false);
      setShowDisableDialog(false);
      setDisablePassword("");
      await loadUserProfile();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to disable 2FA");
    } finally {
      setLoading(false);
    }
  };

  const handleTOTPSetupStart = async (password: string) => {
    return await setupTOTP({ password });
  };

  const handleTOTPVerifySetup = async (code: string) => {
    const response = await verifyTOTPSetup({ code });
    setTwoFactorEnabled(true);
    await loadUserProfile();
    return response;
  };

  const handleRegenerateBackupCodes = async (password: string) => {
    const response = await regenerateBackupCodes({ password });
    await loadUserProfile();
    return response.backup_codes;
  };

  return (
    <Box sx={{ maxWidth: 900, mx: "auto", p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 1 }}>
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: 2,
              bgcolor: "primary.main",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <SecurityIcon sx={{ color: "white", fontSize: 28 }} />
          </Box>
          <Box>
            <Typography variant="h4" fontWeight="bold">
              Two-Factor Authentication
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Add an extra layer of security to your account
            </Typography>
          </Box>
        </Box>
      </Box>

      <Card
        elevation={2}
        sx={{
          borderRadius: 3,
          overflow: "hidden",
        }}
      >
        <CardContent sx={{ p: 4 }}>
          {/* Enable/Disable Toggle */}
          <Paper
            elevation={0}
            sx={{
              p: 3,
              mb: 3,
              borderRadius: 2,
              bgcolor: (theme) =>
                theme.palette.mode === "dark"
                  ? "rgba(255, 255, 255, 0.05)"
                  : "rgba(0, 0, 0, 0.02)",
              border: "1px solid",
              borderColor: "divider",
            }}
          >
            <FormControlLabel
              control={
                <Switch
                  checked={twoFactorEnabled}
                  onChange={(e) => handleToggle2FA(e.target.checked)}
                  disabled={loading}
                  sx={{
                    "& .MuiSwitch-switchBase.Mui-checked": {
                      color: "success.main",
                    },
                    "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                      backgroundColor: "success.main",
                    },
                  }}
                />
              }
              label={
                <Box sx={{ ml: 1 }}>
                  <Typography variant="h6" fontWeight="600" sx={{ mb: 0.5 }}>
                    {twoFactorEnabled
                      ? "Two-Factor Authentication Enabled"
                      : "Enable Two-Factor Authentication"}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {twoFactorEnabled
                      ? `Protected with ${
                          twoFactorMethod === "email"
                            ? "Email Code"
                            : "Authenticator App"
                        }`
                      : "Protect your account with an additional verification step"}
                  </Typography>
                </Box>
              }
            />
          </Paper>

          {/* Status Alert */}
          {twoFactorEnabled && (
            <Alert
              severity="success"
              icon={<CheckCircleIcon />}
              sx={{
                mb: 3,
                borderRadius: 2,
                color: (theme) =>
                  theme.palette.mode === "dark" ? "white" : "success.main",
              }}
            >
              <Typography variant="body2" fontWeight="600" sx={{ mb: 1 }}>
                Your account is protected with 2FA
              </Typography>
              {twoFactorMethod === "totp" &&
                backupCodesStatus.remaining > 0 && (
                  <Stack
                    direction="row"
                    spacing={1.5}
                    alignItems="center"
                    sx={{ mt: 2 }}
                  >
                    <Chip
                      icon={<VpnKeyIcon />}
                      label={`${backupCodesStatus.remaining} backup codes remaining`}
                      size="small"
                      color={
                        backupCodesStatus.remaining < 3 ? "warning" : "success"
                      }
                      variant="filled"
                    />
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<VpnKeyIcon />}
                      onClick={() => setShowBackupCodesDialog(true)}
                      sx={{
                        borderRadius: 2,
                        textTransform: "none",
                        fontWeight: 600,
                      }}
                    >
                      Manage Codes
                    </Button>
                  </Stack>
                )}
            </Alert>
          )}

          {/* Method Selection */}
          {!twoFactorEnabled && (
            <Box sx={{ mb: 3 }}>
              <Typography variant="subtitle1" fontWeight="600" sx={{ mb: 2 }}>
                Choose your verification method:
              </Typography>
              <RadioGroup
                value={twoFactorMethod}
                onChange={(e) =>
                  handleMethodChange(e.target.value as "email" | "totp")
                }
              >
                <Paper
                  elevation={0}
                  sx={{
                    mb: 2,
                    p: 2.5,
                    border: "2px solid",
                    borderColor:
                      twoFactorMethod === "email" ? "primary.main" : "divider",
                    borderRadius: 2,
                    cursor: "pointer",
                    transition: "all 0.2s",
                    "&:hover": {
                      borderColor: "primary.main",
                      bgcolor: "action.hover",
                    },
                  }}
                  onClick={() => handleMethodChange("email")}
                >
                  <FormControlLabel
                    value="email"
                    control={<Radio />}
                    label={
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 2 }}
                      >
                        <Box
                          sx={{
                            width: 40,
                            height: 40,
                            borderRadius: 1.5,
                            bgcolor: "primary.main",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <EmailIcon sx={{ color: "white" }} />
                        </Box>
                        <Box>
                          <Typography variant="subtitle1" fontWeight="600">
                            Email Code
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Receive a 6-digit code via email
                          </Typography>
                        </Box>
                      </Box>
                    }
                    sx={{ m: 0, width: "100%" }}
                  />
                </Paper>

                <Paper
                  elevation={0}
                  sx={{
                    p: 2.5,
                    border: "2px solid",
                    borderColor:
                      twoFactorMethod === "totp" ? "primary.main" : "divider",
                    borderRadius: 2,
                    cursor: "pointer",
                    transition: "all 0.2s",
                    "&:hover": {
                      borderColor: "primary.main",
                      bgcolor: "action.hover",
                    },
                  }}
                  onClick={() => handleMethodChange("totp")}
                >
                  <FormControlLabel
                    value="totp"
                    control={<Radio />}
                    label={
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 2 }}
                      >
                        <Box
                          sx={{
                            width: 40,
                            height: 40,
                            borderRadius: 1.5,
                            bgcolor: "success.main",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <PhonelinkLockIcon sx={{ color: "white" }} />
                        </Box>
                        <Box>
                          <Typography variant="subtitle1" fontWeight="600">
                            Authenticator App (TOTP)
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Use Google Authenticator, Authy, or similar apps
                          </Typography>
                        </Box>
                      </Box>
                    }
                    sx={{ m: 0, width: "100%" }}
                  />
                </Paper>
              </RadioGroup>
            </Box>
          )}

          <Divider sx={{ my: 3 }} />

          {/* Info */}
          <Alert
            severity="info"
            sx={{
              borderRadius: 2,
              color: (theme) =>
                theme.palette.mode === "dark" ? "white" : "primary.main",
            }}
          >
            {twoFactorMethod === "email" ? (
              <Typography variant="body2">
                You'll need to enter a code sent to{" "}
                <strong>{user?.email}</strong> when logging in.
              </Typography>
            ) : (
              <Typography variant="body2">
                You'll need to enter a code from your authenticator app when
                logging in.
              </Typography>
            )}
          </Alert>
        </CardContent>
      </Card>

      {/* TOTP Setup Dialog */}
      <TOTPSetupDialog
        open={showTOTPSetup}
        onClose={() => setShowTOTPSetup(false)}
        onSetupStart={handleTOTPSetupStart}
        onVerifySetup={handleTOTPVerifySetup}
      />

      {/* Disable 2FA Dialog */}
      <Dialog
        open={showDisableDialog}
        onClose={() => setShowDisableDialog(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
          },
        }}
      >
        <DialogTitle
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            pb: 1,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <WarningAmberIcon color="error" />
            <Typography variant="h6" fontWeight="bold">
              Disable Two-Factor Authentication
            </Typography>
          </Box>
          <IconButton
            onClick={() => setShowDisableDialog(false)}
            disabled={loading}
            size="small"
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <Divider />

        <DialogContent sx={{ pt: 3 }}>
          <Alert
            severity="warning"
            sx={{
              mb: 3,
              borderRadius: 2,
              color: (theme) =>
                theme.palette.mode === "dark" ? "white" : "warning.main",
            }}
          >
            <Typography variant="body2">
              This will make your account less secure. Enter your password to
              confirm.
            </Typography>
          </Alert>
          <TextField
            fullWidth
            type="password"
            label="Password"
            placeholder="Enter your password"
            value={disablePassword}
            onChange={(e) => setDisablePassword(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && handleDisable2FA()}
            disabled={loading}
            autoFocus
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: 2,
              },
            }}
          />
        </DialogContent>

        <Divider />

        <DialogActions sx={{ p: 2.5, gap: 1.5 }}>
          <Button
            onClick={() => setShowDisableDialog(false)}
            disabled={loading}
            variant="outlined"
            sx={{
              borderRadius: 2,
              textTransform: "none",
              fontWeight: 600,
              px: 3,
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleDisable2FA}
            color="error"
            variant="contained"
            disabled={loading || !disablePassword}
            startIcon={loading && <CircularProgress size={20} />}
            sx={{
              borderRadius: 2,
              textTransform: "none",
              fontWeight: 600,
              px: 3,
            }}
          >
            {loading ? "Disabling..." : "Disable 2FA"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Backup Codes Dialog */}
      <BackupCodesDialog
        open={showBackupCodesDialog}
        onClose={() => setShowBackupCodesDialog(false)}
        onRegenerate={handleRegenerateBackupCodes}
        currentStatus={backupCodesStatus}
      />
    </Box>
  );
};

export default TwoFactorSettings;
