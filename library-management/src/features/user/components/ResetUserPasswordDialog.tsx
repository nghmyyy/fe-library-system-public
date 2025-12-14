import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    Typography,
    Alert,
    CircularProgress,
} from "@mui/material";
import { useState } from "react";
import { toast } from "react-toastify";
import apiClient from "../../../api/apiClient";

interface ResetUserPasswordDialogProps {
    open: boolean;
    onClose: () => void;
    userId: string | number;
    userName: string;
}

const ResetUserPasswordDialog = ({
    open,
    onClose,
    userId,
    userName,
}: ResetUserPasswordDialogProps) => {
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleClose = () => {
        setNewPassword("");
        setConfirmPassword("");
        setError("");
        onClose();
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        // Validation
        if (!newPassword || !confirmPassword) {
            setError("Both fields are required");
            return;
        }

        if (newPassword.length < 6) {
            setError("Password must be at least 6 characters");
            return;
        }

        if (newPassword !== confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        try {
            setLoading(true);

            await apiClient.put(`/api/users/${userId}/password`, {
                newPassword,
            });

            toast.success(`Password reset successfully for ${userName}`);
            handleClose();
        } catch (err: any) {
            setError(err.response?.data?.message || "Failed to reset password");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
            <DialogTitle>Reset User Password</DialogTitle>
            <form onSubmit={handleSubmit}>
                <DialogContent>
                    <Alert severity="warning" sx={{ mb: 2 }}>
                        You are about to reset the password for <strong>{userName}</strong>.
                        They will need to use the new password to login.
                    </Alert>

                    {error && (
                        <Alert severity="error" sx={{ mb: 2 }}>
                            {error}
                        </Alert>
                    )}

                    <TextField
                        fullWidth
                        type="password"
                        label="New Password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        disabled={loading}
                        autoComplete="new-password"
                        helperText="At least 6 characters"
                        sx={{ mb: 2 }}
                    />

                    <TextField
                        fullWidth
                        type="password"
                        label="Confirm New Password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        disabled={loading}
                        autoComplete="new-password"
                    />

                    <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: "block" }}>
                        Note: The user's current password will be replaced with this new password.
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleClose} disabled={loading}>
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        variant="contained"
                        color="warning"
                        disabled={loading}
                        startIcon={loading && <CircularProgress size={20} />}
                    >
                        {loading ? "Resetting..." : "Reset Password"}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
};

export default ResetUserPasswordDialog;
