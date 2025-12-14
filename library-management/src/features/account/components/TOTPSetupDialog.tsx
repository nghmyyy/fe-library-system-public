import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Box,
    Typography,
    TextField,
    Stepper,
    Step,
    StepLabel,
    Alert,
    Paper,
    IconButton,
    Divider,
} from "@mui/material";
import { useState } from "react";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { toast } from "react-toastify";
import type { SetupTOTPResponse } from "../../auth/types/auth.type";

interface TOTPSetupDialogProps {
    open: boolean;
    onClose: () => void;
    onSetupStart: (password: string) => Promise<SetupTOTPResponse>;
    onVerifySetup: (code: string) => Promise<{ backup_codes: string[] }>;
}

const steps = ["Verify Password", "Scan QR Code", "Verify Code", "Save Backup Codes"];

const TOTPSetupDialog = ({
    open,
    onClose,
    onSetupStart,
    onVerifySetup,
}: TOTPSetupDialogProps) => {
    const [activeStep, setActiveStep] = useState(0);
    const [password, setPassword] = useState("");
    const [qrCode, setQrCode] = useState("");
    const [secret, setSecret] = useState("");
    const [verificationCode, setVerificationCode] = useState("");
    const [backupCodes, setBackupCodes] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleClose = () => {
        setActiveStep(0);
        setPassword("");
        setQrCode("");
        setSecret("");
        setVerificationCode("");
        setBackupCodes([]);
        setError("");
        onClose();
    };

    const handlePasswordSubmit = async () => {
        if (!password) {
            setError("Password is required");
            return;
        }

        try {
            setLoading(true);
            setError("");
            const response = await onSetupStart(password);
            setQrCode(response.qr_code);
            setSecret(response.secret);
            setActiveStep(1);
        } catch (err: any) {
            setError(err.response?.data?.message || "Failed to start setup");
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyCode = async () => {
        if (!verificationCode || verificationCode.length !== 6) {
            setError("Please enter a valid 6-digit code");
            return;
        }

        try {
            setLoading(true);
            setError("");
            const response = await onVerifySetup(verificationCode);
            setBackupCodes(response.backup_codes);
            setActiveStep(3);
        } catch (err: any) {
            setError(err.response?.data?.message || "Invalid verification code");
        } finally {
            setLoading(false);
        }
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        toast.success("Copied to clipboard!");
    };

    const downloadBackupCodes = () => {
        const blob = new Blob([backupCodes.join("\n")], { type: "text/plain" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "2fa-backup-codes.txt";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        toast.success("Backup codes downloaded!");
    };

    return (
        <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
            <DialogTitle>Setup Two-Factor Authentication (TOTP)</DialogTitle>
            <DialogContent>
                <Box sx={{ pt: 2 }}>
                    <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
                        {steps.map((label) => (
                            <Step key={label}>
                                <StepLabel>{label}</StepLabel>
                            </Step>
                        ))}
                    </Stepper>

                    {error && (
                        <Alert severity="error" sx={{ mb: 2 }}>
                            {error}
                        </Alert>
                    )}

                    {/* Step 0: Password Verification */}
                    {activeStep === 0 && (
                        <Box>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                                To continue, please verify your password for security.
                            </Typography>
                            <TextField
                                fullWidth
                                type="password"
                                label="Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                onKeyPress={(e) => e.key === "Enter" && handlePasswordSubmit()}
                                disabled={loading}
                            />
                        </Box>
                    )}

                    {/* Step 1: QR Code */}
                    {activeStep === 1 && (
                        <Box>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                Scan this QR code with your authenticator app (Google Authenticator, Authy, etc.)
                            </Typography>
                            <Box sx={{ display: "flex", justifyContent: "center", mb: 3 }}>
                                <img src={qrCode} alt="QR Code" style={{ maxWidth: "300px" }} />
                            </Box>
                            <Divider sx={{ my: 2 }}>OR</Divider>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                Enter this key manually:
                            </Typography>
                            <Paper sx={{ p: 2, bgcolor: "grey.100", display: "flex", alignItems: "center", gap: 1 }}>
                                <Typography variant="body1" sx={{ fontFamily: "monospace", flex: 1 }}>
                                    {secret}
                                </Typography>
                                <IconButton size="small" onClick={() => copyToClipboard(secret)}>
                                    <ContentCopyIcon fontSize="small" />
                                </IconButton>
                            </Paper>
                            <Button
                                variant="contained"
                                fullWidth
                                sx={{ mt: 3 }}
                                onClick={() => setActiveStep(2)}
                            >
                                Continue
                            </Button>
                        </Box>
                    )}

                    {/* Step 2: Verify Code */}
                    {activeStep === 2 && (
                        <Box>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                                Enter the 6-digit code from your authenticator app to verify the setup.
                            </Typography>
                            <TextField
                                fullWidth
                                label="Verification Code"
                                value={verificationCode}
                                onChange={(e) => {
                                    const value = e.target.value.replace(/[^0-9]/g, "");
                                    setVerificationCode(value);
                                }}
                                inputProps={{
                                    maxLength: 6,
                                    style: { textAlign: "center", fontSize: "1.5rem", letterSpacing: "0.5rem" },
                                }}
                                disabled={loading}
                            />
                            <Button
                                variant="contained"
                                fullWidth
                                sx={{ mt: 3 }}
                                onClick={handleVerifyCode}
                                disabled={loading || verificationCode.length !== 6}
                            >
                                {loading ? "Verifying..." : "Verify & Enable 2FA"}
                            </Button>
                        </Box>
                    )}

                    {/* Step 3: Backup Codes */}
                    {activeStep === 3 && (
                        <Box>
                            <Alert severity="success" icon={<CheckCircleIcon />} sx={{ mb: 3 }}>
                                Two-factor authentication enabled successfully!
                            </Alert>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                Save these backup codes in a secure location. You can use them to access your account if you lose your authenticator device.
                            </Typography>
                            <Alert severity="warning" sx={{ mb: 2 }}>
                                Each code can only be used once. Store them securely!
                            </Alert>
                            <Paper sx={{ p: 2, bgcolor: "grey.50", mb: 2, maxHeight: "200px", overflow: "auto" }}>
                                {backupCodes.map((code, index) => (
                                    <Box
                                        key={index}
                                        sx={{
                                            display: "flex",
                                            justifyContent: "space-between",
                                            alignItems: "center",
                                            py: 0.5,
                                        }}
                                    >
                                        <Typography variant="body2" sx={{ fontFamily: "monospace" }}>
                                            {code}
                                        </Typography>
                                        <IconButton size="small" onClick={() => copyToClipboard(code)}>
                                            <ContentCopyIcon fontSize="small" />
                                        </IconButton>
                                    </Box>
                                ))}
                            </Paper>
                            <Box sx={{ display: "flex", gap: 2 }}>
                                <Button
                                    variant="outlined"
                                    fullWidth
                                    onClick={downloadBackupCodes}
                                >
                                    Download Codes
                                </Button>
                                <Button
                                    variant="outlined"
                                    fullWidth
                                    onClick={() => copyToClipboard(backupCodes.join("\n"))}
                                >
                                    Copy All
                                </Button>
                            </Box>
                        </Box>
                    )}
                </Box>
            </DialogContent>
            <DialogActions>
                {activeStep === 3 ? (
                    <Button onClick={handleClose} variant="contained">
                        Done
                    </Button>
                ) : (
                    <Button onClick={handleClose} disabled={loading}>
                        Cancel
                    </Button>
                )}
            </DialogActions>
        </Dialog>
    );
};

export default TOTPSetupDialog;
