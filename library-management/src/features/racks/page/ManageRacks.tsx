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
} from "@mui/material";
import { Edit, Delete, Add } from "@mui/icons-material";
import { useAppDispatch, useAppSelector } from "../../../store/hooks";
import { fetchAllRacks, deleteRack, fetchRackById } from "../slice/racks.slice";
import { RackFormDialog } from "../components/RackFormDialog";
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
    <Box sx={{ p: 3, minWidth: "400px" }}>
      <Paper sx={{ p: 3 }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 3,
          }}
        >
          <Typography variant="h5" component="h1">
            Manage Racks
          </Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => handleOpenDialog(EDialogMode.ADD)}
          >
            Add New Rack
          </Button>
        </Box>

        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
            <CircularProgress />
          </Box>
        ) : (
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
                          Edit rack
                        </Button>
                        <Button
                          variant="contained"
                          color="error"
                          onClick={() => handleDeleteRack(rack.id)}
                          size="small"
                          startIcon={<Delete />}
                        >
                          Delete rack
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      <RackFormDialog
        open={dialogState.open}
        onClose={handleCloseDialog}
        onSuccess={handleSuccess}
        mode={dialogState.mode}
      />
    </Box>
  );
};
