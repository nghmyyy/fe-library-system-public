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
    TextField,
    Divider,
    Chip,
    IconButton,
} from "@mui/material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import QrCodeIcon from "@mui/icons-material/QrCode";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import { getBankInfo } from "../../payments/api/payment.api";
import type { BankInfo } from "../../payments/type/payment.type";

interface TopUpDialogProps {
    open: boolean;
    onClose: () => void;
    memberId: string;
    memberName?: string;
    onTopUpSuccess?: () => void;
}

export const TopUpDialog: React.FC<TopUpDialogProps> = ({
    open,
    onClose,
    memberId,
    memberName,
    onTopUpSuccess,
}) => {
    const [amount, setAmount] = useState<string>("");
    const [loading, setLoading] = useState(false);
    const [bankInfo, setBankInfo] = useState<BankInfo | null>(null);
    const [error, setError] = useState<string>("");
    const [success, setSuccess] = useState(false);
    const [copied, setCopied] = useState<string>("");
    const [referenceCode, setReferenceCode] = useState<string>("");

    // TPBank bank code for VietQR
    const TPBANK_CODE = "970423";

    useEffect(() => {
        if (open) {
            loadBankInfo();
            generateReferenceCode();
            setAmount("");
            setError("");
            setSuccess(false);
        }
    }, [open]);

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

    const generateReferenceCode = () => {
        const code = `TOPUP${memberId.substring(0, 6).toUpperCase()}${Date.now().toString().slice(-6)}`;
        setReferenceCode(code);
    };

    const handleCopy = (text: string, label: string) => {
        navigator.clipboard.writeText(text);
        setCopied(label);
        setTimeout(() => setCopied(""), 2000);
    };

    const handleClose = () => {
        setAmount("");
        setError("");
        setSuccess(false);
        onClose();
    };

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat("vi-VN", {
            style: "currency",
            currency: "VND",
        }).format(value);
    };

    const getQRCodeUrl = () => {
        if (!bankInfo || !amount || isNaN(Number(amount))) return "";

        const accountName = encodeURIComponent(bankInfo.account_holder);
        const addInfo = encodeURIComponent(referenceCode);
        const amountValue = Math.round(Number(amount));

        return `https://api.vietqr.io/image/${TPBANK_CODE}-${bankInfo.account_number}-compact.jpg?accountName=${accountName}&amount=${amountValue}&addInfo=${addInfo}`;
    };

    const quickAmounts = [10000, 50000, 100000, 200000, 500000];

    return (
        <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
            <DialogTitle>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <AccountBalanceWalletIcon color="primary" />
                    <Typography variant="h6" fontWeight={600}>
                        Top Up Balance
                    </Typography>
                </Box>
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
                            Balance topped up successfully!
                        </Alert>
                    )}

                    {memberName && (
                        <Box sx={{ p: 2, bgcolor: "#f5f5f5", borderRadius: 2 }}>
                            <Typography variant="body2" color="text.secondary">
                                Member: <strong>{memberName}</strong>
                            </Typography>
                        </Box>
                    )}

                    {/* Amount Input */}
                    <Box>
                        <Typography variant="subtitle2" gutterBottom>
                            Enter Amount (VND)
                        </Typography>
                        <TextField
                            fullWidth
                            type="number"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            placeholder="Enter amount"
                            inputProps={{ min: 1000, step: 1000 }}
                        />
                        <Box sx={{ display: "flex", gap: 1, mt: 1, flexWrap: "wrap" }}>
                            {quickAmounts.map((value) => (
                                <Chip
                                    key={value}
                                    label={formatCurrency(value)}
                                    onClick={() => setAmount(value.toString())}
                                    color={amount === value.toString() ? "primary" : "default"}
                                    size="small"
                                />
                            ))}
                        </Box>
                    </Box>

                    <Divider />

                    {amount && Number(amount) >= 1000 && bankInfo && (
                        <>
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
                                            Scan to Top Up {formatCurrency(Number(amount))}
                                        </Typography>
                                    </Box>

                                    <Alert severity="info" sx={{ width: "100%" }}>
                                        Scan with banking app to complete top-up
                                    </Alert>

                                    <Box
                                        component="img"
                                        src={getQRCodeUrl()}
                                        alt="Top-up QR Code"
                                        sx={{
                                            width: "100%",
                                            maxWidth: 300,
                                            height: "auto",
                                            borderRadius: 2,
                                            border: "1px solid",
                                            borderColor: "divider",
                                        }}
                                    />

                                    <Typography variant="caption" color="text.secondary">
                                        Amount: {formatCurrency(Number(amount))} + Reference: {referenceCode}
                                    </Typography>
                                </Stack>
                            </Box>

                            <Divider>
                                <Chip label="OR" size="small" />
                            </Divider>

                            {/* Manual Transfer Info */}
                            <Box sx={{ p: 2, bgcolor: "#f5f5f5", borderRadius: 2 }}>
                                <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                                    Manual Transfer Information
                                </Typography>
                                <Stack spacing={1.5}>
                                    <Box>
                                        <Typography variant="caption" color="text.secondary">
                                            Bank Name
                                        </Typography>
                                        <Typography variant="body2">{bankInfo.bank_name}</Typography>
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
                                            Amount
                                        </Typography>
                                        <Typography variant="body2" fontWeight={600} color="primary">
                                            {formatCurrency(Number(amount))}
                                        </Typography>
                                    </Box>

                                    <Box>
                                        <Typography variant="caption" color="text.secondary">
                                            Reference Code
                                        </Typography>
                                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                            <Typography variant="body2" fontWeight={600} sx={{ fontFamily: "monospace" }}>
                                                {referenceCode}
                                            </Typography>
                                            <IconButton
                                                size="small"
                                                onClick={() => handleCopy(referenceCode, "reference")}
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

                            <Alert severity="warning">
                                <Typography variant="body2">
                                    <strong>Note:</strong> After transferring, contact a librarian to confirm your
                                    top-up. Balance will be updated once verified.
                                </Typography>
                            </Alert>
                        </>
                    )}
                </Stack>
            </DialogContent>
            <DialogActions sx={{ p: 2.5 }}>
                <Button onClick={handleClose} variant="outlined" color="inherit">
                    Close
                </Button>
            </DialogActions>
        </Dialog>
    );
};
