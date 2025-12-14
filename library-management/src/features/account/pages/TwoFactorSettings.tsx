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
} from "@mui/material";
import { useState, useEffect } from "react";
import SecurityIcon from "@mui/icons-material/Security";
import EmailIcon from "@mui/icons-material/Email";
import PhonelinkLockIcon from "@mui/icons-material/PhonelinkLock";
import VpnKeyIcon from "@mui/icons-material/VpnKey";
import { useAppSelector } from "../../../store/hooks";
import { setupTOTP, verifyTOTPSetup, enable2FA, disable2FA, getUserProfile, getBackupCodesStatus, regenerateBackupCodes } from "../../auth/api/auth.api";
import TOTPSetupDialog from "../components/TOTPSetupDialog";
import BackupCodesDialog from "../components/BackupCodesDialog";
import { toast } from "react-toastify";

const TwoFactorSettings = () => {
    const { user } = useAppSelector((state) => state.auth);
    const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
    const [twoFactorMethod, setTwoFactorMethod] = useState<'email' | 'totp'>('email');
    const [backupCodesStatus, setBackupCodesStatus] = useState({ total: 0, used: 0, remaining: 0 });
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
            setTwoFactorMethod(profile.user.two_factor_method || 'email');

            // Load backup codes status if TOTP is enabled
            if (profile.user.two_factor_enabled && profile.user.two_factor_method === 'totp') {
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
            if (twoFactorMethod === 'totp') {
                setShowTOTPSetup(true);
            } else {
                // Enable email 2FA
                try {
                    setLoading(true);
                    await enable2FA({ method: 'email' });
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

    const handleMethodChange = async (method: 'email' | 'totp') => {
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
        // Don't close dialog here - let user view and save backup codes first
        // Dialog will close when user clicks "Done" button
        await loadUserProfile();
        return response;
    };

    const handleRegenerateBackupCodes = async (password: string) => {
        const response = await regenerateBackupCodes({ password });
        await loadUserProfile(); // Reload to get updated status
        return response.backup_codes;
    };

    return (
        <Box sx={{ maxWidth: 800, mx: "auto", p: 3 }}>
            <Typography variant="h4" gutterBottom sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <SecurityIcon /> Two-Factor Authentication
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Add an extra layer of security to your account
            </Typography>

            <Card>
                <CardContent>
                    {/* Enable/Disable Toggle */}
                    <Box sx={{ mb: 3 }}>
                        <FormControlLabel
                            control={
                                <Switch
                                    checked={twoFactorEnabled}
                                    onChange={(e) => handleToggle2FA(e.target.checked)}
                                    disabled={loading}
                                />
                            }
                            label={
                                <Box>
                                    <Typography variant="subtitle1">
                                        {twoFactorEnabled ? "Two-Factor Authentication Enabled" : "Enable Two-Factor Authentication"}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                        {twoFactorEnabled
                                            ? `Protected with ${twoFactorMethod === 'email' ? 'Email Code' : 'Authenticator App'}`
                                            : "Protect your account with an additional verification step"}
                                    </Typography>
                                </Box>
                            }
                        />
                    </Box>

                    {/* Status Alert */}
                    {twoFactorEnabled && (
                        <Alert severity="success" sx={{ mb: 3 }}>
                            Your account is protected with 2FA
                            {twoFactorMethod === 'totp' && backupCodesStatus.remaining > 0 && (
                                <Box sx={{ mt: 1, display: "flex", gap: 1, alignItems: "center" }}>
                                    <Chip
                                        label={`${backupCodesStatus.remaining} backup codes remaining`}
                                        size="small"
                                        color={backupCodesStatus.remaining < 3 ? "warning" : "success"}
                                        variant="outlined"
                                    />
                                    <Button
                                        size="small"
                                        variant="outlined"
                                        startIcon={<VpnKeyIcon />}
                                        onClick={() => setShowBackupCodesDialog(true)}
                                    >
                                        Manage Backup Codes
                                    </Button>
                                </Box>
                            )}
                        </Alert>
                    )}

                    {/* Method Selection */}
                    {!twoFactorEnabled && (
                        <Box sx={{ mb: 3 }}>
                            <Typography variant="subtitle2" sx={{ mb: 2 }}>
                                Choose your verification method:
                            </Typography>
                            <RadioGroup
                                value={twoFactorMethod}
                                onChange={(e) => handleMethodChange(e.target.value as 'email' | 'totp')}
                            >
                                <Card variant="outlined" sx={{ mb: 2, p: 2 }}>
                                    <FormControlLabel
                                        value="email"
                                        control={<Radio />}
                                        label={
                                            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                                <EmailIcon />
                                                <Box>
                                                    <Typography variant="subtitle2">Email Code</Typography>
                                                    <Typography variant="caption" color="text.secondary">
                                                        Receive a 6-digit code via email
                                                    </Typography>
                                                </Box>
                                            </Box>
                                        }
                                    />
                                </Card>

                                <Card variant="outlined" sx={{ p: 2 }}>
                                    <FormControlLabel
                                        value="totp"
                                        control={<Radio />}
                                        label={
                                            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                                <PhonelinkLockIcon />
                                                <Box>
                                                    <Typography variant="subtitle2">Authenticator App (TOTP)</Typography>
                                                    <Typography variant="caption" color="text.secondary">
                                                        Use Google Authenticator, Authy, or similar apps
                                                    </Typography>
                                                </Box>
                                            </Box>
                                        }
                                    />
                                </Card>
                            </RadioGroup>
                        </Box>
                    )}

                    {/* Info */}
                    <Alert severity="info">
                        {twoFactorMethod === 'email' ? (
                            <>You'll need to enter a code sent to {user?.email} when logging in.</>
                        ) : (
                            <>You'll need to enter a code from your authenticator app when logging in.</>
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
            <Dialog open={showDisableDialog} onClose={() => setShowDisableDialog(false)}>
                <DialogTitle>Disable Two-Factor Authentication</DialogTitle>
                <DialogContent>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        Enter your password to confirm disabling 2FA.
                    </Typography>
                    <TextField
                        fullWidth
                        type="password"
                        label="Password"
                        value={disablePassword}
                        onChange={(e) => setDisablePassword(e.target.value)}
                        onKeyPress={(e) => e.key === "Enter" && handleDisable2FA()}
                        disabled={loading}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setShowDisableDialog(false)} disabled={loading}>
                        Cancel
                    </Button>
                    <Button
                        onClick={handleDisable2FA}
                        color="error"
                        variant="contained"
                        disabled={loading || !disablePassword}
                        startIcon={loading && <CircularProgress size={20} />}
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
