import { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "../../../store/hooks";
import { getUser, updateUserRole } from "../slice/users.slice";
import { EUserRole } from "../../../constants/enum";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { Edit as EditIcon } from "@mui/icons-material";
import { toast } from "react-toastify";

const ChangeRoles = () => {
  const dispatch = useAppDispatch();
  const systemUsers = useAppSelector((state) => state.user.systemUsers);
  const loading = useAppSelector((s) => s.user.loading);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [selectedRole, setSelectedRole] = useState<EUserRole | "">("");
  const [openDialog, setOpenDialog] = useState(false);

  useEffect(() => {
    dispatch(getUser());
  }, [dispatch]);

  const handleSelectUser = (userId: number, currentRole: EUserRole) => {
    setSelectedUserId(userId);
    setSelectedRole(currentRole);
    setOpenDialog(true);
  };

  const handleUpdateRole = async () => {
    if (!selectedUserId || !selectedRole) {
      return;
    }

    try {
      await dispatch(
        updateUserRole({
          userId: selectedUserId,
          role: selectedRole as EUserRole,
        })
      ).unwrap();
      toast.success("Change role successful");

      handleCloseDialog();
    } catch (error) {
      console.error(error);
    }
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedUserId(null);
    setSelectedRole("");
  };

  const getRoleChipColor = (role: EUserRole) => {
    switch (role) {
      case EUserRole.ADMIN:
        return "error";
      case EUserRole.LIBRARIAN:
        return "primary";
      case EUserRole.MEMBER:
        return "success";
      default:
        return "default";
    }
  };

  const selectedUser = systemUsers.find((u) => u.id === selectedUserId);

  if (loading && systemUsers.length === 0) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="100vh"
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box mb={4}>
        <Typography variant="h4" component="h1" fontWeight="bold" gutterBottom>
          Manage User Roles
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Update user roles and permissions
        </Typography>
      </Box>

      <TableContainer component={Paper} elevation={3}>
        <Table>
          <TableHead>
            <TableRow sx={{ bgcolor: "grey.100" }}>
              <TableCell>ID</TableCell>
              <TableCell>Username</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Current Role</TableCell>
              <TableCell>Created At</TableCell>
              <TableCell align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {systemUsers.map((user) => (
              <TableRow
                key={user.id}
                hover
                sx={{
                  "&:hover": { bgcolor: "action.hover" },
                }}
              >
                <TableCell>{user.id}</TableCell>
                <TableCell>
                  <Typography fontWeight="medium">{user.username}</Typography>
                </TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>
                  <Chip
                    label={user.role.toUpperCase()}
                    color={getRoleChipColor(user.role)}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  {new Date(user.created_at).toLocaleDateString()}
                </TableCell>
                <TableCell align="center">
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<EditIcon />}
                    onClick={() => handleSelectUser(user.id, user.role)}
                  >
                    Change Role
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {systemUsers.length === 0 && (
          <Box py={8} textAlign="center">
            <Typography color="text.secondary">No users found</Typography>
          </Box>
        )}
      </TableContainer>

      {/* Dialog for changing role */}
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Change User Role</DialogTitle>
        <DialogContent>
          {selectedUser && (
            <Box mb={3} mt={1}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                User: <strong>{selectedUser.username}</strong>
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Email: <strong>{selectedUser.email}</strong>
              </Typography>
            </Box>
          )}

          <FormControl fullWidth>
            <InputLabel id="role-select-label">Select New Role</InputLabel>
            <Select
              labelId="role-select-label"
              value={selectedRole}
              label="Select New Role"
              onChange={(e) => setSelectedRole(e.target.value as EUserRole)}
            >
              <MenuItem value="member">Member</MenuItem>
              <MenuItem value="librarian">Librarian</MenuItem>
              <MenuItem value="admin">Admin</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog} disabled={loading}>
            Cancel
          </Button>
          <Button
            onClick={handleUpdateRole}
            variant="contained"
            disabled={loading || !selectedRole}
          >
            {loading ? "Updating..." : "Update Role"}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default ChangeRoles;
