import { useState, useEffect } from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Box,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Chip,
    IconButton,
    Tooltip,
    CircularProgress,
    Stack,
    TextField,
    MenuItem,
} from "@mui/material";
import { Add, Delete, Edit } from "@mui/icons-material";
import { toast } from "react-toastify";
import type { Book } from "../types/books.type";
import { EditCopyDialog } from "./EditCopyDialog";

type ManageCopiesDialogProps = {
    open: boolean;
    onClose: () => void;
    book: Book;
    onUpdateBook?: () => void;
};

// Types for items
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

export const ManageCopiesDialog = ({ open, onClose, book, onUpdateBook }: ManageCopiesDialogProps) => {
    const [items, setItems] = useState<BookItem[]>([]);
    const [loading, setLoading] = useState(false);
    const [racks, setRacks] = useState<Rack[]>([]);

    // New Item Form State
    const [isAdding, setIsAdding] = useState(false);
    const [newItemBarcode, setNewItemBarcode] = useState("");
    const [newItemRackId, setNewItemRackId] = useState("");
    const [newItemFormat, setNewItemFormat] = useState("Paperback");
    const [addingLoading, setAddingLoading] = useState(false);

    // Edit Dialog State
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [selectedItemForEdit, setSelectedItemForEdit] = useState<BookItem | null>(null);

    useEffect(() => {
        if (open && book.id) {
            fetchItems();
            fetchRacks();
        }
    }, [open, book.id]);

    const fetchItems = async () => {
        setLoading(true);
        try {
            const res = await fetch(`${import.meta.env.VITE_API_URL}api/book-items/book/${book.id}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem("accessToken")}` }
            });
            const data = await res.json();
            if (res.ok) {
                setItems(data.book_items || []);
            }
        } catch (err) {
            console.error(err);
            toast.error("Failed to load book copies");
        } finally {
            setLoading(false);
        }
    };

    const fetchRacks = async () => {
        try {
            const res = await fetch(`${import.meta.env.VITE_API_URL}api/racks`, {
                headers: { Authorization: `Bearer ${localStorage.getItem("accessToken")}` }
            });
            const data = await res.json();
            if (res.ok) {
                setRacks(data.racks || []);
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleAddItem = async () => {
        if (!newItemBarcode) return toast.error("Barcode is required");

        setAddingLoading(true);
        try {
            const res = await fetch(`${import.meta.env.VITE_API_URL}/api/book-items`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${localStorage.getItem("accessToken")}`
                },
                body: JSON.stringify({
                    barcode: newItemBarcode,
                    book_id: book.id,
                    rack_id: newItemRackId || null,
                    format: newItemFormat,
                    status: 'Available'
                })
            });
            const data = await res.json();
            if (res.ok) {
                toast.success("Copy added successfully");
                setNewItemBarcode("");
                setIsAdding(false);
                fetchItems();
                onUpdateBook?.();
            } else {
                toast.error(data.message || "Failed to add copy");
            }
        } catch (err) {
            toast.error("Error adding copy");
        } finally {
            setAddingLoading(false);
        }
    };

    const handleDeleteItem = async (barcode: string) => {
        if (!window.confirm("Are you sure you want to delete this copy?")) return;

        try {
            const res = await fetch(`${import.meta.env.VITE_API_URL}/api/book-items/${barcode}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${localStorage.getItem("accessToken")}` }
            });
            if (res.ok) {
                toast.success("Copy deleted");
                fetchItems();
                onUpdateBook?.();
            } else {
                toast.error("Failed to delete copy");
            }
        } catch (err) {
            toast.error("Error deleting copy");
        }
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Typography variant="h6">Manage Copies: {book.title}</Typography>
                    <Button
                        startIcon={<Add />}
                        variant="contained"
                        size="small"
                        onClick={() => setIsAdding(!isAdding)}
                    >
                        Add Copy
                    </Button>
                </Box>
            </DialogTitle>
            <DialogContent dividers>
                {isAdding && (
                    <Paper variant="outlined" sx={{ p: 2, mb: 3, bgcolor: "var(--bg-secondary)" }}>
                        <Typography variant="subtitle2" gutterBottom>Add New Copy</Typography>
                        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="flex-end">
                            <TextField
                                label="Barcode / ID"
                                size="small"
                                value={newItemBarcode}
                                onChange={e => setNewItemBarcode(e.target.value)}
                                fullWidth
                            />
                            <TextField
                                select
                                label="Rack Location"
                                size="small"
                                value={newItemRackId}
                                onChange={e => setNewItemRackId(e.target.value)}
                                fullWidth
                            >
                                <MenuItem value=""><em>None</em></MenuItem>
                                {racks.map(r => (
                                    <MenuItem key={r.id} value={r.id}>
                                        {r.location_identifier} ({r.category})
                                    </MenuItem>
                                ))}
                            </TextField>
                            <TextField
                                select
                                label="Format"
                                size="small"
                                value={newItemFormat}
                                onChange={e => setNewItemFormat(e.target.value)}
                                fullWidth
                            >
                                <MenuItem value="Paperback">Paperback</MenuItem>
                                <MenuItem value="Hardcover">Hardcover</MenuItem>
                                <MenuItem value="E-Book">E-Book</MenuItem>
                            </TextField>
                            <Button
                                variant="contained"
                                onClick={handleAddItem}
                                disabled={addingLoading}
                            >
                                {addingLoading ? "Adding..." : "Save"}
                            </Button>
                        </Stack>
                    </Paper>
                )}

                {loading ? (
                    <Box display="flex" justifyContent="center" p={3}><CircularProgress /></Box>
                ) : (
                    <TableContainer component={Paper} elevation={0} variant="outlined">
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell>Barcode</TableCell>
                                    <TableCell>Location</TableCell>
                                    <TableCell>Format</TableCell>
                                    <TableCell>Status</TableCell>
                                    <TableCell align="right">Actions</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {items.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={5} align="center">No copies found.</TableCell>
                                    </TableRow>
                                ) : (
                                    items.map((item) => {
                                        const getStatusColor = (status: string) => {
                                            switch (status) {
                                                case "Available": return "success";
                                                case "Borrowed": return "warning";
                                                case "Lost": return "error";
                                                case "Maintenance": return "info";
                                                default: return "default";
                                            }
                                        };
                                        return (
                                            <TableRow key={item.barcode}>
                                                <TableCell sx={{ fontFamily: "monospace" }}>{item.barcode}</TableCell>
                                                <TableCell>{item.rack_location || "Not assigned"}</TableCell>
                                                <TableCell>{item.format}</TableCell>
                                                <TableCell>
                                                    <Chip
                                                        label={item.status}
                                                        size="small"
                                                        color={getStatusColor(item.status) as any}
                                                    />
                                                </TableCell>
                                                <TableCell align="right">
                                                    <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                                                        <Tooltip title="Edit copy">
                                                            <IconButton
                                                                size="small"
                                                                color="primary"
                                                                onClick={() => {
                                                                    setSelectedItemForEdit(item);
                                                                    setEditDialogOpen(true);
                                                                }}
                                                            >
                                                                <Edit fontSize="small" />
                                                            </IconButton>
                                                        </Tooltip>
                                                        <Tooltip title="Delete copy">
                                                            <IconButton
                                                                size="small"
                                                                color="error"
                                                                onClick={() => handleDeleteItem(item.barcode)}
                                                            >
                                                                <Delete fontSize="small" />
                                                            </IconButton>
                                                        </Tooltip>
                                                    </Stack>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                )}
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Close</Button>
            </DialogActions>

            {/* Edit Copy Dialog */}
            {selectedItemForEdit && (
                <EditCopyDialog
                    open={editDialogOpen}
                    onClose={() => {
                        setEditDialogOpen(false);
                        setSelectedItemForEdit(null);
                    }}
                    item={selectedItemForEdit}
                    racks={racks}
                    onSuccess={() => {
                        fetchItems();
                        onUpdateBook?.();
                    }}
                />
            )}
        </Dialog>
    );
};
