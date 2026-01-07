import { useEffect, useState, useMemo } from "react";
import { useAppDispatch, useAppSelector } from "../../../store/hooks";
import {
  deleteSystemUser,
  getUser,
  updateUserRole,
} from "../slice/users.slice";
import { EUserRole } from "../../../constants/enum";
import DeleteIcon from "@mui/icons-material/Delete";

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
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  TextField,
  Autocomplete,
} from "@mui/material";
import {
  Edit as EditIcon,
  Add as AddIcon,
  FilterList as FilterListIcon,
} from "@mui/icons-material";
import { toast } from "react-toastify";
import { formatDateTimestamp, getRoleColor } from "../../../utils";
import { AddNewUserDialog } from "../components/manage-users-by-admin/AddNewUserDialog";

import { ResetPasswordDialog } from "../components/manage-users-by-admin/ResetPasswordDialog";
import { Key as KeyIcon } from "@mui/icons-material";

const roleOptions = [
  { value: EUserRole.MEMBER, label: "Member" },
  { value: EUserRole.LIBRARIAN, label: "Librarian" },
  { value: EUserRole.ADMIN, label: "Admin" },
];

const ManageUsersByAdmin = () => {
  const dispatch = useAppDispatch();
  const systemUsers = useAppSelector((state) => state.user.systemUsers);
  const loading = useAppSelector((s) => s.user.loading);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [selectedRole, setSelectedRole] = useState<{
    value: EUserRole;
    label: string;
  } | null>(null);
  const [openRoleDialog, setOpenRoleDialog] = useState(false);
  const [openAddUserDialog, setOpenAddUserDialog] = useState(false);
  const [openDeleteUserDialog, setOpenDeleteUserDialog] = useState(false);
  const [openResetPasswordDialog, setOpenResetPasswordDialog] = useState(false);

  // Filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [filterRole, setFilterRole] = useState<{
    value: EUserRole;
    label: string;
  } | null>(null);

  useEffect(() => {
    dispatch(getUser());
  }, [dispatch]);

  const handleSelectUser = (userId: number, currentRole: EUserRole) => {
    setSelectedUserId(userId);
    const roleOption =
      roleOptions.find((opt) => opt.value === currentRole) || null;
    setSelectedRole(roleOption);
    setOpenRoleDialog(true);
  };

  const handleSelectDeleteUser = (userId: number) => {
    setSelectedUserId(userId);
    setOpenDeleteUserDialog(true);
  };

  const handleSelectResetPassword = (userId: number) => {
    setSelectedUserId(userId);
    setOpenResetPasswordDialog(true);
  };

  const handleUpdateRole = async () => {
    if (!selectedUserId || !selectedRole) {
      return;
    }

    try {
      await dispatch(
        updateUserRole({
          userId: selectedUserId,
          role: selectedRole.value,
        })
      ).unwrap();
      toast.success("Change role successful");
      handleCloseRoleDialog();
    } catch (error) {
      console.error(error);
      toast.error("Failed to change role");
    }
  };

  const handleDeleteUser = async () => {
    if (selectedUser) {
      try {
        await dispatch(deleteSystemUser(selectedUser.id));
        toast.success("Delete user successful");
      } catch (err) {
        console.log(err);
      }
    }
  };

  const handleCloseRoleDialog = () => {
    setOpenRoleDialog(false);
    setSelectedUserId(null);
    setSelectedRole(null);
  };

  const handleClearFilters = () => {
    setSearchTerm("");
    setFilterRole(null);
  };

  const handleCloseDeleteDialog = () => {
    setOpenDeleteUserDialog(false);
    setSelectedUserId(null);
  };

  // Filtered users with memoization for performance
  const filteredUsers = useMemo(() => {
    return systemUsers.filter((user) => {
      const matchesSearch =
        user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.id.toString().includes(searchTerm);

      const matchesRole = !filterRole || user.role === filterRole.value;

      return matchesSearch && matchesRole;
    });
  }, [systemUsers, searchTerm, filterRole]);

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
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Box
        sx={{
          mb: 4,
          position: "relative",
          zIndex: 1,
        }}
      >
        <Paper
          elevation={0}
          sx={{
            background: "linear-gradient(135deg, var(--gradient-purple-start) 0%, var(--gradient-purple-end) 100%)",
            color: "var(--text-inverse)",
            p: 4,
            borderRadius: 3,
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
          <Box
            sx={{
              position: "relative",
              zIndex: 1,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 2,
            }}
          >
            <Box>
              <Typography
                variant="h3"
                sx={{
                  fontWeight: 800,
                  letterSpacing: "-0.5px",
                }}
              >
                Manage Users
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  opacity: 0.95,
                  fontSize: "1.1rem",
                  mt: 0.5,
                }}
              >
                Manage all users and their access
              </Typography>
            </Box>
            <Button
              variant="contained"
              size="large"
              startIcon={<AddIcon />}
              onClick={() => setOpenAddUserDialog(true)}
              sx={{
                bgcolor: "var(--surface)",
                color: "var(--primary)",
                fontWeight: 700,
                fontSize: "1rem",
                textTransform: "none",
                px: 3,
                py: 1.5,
                borderRadius: 2,
                boxShadow: "var(--shadow-lg)",
                "&:hover": {
                  bgcolor: "var(--surface-hover)",
                  transform: "translateY(-2px)",
                  boxShadow: "var(--shadow-xl)",
                },
                transition: "all 0.3s ease",
              }}
            >
              Add New User
            </Button>
          </Box>
        </Paper>
      </Box>

      {/* Filters Section */}
      <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
        <Box display="flex" alignItems="center" mb={2}>
          <FilterListIcon sx={{ mr: 1, color: "primary.main" }} />
          <Typography variant="h6" fontWeight="bold">
            Filters
          </Typography>
        </Box>
        <Box display="flex" gap={2} flexWrap="wrap" alignItems="center">
          <Box flex="1 1 300px" minWidth="250px">
            <TextField
              fullWidth
              label="Search by Username, Email or ID"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Enter username, email or ID..."
              variant="outlined"
              size="small"
            />
          </Box>
          <Box flex="1 1 250px" minWidth="200px">
            <Autocomplete
              options={roleOptions}
              value={filterRole}
              onChange={(_, newValue) => setFilterRole(newValue)}
              getOptionLabel={(option) => option.label}
              isOptionEqualToValue={(option, value) =>
                option.value === value.value
              }
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Filter by Role"
                  placeholder="Select role..."
                  size="small"
                />
              )}
            />
          </Box>
          <Box flex="0 1 150px">
            <Button
              fullWidth
              variant="outlined"
              onClick={handleClearFilters}
              disabled={!searchTerm && !filterRole}
              sx={{
                color: "text.primary",
                borderColor: "primary.constrastText",
              }}
            >
              Clear Filters
            </Button>
          </Box>
        </Box>
      </Paper>

      <TableContainer
        component={Paper}
        elevation={3}
        sx={{ maxHeight: "500px" }}
      >
        <Table stickyHeader>
          <TableHead>
            <TableRow
              sx={(theme) => ({
                bgcolor:
                  theme.palette.mode === "light"
                    ? theme.palette.grey[100]
                    : theme.palette.background.paper,
                borderBottom: "2px solid",
                borderColor: theme.palette.divider,
              })}
            >
              <TableCell sx={{ fontWeight: 700, color: "text.primary" }}>
                ID
              </TableCell>
              <TableCell sx={{ fontWeight: 700, color: "text.primary" }}>
                Username
              </TableCell>
              <TableCell sx={{ fontWeight: 700, color: "text.primary" }}>
                Email
              </TableCell>
              <TableCell sx={{ fontWeight: 700, color: "text.primary" }}>
                Current Role
              </TableCell>
              <TableCell sx={{ fontWeight: 700, color: "text.primary" }}>
                Created At
              </TableCell>
              <TableCell
                align="center"
                sx={{ fontWeight: 700, color: "text.primary" }}
              >
                Actions
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredUsers.map((user) => (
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
                    color={getRoleColor(user.role)}
                    size="small"
                  />
                </TableCell>
                <TableCell>{formatDateTimestamp(user.created_at)}</TableCell>
                <TableCell align="center">
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<EditIcon />}
                    onClick={() => handleSelectUser(user.id, user.role)}
                    sx={{ color: "text.primary", borderColor: "text.primary", mb: { xs: 1, sm: 0 }, mr: 1 }}
                  >
                    Change Role
                  </Button>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<KeyIcon />}
                    onClick={() => handleSelectResetPassword(user.id)}
                    sx={{ color: "warning.main", borderColor: "warning.main", mb: { xs: 1, sm: 0 }, mr: 1 }}
                  >
                    Password
                  </Button>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<DeleteIcon />}
                    sx={{
                      color: "error.main",
                      borderColor: "error.main",
                    }}
                    onClick={() => handleSelectDeleteUser(user.id)}
                  >
                    Delete
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {filteredUsers.length === 0 && (
          <Box py={8} textAlign="center">
            <Typography color="text.secondary">
              {searchTerm || filterRole
                ? "No users found matching your filters"
                : "No users found"}
            </Typography>
          </Box>
        )}
      </TableContainer>

      {/* Dialog for changing role with Autocomplete */}
      <Dialog
        open={openRoleDialog}
        onClose={handleCloseRoleDialog}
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

          <Autocomplete
            options={roleOptions}
            value={selectedRole}
            onChange={(_, newValue) => setSelectedRole(newValue)}
            getOptionLabel={(option) => option.label}
            isOptionEqualToValue={(option, value) =>
              option.value === value.value
            }
            renderInput={(params) => (
              <TextField
                {...params}
                label="Select New Role"
                placeholder="Choose a role..."
                required
              />
            )}
            renderOption={(props, option) => (
              <li {...props}>
                <Box display="flex" alignItems="center" gap={1}>
                  <Chip
                    label={option.label}
                    color={getRoleColor(option.value)}
                    size="small"
                  />
                </Box>
              </li>
            )}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseRoleDialog} disabled={loading}>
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

      {/* Dialog delete user */}
      <Dialog
        open={openDeleteUserDialog}
        onClose={handleCloseDeleteDialog}
        maxWidth="sm"
        fullWidth
      >
        {selectedUser && (
          <>
            <DialogTitle>
              <Box display="flex" alignItems="center" gap={1}>
                <Typography variant="h5" fontWeight="bold">
                  Confirm Delete User
                </Typography>
              </Box>
            </DialogTitle>

            <DialogContent dividers>
              <Typography variant="body1" mb={2}>
                Are you sure you want to delete this user?
              </Typography>

              {/* User info box */}
              <Box
                sx={{
                  p: 2,
                  mb: 2,
                  borderRadius: 1.5,
                  bgcolor: "background.paper",
                  border: "1px solid",
                  borderColor: "divider",
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "row",
                    justifyContent: "flex-start",
                    gap: "10px",
                    alignItems: "center",
                    mb: 1,
                  }}
                >
                  <Typography variant="body2" color="text.secondary">
                    Username:
                  </Typography>
                  <Typography fontWeight="medium">
                    {selectedUser.username}
                  </Typography>
                </Box>
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "row",
                    justifyContent: "flex-start",
                    gap: "10px",
                    alignItems: "center",
                    mb: 1,
                  }}
                >
                  <Typography variant="body2" color="text.secondary">
                    Email:
                  </Typography>
                  <Typography fontWeight="medium">
                    {selectedUser.email || "—"}
                  </Typography>
                </Box>
              </Box>

              {/* Warning */}

              <Typography variant="body1" fontWeight="medium" color="error">
                ⚠ This action cannot be undone.
              </Typography>
            </DialogContent>

            <DialogActions sx={{ px: 3, pb: 2 }}>
              <Button variant="outlined" onClick={handleCloseDeleteDialog}>
                Cancel
              </Button>
              <Button
                variant="contained"
                color="error"
                onClick={handleDeleteUser}
              >
                Delete User
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* Add New User Dialog Component */}
      <AddNewUserDialog
        open={openAddUserDialog}
        onClose={() => setOpenAddUserDialog(false)}
      />

      {/* Reset Password Dialog */}
      {selectedUser && (
        <ResetPasswordDialog
          open={openResetPasswordDialog}
          onClose={() => {
            setOpenResetPasswordDialog(false);
            setSelectedUserId(null);
          }}
          userId={selectedUser.id as number}
          username={selectedUser.username}
        />
      )}
    </Container>
  );
};

export default ManageUsersByAdmin;
