import { useEffect, useState } from "react";
import {
    Box,
    Button,
    Paper,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    CircularProgress,
    Chip,
    Stack,
    IconButton,
    Tooltip,
} from "@mui/material";
import { Edit, Delete, Add, Inventory2 } from "@mui/icons-material";
import { useAppDispatch, useAppSelector } from "../../../store/hooks";
import { fetchAllRacks, deleteRack, fetchRackById } from "../../racks/slice/racks.slice";
import { RackFormDialog } from "../../racks/components/RackFormDialog";
import { RackVisualMap } from "../../racks/components/RackVisualMap";
import { EDialogMode } from "../../../constants/enum";
import { toast } from "react-toastify";

type DialogState = {
    open: boolean;
    mode: EDialogMode;
};

export const RacksTab = () => {
    const dispatch = useAppDispatch();
    const { racks, loading } = useAppSelector((state) => state.racks);

    const [dialogState, setDialogState] = useState<DialogState>({
        open: false,
        mode: EDialogMode.ADD,
    });

    useEffect(() => {
        dispatch(fetchAllRacks());
    }, [dispatch]);

    const handleOpenDialog = (mode: EDialogMode, rackId?: string) => {
        if (mode === EDialogMode.EDIT && rackId) {
            dispatch(fetchRackById(rackId));
        }
        setDialogState({ open: true, mode });
    };

    const handleCloseDialog = () => {
        setDialogState({ open: false, mode: EDialogMode.ADD });
    };

    const handleDeleteRack = async (rackId: string) => {
        if (window.confirm("Are you sure you want to delete this rack?")) {
            try {
                await dispatch(deleteRack(rackId)).unwrap();
                toast.success("Rack deleted successfully");
            } catch (error: any) {
                toast.error(error?.message || "Failed to delete rack");
            }
        }
    };

    const handleSuccess = () => {
        dispatch(fetchAllRacks());
    };

    return (
        <Box>
            {/* Header */}
            <Paper
                elevation={0}
                sx={{
                    p: 3,
                    mb: 3,
                    borderRadius: 3,
                    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                    color: "white",
                }}
            >
                <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                >
                    <Stack direction="row" alignItems="center" spacing={2}>
                        <Inventory2 sx={{ fontSize: 32 }} />
                        <Box>
                            <Typography variant="h5" fontWeight={700}>
                                Rack Management
                            </Typography>
                            <Typography variant="body2" sx={{ opacity: 0.9 }}>
                                Manage physical storage locations and capacity
                            </Typography>
                        </Box>
                    </Stack>
                    <Button
                        variant="contained"
                        startIcon={<Add />}
                        onClick={() => handleOpenDialog(EDialogMode.ADD)}
                        sx={{
                            bgcolor: "white",
                            color: "#667eea",
                            fontWeight: 600,
                            "&:hover": { bgcolor: "rgba(255,255,255,0.9)" },
                        }}
                    >
                        Add New Rack
                    </Button>
                </Stack>
            </Paper>

            {/* Visual Map */}
            <RackVisualMap racks={racks} />

            {/* Racks Table */}
            {loading ? (
                <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
                    <CircularProgress />
                </Box>
            ) : (
                <Paper sx={{ mt: 3, p: 3, borderRadius: 3 }}>
                    <Typography variant="h6" gutterBottom fontWeight={700}>
                        All Racks ({racks.length})
                    </Typography>
                    <TableContainer sx={{ maxHeight: "500px" }}>
                        <Table stickyHeader size="medium">
                            <TableHead>
                                <TableRow>
                                    <TableCell sx={{ fontWeight: 600 }}>Location</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Category</TableCell>
                                    <TableCell align="center" sx={{ fontWeight: 600 }}>
                                        Capacity
                                    </TableCell>
                                    <TableCell align="center" sx={{ fontWeight: 600 }}>
                                        Books
                                    </TableCell>
                                    <TableCell align="center" sx={{ fontWeight: 600 }}>
                                        Available
                                    </TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Description</TableCell>
                                    <TableCell align="center" sx={{ fontWeight: 600 }}>
                                        Actions
                                    </TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {racks.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={7} align="center">
                                            <Stack alignItems="center" spacing={2} py={4}>
                                                <Inventory2
                                                    sx={{ fontSize: 48, color: "text.secondary" }}
                                                />
                                                <Typography color="text.secondary">
                                                    No racks available. Add your first rack to get started.
                                                </Typography>
                                                <Button
                                                    variant="contained"
                                                    startIcon={<Add />}
                                                    onClick={() => handleOpenDialog(EDialogMode.ADD)}
                                                >
                                                    Add Rack
                                                </Button>
                                            </Stack>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    racks.map((rack) => (
                                        <TableRow key={rack.id} hover>
                                            <TableCell>
                                                <Typography fontWeight={600}>
                                                    {rack.location_identifier}
                                                </Typography>
                                            </TableCell>
                                            <TableCell>
                                                <Chip
                                                    label={rack.category || "Uncategorized"}
                                                    size="small"
                                                    variant="outlined"
                                                />
                                            </TableCell>
                                            <TableCell align="center">{rack.capacity}</TableCell>
                                            <TableCell align="center">{rack.books_count || 0}</TableCell>
                                            <TableCell align="center">
                                                <Chip
                                                    label={rack.available_slots ?? rack.capacity}
                                                    size="small"
                                                    color={
                                                        (rack.available_slots ?? rack.capacity) > 0
                                                            ? "success"
                                                            : "error"
                                                    }
                                                />
                                            </TableCell>
                                            <TableCell>
                                                <Typography
                                                    variant="body2"
                                                    color="text.secondary"
                                                    sx={{
                                                        maxWidth: 200,
                                                        overflow: "hidden",
                                                        textOverflow: "ellipsis",
                                                        whiteSpace: "nowrap",
                                                    }}
                                                >
                                                    {rack.description || "—"}
                                                </Typography>
                                            </TableCell>
                                            <TableCell align="center">
                                                <Stack direction="row" spacing={0.5} justifyContent="center">
                                                    <Tooltip title="Edit rack">
                                                        <IconButton
                                                            size="small"
                                                            color="primary"
                                                            onClick={() =>
                                                                handleOpenDialog(EDialogMode.EDIT, rack.id)
                                                            }
                                                        >
                                                            <Edit fontSize="small" />
                                                        </IconButton>
                                                    </Tooltip>
                                                    <Tooltip title="Delete rack">
                                                        <IconButton
                                                            size="small"
                                                            color="error"
                                                            onClick={() => handleDeleteRack(rack.id)}
                                                        >
                                                            <Delete fontSize="small" />
                                                        </IconButton>
                                                    </Tooltip>
                                                </Stack>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Paper>
            )}

            {/* Rack Form Dialog */}
            <RackFormDialog
                open={dialogState.open}
                onClose={handleCloseDialog}
                onSuccess={handleSuccess}
                mode={dialogState.mode}
            />
        </Box>
    );
};
