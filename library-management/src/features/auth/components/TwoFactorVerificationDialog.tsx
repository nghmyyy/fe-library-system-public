import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Button,
    Box,
    Typography,
    CircularProgress,
    Link,
} from "@mui/material";
import { useState } from "react";
import type { Verify2FARequest } from "../types/auth.type";

interface TwoFactorVerificationDialogProps {
    open: boolean;
    method: 'email' | 'totp';
    tempToken: string;
    onVerify: (data: Verify2FARequest) => Promise<void>;
    onCancel: () => void;
    loading?: boolean;
}

const TwoFactorVerificationDialog = ({
    open,
    method,
    tempToken,
    onVerify,
    onCancel,
    loading = false,
}: TwoFactorVerificationDialogProps) => {
    const [code, setCode] = useState("");
    const [useBackupCode, setUseBackupCode] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        if (!code || code.length < 6) {
            setError("Please enter a valid code");
            return;
        }

        try {
            await onVerify({
                temp_token: tempToken,
                code: code,
                is_backup_code: useBackupCode,
            });
            setCode("");
            setUseBackupCode(false);
        } catch (err: any) {
            setError(err.response?.data?.message || "Verification failed");
        }
    };

    const getInstructions = () => {
        if (method === 'email') {
            return "Please check your email for a 6-digit verification code.";
        } else if (useBackupCode) {
            return "Enter one of your backup recovery codes.";
        } else {
            return "Open your authenticator app and enter the 6-digit code.";
        }
    };

    const handleCodeChange = (value: string) => {
        // Allow only digits and limit length
        const cleaned = value.replace(/[^0-9A-Fa-f]/g, '').toUpperCase();
        setCode(cleaned);
        setError("");

        // Auto-submit when 6 digits entered (only for regular codes, not backup)
        if (!useBackupCode && cleaned.length === 6) {
            handleSubmit(new Event("submit") as any);
        }
    };

    return (
        <Dialog open={open} onClose={onCancel} maxWidth="sm" fullWidth>
            <DialogTitle>Two-Factor Authentication</DialogTitle>
            <DialogContent>
                <Box sx={{ pt: 2 }}>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                        {getInstructions()}
                    </Typography>

                    <form onSubmit={handleSubmit}>
                        <TextField
                            fullWidth
                            label={useBackupCode ? "Backup Code" : "Verification Code"}
                            value={code}
                            onChange={(e) => handleCodeChange(e.target.value)}
                            autoComplete="off"
                            autoFocus
                            inputProps={{
                                maxLength: useBackupCode ? 9 : 6,
                                style: { textAlign: "center", fontSize: "1.5rem", letterSpacing: "0.5rem" },
                            }}
                            error={!!error}
                            helperText={error || (useBackupCode ? "Format: XXXX-XXXX" : "6 digits")}
                            disabled={loading}
                        />

                        {method === 'totp' && !useBackupCode && (
                            <Box sx={{ mt: 2, textAlign: "center" }}>
                                <Link
                                    component="button"
                                    type="button"
                                    variant="body2"
                                    onClick={() => {
                                        setUseBackupCode(true);
                                        setCode("");
                                        setError("");
                                    }}
                                    sx={{ cursor: "pointer" }}
                                >
                                    Use backup code instead
                                </Link>
                            </Box>
                        )}

                        {useBackupCode && (
                            <Box sx={{ mt: 2, textAlign: "center" }}>
                                <Link
                                    component="button"
                                    type="button"
                                    variant="body2"
                                    onClick={() => {
                                        setUseBackupCode(false);
                                        setCode("");
                                        setError("");
                                    }}
                                    sx={{ cursor: "pointer" }}
                                >
                                    Use authenticator code instead
                                </Link>
                            </Box>
                        )}
                    </form>
                </Box>
            </DialogContent>
            <DialogActions>
                <Button onClick={onCancel} disabled={loading}>
                    Cancel
                </Button>
                <Button
                    onClick={handleSubmit}
                    variant="contained"
                    disabled={loading || !code || code.length < 6}
                    startIcon={loading && <CircularProgress size={20} />}
                >
                    {loading ? "Verifying..." : "Verify"}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default TwoFactorVerificationDialog;
