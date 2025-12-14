import { useState, useEffect } from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Typography,
    Box,
    Stack,
    Alert,
    CircularProgress,
    Divider,
    Chip,
    IconButton,
} from "@mui/material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import QrCodeIcon from "@mui/icons-material/QrCode";
import {
    initiatePayment,
    verifyPayment,
    getBankInfo,
} from "../api/payment.api";
import type { PaymentRequest, BankInfo } from "../type/payment.type";

interface PaymentDialogProps {
    open: boolean;
    onClose: () => void;
    fineId: string;
    fineAmount: number;
    fineReason?: string;
    onPaymentSuccess?: () => void;
}

export const PaymentDialog: React.FC<PaymentDialogProps> = ({
    open,
    onClose,
    fineId,
    fineAmount,
    fineReason,
    onPaymentSuccess,
}) => {
    const [loading, setLoading] = useState(false);
    const [verifying, setVerifying] = useState(false);
    const [payment, setPayment] = useState<PaymentRequest | null>(null);
    const [bankInfo, setBankInfo] = useState<BankInfo | null>(null);
    const [error, setError] = useState<string>("");
    const [success, setSuccess] = useState(false);
    const [copied, setCopied] = useState<string>("");

    // TPBank bank code for VietQR
    const TPBANK_CODE = "970423";

    useEffect(() => {
        if (open) {
            loadBankInfo();
            initiatePaymentRequest();
        }
    }, [open, fineId]);

    const loadBankInfo = async () => {
        try {
            const response = await getBankInfo();
            if (response.bank_info) {
                setBankInfo(response.bank_info);
            }
        } catch (err: any) {
            console.error("Failed to load bank info:", err);
        }
    };

    const initiatePaymentRequest = async () => {
        setLoading(true);
        setError("");
        try {
            const response = await initiatePayment({ fine_id: fineId });
            if (response.payment) {
                setPayment(response.payment);
            }
        } catch (err: any) {
            setError(err.response?.data?.message || "Failed to initiate payment");
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyPayment = async () => {
        if (!payment?.id) return;

        setVerifying(true);
        setError("");
        try {
            const response = await verifyPayment({ payment_id: payment.id });
            if (response.verified && response.status === "completed") {
                setSuccess(true);
                setTimeout(() => {
                    onPaymentSuccess?.();
                    handleClose();
                }, 2000);
            } else {
                setError("Payment not found yet. Please try again after completing the transfer.");
            }
        } catch (err: any) {
            setError(err.response?.data?.message || "Failed to verify payment");
        } finally {
            setVerifying(false);
        }
    };

    const handleCopy = (text: string, label: string) => {
        navigator.clipboard.writeText(text);
        setCopied(label);
        setTimeout(() => setCopied(""), 2000);
    };

    const handleClose = () => {
        setPayment(null);
        setError("");
        setSuccess(false);
        onClose();
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat("vi-VN", {
            style: "currency",
            currency: "VND",
        }).format(amount);
    };

    // Generate VietQR URL
    const getQRCodeUrl = () => {
        if (!bankInfo || !payment) return "";

        const accountName = encodeURIComponent(bankInfo.account_holder);
        const addInfo = encodeURIComponent(payment.reference_code);

        return `https://api.vietqr.io/image/${TPBANK_CODE}-${bankInfo.account_number}-compact.jpg?accountName=${accountName}&amount=${Math.round(fineAmount)}&addInfo=${addInfo}`;
    };

    return (
        <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
            <DialogTitle>
                <Typography variant="h6" fontWeight={600}>
                    Pay Fine
                </Typography>
            </DialogTitle>
            <DialogContent>
                <Stack spacing={3} sx={{ mt: 1 }}>
                    {loading && (
                        <Box sx={{ display: "flex", justifyContent: "center", py: 3 }}>
                            <CircularProgress />
                        </Box>
                    )}

                    {error && <Alert severity="error">{error}</Alert>}

                    {success && (
                        <Alert icon={<CheckCircleIcon fontSize="inherit" />} severity="success">
                            Payment verified successfully! The fine has been marked as paid.
                        </Alert>
                    )}

                    {!loading && payment && bankInfo && (
                        <>
                            {/* Fine Details */}
                            <Box
                                sx={{
                                    p: 2,
                                    bgcolor: "#f5f5f5",
                                    borderRadius: 2,
                                    border: "1px solid",
                                    borderColor: "divider",
                                }}
                            >
                                <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                                    Fine Details
                                </Typography>
                                <Stack spacing={1}>
                                    <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                                        <Typography variant="body2" color="text.secondary">
                                            Amount:
                                        </Typography>
                                        <Typography variant="body2" fontWeight={600} color="error">
                                            {formatCurrency(fineAmount)}
                                        </Typography>
                                    </Box>
                                    {fineReason && (
                                        <Box>
                                            <Typography variant="body2" color="text.secondary">
                                                Reason: {fineReason}
                                            </Typography>
                                        </Box>
                                    )}
                                </Stack>
                            </Box>

                            <Divider />

                            {/* QR Code Section */}
                            <Box
                                sx={{
                                    p: 3,
                                    bgcolor: "#fff",
                                    borderRadius: 2,
                                    border: "2px solid",
                                    borderColor: "#4caf50",
                                    textAlign: "center",
                                }}
                            >
                                <Stack spacing={2} alignItems="center">
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                        <QrCodeIcon color="success" fontSize="large" />
                                        <Typography variant="h6" fontWeight={600} color="success.main">
                                            Scan to Pay
                                        </Typography>
                                    </Box>

                                    <Alert severity="info" sx={{ width: "100%" }}>
                                        Scan this QR code with your banking app to pay automatically
                                    </Alert>

                                    {/* QR Code Image */}
                                    <Box
                                        component="img"
                                        src={getQRCodeUrl()}
                                        alt="Payment QR Code"
                                        sx={{
                                            width: "100%",
                                            maxWidth: 300,
                                            height: "auto",
                                            borderRadius: 2,
                                            border: "1px solid",
                                            borderColor: "divider",
                                        }}
                                        onError={(e: any) => {
                                            e.target.style.display = "none";
                                            setError("Failed to generate QR code. Please use manual transfer.");
                                        }}
                                    />

                                    <Typography variant="caption" color="text.secondary">
                                        QR code includes: Amount, Account, and Reference Code
                                    </Typography>
                                </Stack>
                            </Box>

                            <Divider>
                                <Chip label="OR" size="small" />
                            </Divider>

                            {/* Manual Transfer Information */}
                            <Box
                                sx={{
                                    p: 2,
                                    bgcolor: "#f5f5f5",
                                    borderRadius: 2,
                                }}
                            >
                                <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                                    Manual Transfer Information
                                </Typography>
                                <Stack spacing={1.5}>
                                    <Box>
                                        <Typography variant="caption" color="text.secondary">
                                            Bank Name
                                        </Typography>
                                        <Typography variant="body2" fontWeight={500}>
                                            {bankInfo.bank_name}
                                        </Typography>
                                    </Box>

                                    <Box>
                                        <Typography variant="caption" color="text.secondary">
                                            Account Number
                                        </Typography>
                                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                            <Typography variant="body2" fontWeight={600}>
                                                {bankInfo.account_number}
                                            </Typography>
                                            <IconButton
                                                size="small"
                                                onClick={() => handleCopy(bankInfo.account_number, "account")}
                                            >
                                                <ContentCopyIcon fontSize="small" />
                                            </IconButton>
                                            {copied === "account" && (
                                                <Chip label="Copied!" size="small" color="success" />
                                            )}
                                        </Box>
                                    </Box>

                                    <Box>
                                        <Typography variant="caption" color="text.secondary">
                                            Account Holder
                                        </Typography>
                                        <Typography variant="body2" fontWeight={500}>
                                            {bankInfo.account_holder}
                                        </Typography>
                                    </Box>

                                    <Box>
                                        <Typography variant="caption" color="text.secondary">
                                            Transfer Content
                                        </Typography>
                                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                            <Typography
                                                variant="body2"
                                                fontWeight={600}
                                                sx={{ fontFamily: "monospace", color: "#f57c00" }}
                                            >
                                                {payment.reference_code}
                                            </Typography>
                                            <IconButton
                                                size="small"
                                                onClick={() => handleCopy(payment.reference_code, "reference")}
                                            >
                                                <ContentCopyIcon fontSize="small" />
                                            </IconButton>
                                            {copied === "reference" && (
                                                <Chip label="Copied!" size="small" color="success" />
                                            )}
                                        </Box>
                                    </Box>
                                </Stack>
                            </Box>

                            {/* Instructions */}
                            <Alert severity="success">
                                <Typography variant="body2" fontWeight={600}>
                                    After completing the transfer, click "Verify Payment" below
                                </Typography>
                            </Alert>
                        </>
                    )}
                </Stack>
            </DialogContent>
            <DialogActions sx={{ p: 2.5 }}>
                <Button onClick={handleClose} variant="outlined" color="inherit" disabled={verifying}>
                    Close
                </Button>
                <Button
                    onClick={handleVerifyPayment}
                    variant="contained"
                    disabled={!payment || verifying || success}
                    startIcon={verifying ? <CircularProgress size={20} /> : null}
                    sx={{
                        bgcolor: "#4a6fa5",
                        "&:hover": { bgcolor: "#3a5a91" },
                    }}
                >
                    {verifying ? "Verifying..." : "Verify Payment"}
                </Button>
            </DialogActions>
        </Dialog>
    );
};
