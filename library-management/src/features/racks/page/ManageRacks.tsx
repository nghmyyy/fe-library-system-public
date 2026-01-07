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
  Container,
} from "@mui/material";
import { Edit, Delete, Add } from "@mui/icons-material";
import { useAppDispatch, useAppSelector } from "../../../store/hooks";
import { fetchAllRacks, deleteRack, fetchRackById } from "../slice/racks.slice";
import { RackFormDialog } from "../components/RackFormDialog";
import { RackVisualMap } from "../components/RackVisualMap";
import { EDialogMode } from "../../../constants/enum";

type DialogState = {
  open: boolean;
  mode: EDialogMode;
};

export const ManageRacks = () => {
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
      await dispatch(deleteRack(rackId));
    }
  };

  const handleSuccess = () => {
    dispatch(fetchAllRacks());
  };

  return (
    <Box sx={{ bgcolor: "var(--bg-primary)", minHeight: "100vh", py: 4 }}>
      <Container maxWidth="xl">
        {/* Hero Header Section */}
        <Paper
          elevation={0}
          sx={{
            background: "linear-gradient(135deg, var(--gradient-purple-start) 0%, var(--gradient-purple-end) 100%)",
            color: "var(--text-inverse)",
            p: 4,
            borderRadius: 3,
            mb: 4,
            boxShadow: "var(--shadow-xl)",
            position: "relative",
            overflow: "hidden",
            "&::before": {
              content: '""',
              position: "absolute",
              top: "-50%",
              right: "-10%",
              width: "600px",
              height: "600px",
              background: "radial-gradient(circle, rgba(255, 255, 255, 0.1) 0%, transparent 70%)",
              borderRadius: "50%",
            },
          }}
        >
          <Box sx={{ position: "relative", zIndex: 1, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Box>
              <Typography variant="h3" sx={{ fontWeight: 800, letterSpacing: "-0.5px" }}>
                Rack Management
              </Typography>
              <Typography variant="body1" sx={{ opacity: 0.95, fontSize: "1.1rem", mt: 0.5 }}>
                Manage physical storage locations and capacity
              </Typography>
            </Box>
            <Button
              variant="contained"
              size="large"
              startIcon={<Add />}
              onClick={() => handleOpenDialog(EDialogMode.ADD)}
              sx={{
                bgcolor: "var(--surface)",
                color: "var(--primary)",
                fontWeight: 700,
                "&:hover": { bgcolor: "var(--surface-hover)" },
              }}
            >
              Add New Rack
            </Button>
          </Box>
        </Paper>

        <RackVisualMap racks={racks} />

        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
            <CircularProgress />
          </Box>
        ) : (
          <Paper sx={{ mt: 4, p: 3, borderRadius: 3, boxShadow: "var(--shadow-sm)" }}>
            <Typography variant="h6" gutterBottom fontWeight={700}>
              Rack List
            </Typography>
            <TableContainer sx={{ maxHeight: "600px" }}>
              <Table stickyHeader size="medium">
                <TableHead>
                  <TableRow>
                    <TableCell align="center" sx={{ fontWeight: 600 }}>
                      Location
                    </TableCell>
                    <TableCell align="center" sx={{ fontWeight: 600 }}>
                      Category
                    </TableCell>
                    <TableCell align="center" sx={{ fontWeight: 600 }}>
                      Capacity
                    </TableCell>
                    <TableCell align="center" sx={{ fontWeight: 600 }}>
                      Books Count
                    </TableCell>
                    <TableCell align="center" sx={{ fontWeight: 600 }}>
                      Available Slots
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
                        No racks available
                      </TableCell>
                    </TableRow>
                  ) : (
                    racks.map((rack) => (
                      <TableRow key={rack.id}>
                        <TableCell align="center">
                          {rack.location_identifier}
                        </TableCell>
                        <TableCell align="center">
                          <Chip label={rack.category} size="small" />
                        </TableCell>
                        <TableCell align="center">{rack.capacity}</TableCell>
                        <TableCell align="center">{rack.books_count}</TableCell>
                        <TableCell align="center">
                          <Chip
                            label={rack.available_slots}
                            color={rack.available_slots > 0 ? "success" : "error"}
                            size="medium"
                          />
                        </TableCell>
                        <TableCell>
                          {rack.description || "No description"}
                        </TableCell>
                        <TableCell
                          align="center"
                          sx={{
                            display: "flex",
                            flexDirection: "row",
                            justifyContent: "center",
                            gap: "10px",
                          }}
                        >
                          <Button
                            variant="contained"
                            color="primary"
                            onClick={() =>
                              handleOpenDialog(EDialogMode.EDIT, rack.id)
                            }
                            size="small"
                            startIcon={<Edit />}
                          >
                            Edit
                          </Button>
                          <Button
                            variant="contained"
                            color="error"
                            onClick={() => handleDeleteRack(rack.id)}
                            size="small"
                            startIcon={<Delete />}
                          >
                            Delete
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        )}
      </Container>

      <RackFormDialog
        open={dialogState.open}
        onClose={handleCloseDialog}
        onSuccess={handleSuccess}
        mode={dialogState.mode}
      />
    </Box>
  );
};
