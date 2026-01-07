import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    Stack,
    Alert,
    CircularProgress,
    Typography,
} from "@mui/material";
import { useState } from "react";
import { toast } from "react-toastify";
import { useAppDispatch } from "../../../../store/hooks";
import { resetUserPassword } from "../../slice/users.slice";

interface ResetPasswordDialogProps {
    open: boolean;
    onClose: () => void;
    userId: number;
    username: string;
}

export const ResetPasswordDialog = ({
    open,
    onClose,
    userId,
    username,
}: ResetPasswordDialogProps) => {
    const dispatch = useAppDispatch();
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

        if (!newPassword || !confirmPassword) {
            setError("All fields are required");
            return;
        }

        if (newPassword.length < 6) {
            setError("New password must be at least 6 characters");
            return;
        }

        if (newPassword !== confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        try {
            setLoading(true);
            await dispatch(
                resetUserPassword({
                    userId: userId,
                    newPassword: newPassword,
                })
            ).unwrap();

            toast.success(`Password for ${username} has been reset successfully`);
            handleClose();
        } catch (err: any) {
            console.error(err);
            setError(err.message || "Failed to reset password");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
            <DialogTitle>Reset Password</DialogTitle>
            <form onSubmit={handleSubmit}>
                <DialogContent>
                    <Typography variant="body2" color="text.secondary" paragraph>
                        Enter a new password for user <strong>{username}</strong>.
                    </Typography>

                    {error && (
                        <Alert severity="error" sx={{ mb: 2 }}>
                            {error}
                        </Alert>
                    )}

                    <Stack spacing={2.5}>
                        <TextField
                            fullWidth
                            type="password"
                            label="New Password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            disabled={loading}
                            autoComplete="new-password"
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
                    </Stack>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleClose} disabled={loading}>
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        variant="contained"
                        color="primary"
                        disabled={loading}
                        startIcon={loading && <CircularProgress size={20} color="inherit" />}
                    >
                        {loading ? "Resetting..." : "Reset Password"}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
};
