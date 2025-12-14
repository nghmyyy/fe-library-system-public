import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Box,
    Typography,
    TextField,
    Paper,
    IconButton,
    Alert,
    Chip,
    CircularProgress,
} from "@mui/material";
import { useState } from "react";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import RefreshIcon from "@mui/icons-material/Refresh";
import WarningIcon from "@mui/icons-material/Warning";
import { toast } from "react-toastify";

interface BackupCodesDialogProps {
    open: boolean;
    onClose: () => void;
    onRegenerate: (password: string) => Promise<string[]>;
    currentStatus: {
        total: number;
        used: number;
        remaining: number;
    };
}

const BackupCodesDialog = ({
    open,
    onClose,
    onRegenerate,
    currentStatus,
}: BackupCodesDialogProps) => {
    const [password, setPassword] = useState("");
    const [newCodes, setNewCodes] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [showPasswordInput, setShowPasswordInput] = useState(false);

    const handleClose = () => {
        setPassword("");
        setNewCodes([]);
        setError("");
        setShowPasswordInput(false);
        onClose();
    };

    const handleRegenerateRequest = () => {
        setShowPasswordInput(true);
        setError("");
    };

    const handleRegenerate = async () => {
        if (!password) {
            setError("Password is required");
            return;
        }

        try {
            setLoading(true);
            setError("");
            const codes = await onRegenerate(password);
            setNewCodes(codes);
            setPassword("");
            setShowPasswordInput(false);
        } catch (err: any) {
            setError(err.response?.data?.message || "Failed to regenerate backup codes");
        } finally {
            setLoading(false);
        }
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        toast.success("Copied to clipboard!");
    };

    const downloadBackupCodes = () => {
        const blob = new Blob([newCodes.join("\n")], { type: "text/plain" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "2fa-backup-codes-new.txt";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        toast.success("Backup codes downloaded!");
    };

    return (
        <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
            <DialogTitle>Backup Codes</DialogTitle>
            <DialogContent>
                <Box sx={{ pt: 2 }}>
                    {error && (
                        <Alert severity="error" sx={{ mb: 2 }}>
                            {error}
                        </Alert>
                    )}

                    {/* Current Status */}
                    {!newCodes.length && (
                        <Box sx={{ mb: 3 }}>
                            <Typography variant="subtitle2" gutterBottom>
                                Current Status
                            </Typography>
                            <Box sx={{ display: "flex", gap: 2, mb: 2 }}>
                                <Chip label={`Total: ${currentStatus.total}`} />
                                <Chip
                                    label={`Used: ${currentStatus.used}`}
                                    color={currentStatus.used > 0 ? "warning" : "default"}
                                />
                                <Chip
                                    label={`Remaining: ${currentStatus.remaining}`}
                                    color={currentStatus.remaining > 0 ? "success" : "error"}
                                />
                            </Box>

                            {currentStatus.remaining < 3 && (
                                <Alert severity="warning" icon={<WarningIcon />} sx={{ mb: 2 }}>
                                    You're running low on backup codes. Consider regenerating new ones.
                                </Alert>
                            )}

                            <Alert severity="info" sx={{ mb: 2 }}>
                                Backup codes can be used instead of your authenticator app to access
                                your account. Each code can only be used once.
                            </Alert>

                            {!showPasswordInput ? (
                                <Button
                                    variant="contained"
                                    fullWidth
                                    onClick={handleRegenerateRequest}
                                    startIcon={<RefreshIcon />}
                                >
                                    Regenerate Backup Codes
                                </Button>
                            ) : (
                                <Box>
                                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                        Enter your password to regenerate backup codes. This will
                                        invalidate all existing codes.
                                    </Typography>
                                    <TextField
                                        fullWidth
                                        type="password"
                                        label="Password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        onKeyPress={(e) => e.key === "Enter" && handleRegenerate()}
                                        disabled={loading}
                                        sx={{ mb: 2 }}
                                    />
                                    <Box sx={{ display: "flex", gap: 2 }}>
                                        <Button
                                            variant="outlined"
                                            fullWidth
                                            onClick={() => {
                                                setShowPasswordInput(false);
                                                setPassword("");
                                                setError("");
                                            }}
                                            disabled={loading}
                                        >
                                            Cancel
                                        </Button>
                                        <Button
                                            variant="contained"
                                            fullWidth
                                            onClick={handleRegenerate}
                                            disabled={loading || !password}
                                            startIcon={loading && <CircularProgress size={20} />}
                                        >
                                            {loading ? "Generating..." : "Generate"}
                                        </Button>
                                    </Box>
                                </Box>
                            )}
                        </Box>
                    )}

                    {/* New Codes */}
                    {newCodes.length > 0 && (
                        <Box>
                            <Alert severity="success" sx={{ mb: 2 }}>
                                New backup codes generated successfully!
                            </Alert>
                            <Alert severity="warning" sx={{ mb: 2 }}>
                                Save these codes now. Your old codes no longer work.
                            </Alert>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                Store these codes in a secure location. Each code can only be used once.
                            </Typography>
                            <Paper sx={{ p: 2, bgcolor: "grey.50", mb: 2, maxHeight: "200px", overflow: "auto" }}>
                                {newCodes.map((code, index) => (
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
                                    onClick={() => copyToClipboard(newCodes.join("\n"))}
                                >
                                    Copy All
                                </Button>
                            </Box>
                        </Box>
                    )}
                </Box>
            </DialogContent>
            <DialogActions>
                <Button onClick={handleClose} variant="contained">
                    Close
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default BackupCodesDialog;
