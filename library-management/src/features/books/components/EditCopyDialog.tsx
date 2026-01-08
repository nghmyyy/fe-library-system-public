import { useState, useEffect } from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    MenuItem,
    Stack,
    Typography,
    CircularProgress,
    Box,
    Chip,
} from "@mui/material";
import { toast } from "react-toastify";

type BookItem = {
    barcode: string;
    book_id: string;
    rack_id: string | null;
    rack_location?: string;
    status: "Available" | "Borrowed" | "Lost" | "Maintenance";
    format: string;
};

type Rack = {
    id: string;
    location_identifier: string;
    category: string;
    capacity: number;
    available_slots?: number;
};

type EditCopyDialogProps = {
    open: boolean;
    onClose: () => void;
    item: BookItem;
    racks: Rack[];
    onSuccess: () => void;
};

export const EditCopyDialog = ({
    open,
    onClose,
    item,
    racks,
    onSuccess,
}: EditCopyDialogProps) => {
    const [rackId, setRackId] = useState<string>(item.rack_id || "");
    const [status, setStatus] = useState<string>(item.status);
    const [format, setFormat] = useState<string>(item.format);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (open && item) {
            setRackId(item.rack_id || "");
            setStatus(item.status);
            setFormat(item.format);
        }
    }, [open, item]);

    const handleSave = async () => {
        setLoading(true);
        try {
            const res = await fetch(`${import.meta.env.VITE_API_URL}/api/book-items/${item.barcode}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
                },
                body: JSON.stringify({
                    rack_id: rackId || null,
                    status,
                    format,
                }),
            });
            const data = await res.json();
            if (res.ok) {
                toast.success("Copy updated successfully");
                onSuccess();
                onClose();
            } else {
                toast.error(data.message || "Failed to update copy");
            }
        } catch (err) {
            toast.error("Error updating copy");
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (s: string) => {
        switch (s) {
            case "Available":
                return "success";
            case "Borrowed":
                return "warning";
            case "Lost":
                return "error";
            case "Maintenance":
                return "info";
            default:
                return "default";
        }
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>
                <Stack direction="row" alignItems="center" spacing={2}>
                    <Typography variant="h6">Edit Copy</Typography>
                    <Chip
                        label={item.barcode}
                        size="small"
                        variant="outlined"
                        sx={{ fontFamily: "monospace" }}
                    />
                </Stack>
            </DialogTitle>
            <DialogContent dividers>
                <Stack spacing={3} sx={{ mt: 1 }}>
                    {/* Barcode - Read Only */}
                    <Box>
                        <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                            Barcode
                        </Typography>
                        <Typography
                            variant="body1"
                            sx={{
                                fontFamily: "monospace",
                                bgcolor: "var(--bg-secondary)",
                                p: 1.5,
                                borderRadius: 1,
                            }}
                        >
                            {item.barcode}
                        </Typography>
                    </Box>

                    {/* Rack Location */}
                    <TextField
                        select
                        label="Rack Location"
                        value={rackId}
                        onChange={(e) => setRackId(e.target.value)}
                        fullWidth
                        helperText="Select a rack to assign this copy"
                    >
                        <MenuItem value="">
                            <em>Not Assigned</em>
                        </MenuItem>
                        {racks.map((r) => (
                            <MenuItem key={r.id} value={r.id}>
                                {r.location_identifier} - {r.category}
                                {r.available_slots !== undefined && (
                                    <Typography
                                        component="span"
                                        variant="caption"
                                        sx={{ ml: 1, color: "text.secondary" }}
                                    >
                                        ({r.available_slots} slots available)
                                    </Typography>
                                )}
                            </MenuItem>
                        ))}
                    </TextField>

                    {/* Status */}
                    <TextField
                        select
                        label="Status"
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                        fullWidth
                    >
                        <MenuItem value="Available">
                            <Chip label="Available" size="small" color="success" sx={{ mr: 1 }} />
                            Ready for borrowing
                        </MenuItem>
                        <MenuItem value="Borrowed">
                            <Chip label="Borrowed" size="small" color="warning" sx={{ mr: 1 }} />
                            Currently checked out
                        </MenuItem>
                        <MenuItem value="Lost">
                            <Chip label="Lost" size="small" color="error" sx={{ mr: 1 }} />
                            Reported as lost
                        </MenuItem>
                        <MenuItem value="Maintenance">
                            <Chip label="Maintenance" size="small" color="info" sx={{ mr: 1 }} />
                            Under repair or processing
                        </MenuItem>
                    </TextField>

                    {/* Format */}
                    <TextField
                        select
                        label="Format"
                        value={format}
                        onChange={(e) => setFormat(e.target.value)}
                        fullWidth
                    >
                        <MenuItem value="Paperback">Paperback</MenuItem>
                        <MenuItem value="Hardcover">Hardcover</MenuItem>
                        <MenuItem value="E-Book">E-Book</MenuItem>
                    </TextField>

                    {/* Current Status Badge */}
                    <Box
                        sx={{
                            p: 2,
                            bgcolor: "var(--bg-secondary)",
                            borderRadius: 2,
                            display: "flex",
                            alignItems: "center",
                            gap: 2,
                        }}
                    >
                        <Typography variant="body2" color="text.secondary">
                            Current Status:
                        </Typography>
                        <Chip
                            label={status}
                            color={getStatusColor(status) as any}
                            size="medium"
                        />
                    </Box>
                </Stack>
            </DialogContent>
            <DialogActions sx={{ px: 3, py: 2 }}>
                <Button onClick={onClose} disabled={loading}>
                    Cancel
                </Button>
                <Button
                    variant="contained"
                    onClick={handleSave}
                    disabled={loading}
                    startIcon={loading ? <CircularProgress size={20} /> : null}
                >
                    {loading ? "Saving..." : "Save Changes"}
                </Button>
            </DialogActions>
        </Dialog>
    );
};
