import { Box, TextField, Typography, Button, CircularProgress, Dialog, DialogTitle, DialogContent, DialogActions } from "@mui/material";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { deactivateSelf } from "../../auth/api/auth.api";
import { toast } from "react-toastify";
import { useAppDispatch } from "../../../store/hooks";
import { logout } from "../../auth/slice/authSlice";
import LockIcon from "@mui/icons-material/Lock";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";

interface DeactivateForm {
    password: string;
    confirm: string;
}

const DeactivateAccount = () => {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const [loading, setLoading] = useState(false);
    const [showConfirmDialog, setShowConfirmDialog] = useState(false);
    const {
        register,
        handleSubmit,
        formState: { errors },
        watch,
    } = useForm<DeactivateForm>();

    const password = watch("password");

    const onSubmit = async (data: DeactivateForm) => {
        if (data.confirm !== "DEACTIVATE") {
            toast.error("Please type DEACTIVATE to confirm");
            return;
        }
        setShowConfirmDialog(true);
    };

    const handleConfirmDeactivate = async () => {
        try {
            setLoading(true);
            await deactivateSelf({ password });
            toast.success("Account deactivated successfully");
            dispatch(logout());
            navigate("/auth/login");
        } catch (error: any) {
            toast.error(error?.response?.data?.message || "Failed to deactivate account");
        } finally {
            setLoading(false);
            setShowConfirmDialog(false);
        }
    };

    return (
        <Box
            sx={{
                minHeight: "100vh",
                bgcolor: (theme) => theme.palette.background.paper,
                py: 4,
                px: 2,
            }}
        >
            <Box sx={{ maxWidth: 500, mx: "auto" }}>
                <Box
                    sx={{
                        textAlign: "center",
                        mb: 4,
                        p: 3,
                        bgcolor: "error.light",
                        borderRadius: 2,
                        color: "error.contrastText",
                    }}
                >
                    <WarningAmberIcon sx={{ fontSize: 48, mb: 1 }} />
                    <Typography variant="h5" fontWeight="bold">
                        Deactivate Account
                    </Typography>
                    <Typography variant="body2" sx={{ mt: 1 }}>
                        This will temporarily disable your account. You can reactivate it later via email.
                    </Typography>
                </Box>

                <Box component="form" onSubmit={handleSubmit(onSubmit)}>
                    <TextField
                        fullWidth
                        sx={{ mb: 2 }}
                        label="Password"
                        type="password"
                        {...register("password", { required: "Password is required" })}
                        error={!!errors.password}
                        helperText={errors.password?.message}
                        InputProps={{
                            startAdornment: <LockIcon sx={{ mr: 1, color: "action.active" }} />,
                        }}
                    />

                    <TextField
                        fullWidth
                        sx={{ mb: 3 }}
                        label="Type DEACTIVATE to confirm"
                        {...register("confirm", { required: "Please type DEACTIVATE to confirm" })}
                        error={!!errors.confirm}
                        helperText={errors.confirm?.message || "Type 'DEACTIVATE' exactly to confirm"}
                    />

                    <Button
                        type="submit"
                        variant="contained"
                        color="error"
                        fullWidth
                        disabled={loading}
                        sx={{
                            py: 1.5,
                            mb: 2,
                            textTransform: "none",
                            fontSize: "1rem",
                            fontWeight: 600,
                        }}
                    >
                        {loading ? <CircularProgress size={24} color="inherit" /> : "Deactivate My Account"}
                    </Button>

                    <Button
                        variant="outlined"
                        fullWidth
                        onClick={() => navigate(-1)}
                        sx={{
                            py: 1.5,
                            textTransform: "none",
                            fontSize: "1rem",
                        }}
                    >
                        Cancel
                    </Button>
                </Box>
            </Box>

            {/* Confirmation Dialog */}
            <Dialog open={showConfirmDialog} onClose={() => setShowConfirmDialog(false)}>
                <DialogTitle sx={{ color: "error.main" }}>
                    Are you absolutely sure?
                </DialogTitle>
                <DialogContent>
                    <Typography>
                        Your account will be deactivated. You will be logged out immediately.
                        You can reactivate your account later by requesting a reactivation email.
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setShowConfirmDialog(false)}>Cancel</Button>
                    <Button
                        onClick={handleConfirmDeactivate}
                        color="error"
                        variant="contained"
                        disabled={loading}
                    >
                        {loading ? <CircularProgress size={20} /> : "Yes, Deactivate"}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default DeactivateAccount;
