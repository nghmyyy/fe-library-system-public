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
  Typography,
  TextField,
  Autocomplete,
  Card,
  Avatar,
  IconButton,
} from "@mui/material";
import {
  Edit as EditIcon,
  Add as AddIcon,
  Close as CloseIcon,
} from "@mui/icons-material";
import { toast } from "react-toastify";
import { formatDateTimestamp, getRoleColor } from "../../../utils";
import { AddNewUserDialog } from "../components/manage-users-by-admin/AddNewUserDialog";
import { ResetPasswordDialog } from "../components/manage-users-by-admin/ResetPasswordDialog";
import { Key as KeyIcon } from "@mui/icons-material";
import { List, AutoSizer } from "react-virtualized";

const roleOptions = [
  { value: EUserRole.MEMBER, label: "Member" },
  { value: EUserRole.LIBRARIAN, label: "Librarian" },
  { value: EUserRole.ADMIN, label: "Admin" },
];

// StatCard component similar to Member Management
const StatCard = ({
  icon,
  value,
  label,
  color,
}: {
  icon: string;
  value: number;
  label: string;
  color: string;
}) => (
  <Box
    sx={{
      backgroundColor: color,
      borderRadius: "16px",
      p: 3,
      display: "flex",
      alignItems: "center",
      gap: 2,
      boxShadow: "var(--shadow-md)",
      transition: "all 0.3s ease",
      "&:hover": {
        transform: "translateY(-4px)",
        boxShadow: "var(--shadow-lg)",
      },
    }}
  >
    <Box
      sx={{
        width: 50,
        height: 50,
        borderRadius: "12px",
        backgroundColor: "rgba(255,255,255,0.9)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "1.5rem",
      }}
    >
      {icon}
    </Box>
    <Box>
      <Typography
        variant="h4"
        sx={{ fontWeight: 700, color: "var(--text-primary)" }}
      >
        {value}
      </Typography>
      <Typography
        variant="body2"
        sx={{ color: "var(--text-secondary)", fontWeight: 500 }}
      >
        {label}
      </Typography>
    </Box>
  </Box>
);

// SystemUserItem component for card-based user display
interface SystemUser {
  id: number;
  username: string;
  email?: string;
  role: EUserRole;
  created_at?: string;
}

const SystemUserItem = ({
  user,
  onChangeRole,
  onResetPassword,
  onDelete,
}: {
  user: SystemUser;
  onChangeRole: (userId: number, currentRole: EUserRole) => void;
  onResetPassword: (userId: number) => void;
  onDelete: (userId: number) => void;
}) => {
  const getRoleChipColor = (role: EUserRole) => {
    switch (role) {
      case EUserRole.ADMIN:
        return { bg: "var(--error-light)", text: "var(--error-dark)" };
      case EUserRole.LIBRARIAN:
        return { bg: "var(--warning-light)", text: "var(--warning-dark)" };
      default:
        return { bg: "var(--primary-lighter)", text: "var(--primary-dark)" };
    }
  };

  const roleColors = getRoleChipColor(user.role);

  return (
    <Card
      sx={{
        mb: 2,
        borderRadius: "12px",
        border: "1px solid var(--border-light)",
        boxShadow: "var(--shadow-sm)",
        transition: "all 0.2s ease",
        "&:hover": {
          boxShadow: "var(--shadow-md)",
          borderColor: "var(--border-primary)",
        },
      }}
    >
      <Box
        sx={{
          p: 2.5,
          display: "flex",
          alignItems: "center",
          gap: 2,
          flexWrap: { xs: "wrap", sm: "nowrap" },
        }}
      >
        {/* Avatar */}
        <Avatar
          sx={{
            width: 56,
            height: 56,
            backgroundColor: "var(--primary)",
            fontSize: "1.5rem",
            fontWeight: 600,
          }}
        >
          {user.username?.charAt(0).toUpperCase() || "?"}
        </Avatar>

        {/* User Info */}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 600,
              mb: 0.5,
              color: "var(--text-primary)",
            }}
          >
            {user.username}
          </Typography>
          <Typography
            variant="body2"
            sx={{
              color: "var(--text-secondary)",
              mb: 1,
            }}
          >
            {user.email || "No email"}
          </Typography>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Chip
              label={user.role.toUpperCase()}
              size="small"
              sx={{
                backgroundColor: roleColors.bg,
                color: roleColors.text,
                fontWeight: 600,
                fontSize: "0.7rem",
                height: "24px",
              }}
            />
            {user.created_at && (
              <Typography
                variant="caption"
                sx={{ color: "var(--text-muted)" }}
              >
                Joined {formatDateTimestamp(user.created_at)}
              </Typography>
            )}
          </Box>
        </Box>

        {/* Action Buttons */}
        <Box
          sx={{
            display: "flex",
            gap: 1,
            flexWrap: { xs: "wrap", sm: "nowrap" },
            width: { xs: "100%", sm: "auto" },
            justifyContent: { xs: "flex-end", sm: "flex-start" },
          }}
        >
          <Button
            size="small"
            startIcon={<EditIcon />}
            onClick={() => onChangeRole(user.id, user.role)}
            sx={{
              textTransform: "none",
              borderRadius: "8px",
              px: 2,
              color: "var(--primary)",
              borderColor: "var(--primary)",
              "&:hover": {
                backgroundColor: "var(--primary-lightest)",
                borderColor: "var(--primary)",
              },
            }}
            variant="outlined"
          >
            Role
          </Button>
          <Button
            size="small"
            startIcon={<KeyIcon />}
            onClick={() => onResetPassword(user.id)}
            sx={{
              textTransform: "none",
              borderRadius: "8px",
              px: 2,
              color: "var(--warning)",
              borderColor: "var(--warning)",
              "&:hover": {
                backgroundColor: "var(--warning-light)",
                borderColor: "var(--warning)",
              },
            }}
            variant="outlined"
          >
            Password
          </Button>
          <Button
            size="small"
            startIcon={<DeleteIcon />}
            onClick={() => onDelete(user.id)}
            sx={{
              textTransform: "none",
              borderRadius: "8px",
              px: 2,
              color: "var(--error)",
              borderColor: "var(--error)",
              "&:hover": {
                backgroundColor: "var(--error-light)",
                borderColor: "var(--error)",
              },
            }}
            variant="outlined"
          >
            Delete
          </Button>
        </Box>
      </Box>
    </Card>
  );
};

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
        handleCloseDeleteDialog();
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

  // Statistics
  const totalUsers = systemUsers.length;
  const adminCount = systemUsers.filter((u) => u.role === EUserRole.ADMIN).length;
  const librarianCount = systemUsers.filter((u) => u.role === EUserRole.LIBRARIAN).length;
  const memberCount = systemUsers.filter((u) => u.role === EUserRole.MEMBER).length;

  const rowHeight = 100;
  const totalHeight = filteredUsers.length * rowHeight;
  const listHeight = Math.min(totalHeight, 600);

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
    <Box
      sx={{
        minHeight: "100vh",
        background:
          "linear-gradient(135deg, var(--bg-secondary) 0%, var(--bg-tertiary) 100%)",
        py: 4,
      }}
    >
      <Container maxWidth="lg">
        {/* Header */}
        <Box
          sx={{
            textAlign: "center",
            mb: 4,
          }}
        >
          <Typography
            variant="h3"
            sx={{
              fontWeight: 700,
              mb: 1,
              textShadow: "0 2px 4px rgba(0,0,0,0.1)",
            }}
          >
            ⚙️ User Management
          </Typography>
          <Typography
            variant="body1"
            sx={{
              fontSize: "1.1rem",
            }}
          >
            Manage all system users and their access
          </Typography>
        </Box>

        {/* Statistics Cards */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(4, 1fr)" },
            gap: 3,
            mb: 4,
          }}
        >
          <StatCard
            icon="👥"
            value={totalUsers}
            label="Total Users"
            color="var(--primary-lighter)"
          />
          <StatCard
            icon="👑"
            value={adminCount}
            label="Admins"
            color="var(--error-light)"
          />
          <StatCard
            icon="📚"
            value={librarianCount}
            label="Librarians"
            color="var(--warning-light)"
          />
          <StatCard
            icon="👤"
            value={memberCount}
            label="Members"
            color="var(--success-light)"
          />
        </Box>

        {/* Main Content Card */}
        <Box
          sx={{
            backgroundColor: "var(--bg-primary)",
            borderRadius: "16px",
            boxShadow: "var(--shadow-xl)",
            p: 3,
          }}
        >
          {/* Header with Add Button */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              mb: 3,
              flexWrap: "wrap",
              gap: 2,
            }}
          >
            <Typography
              variant="h5"
              sx={{ fontWeight: 600, color: "var(--text-primary)" }}
            >
              All Users
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => setOpenAddUserDialog(true)}
              sx={{
                backgroundColor: "var(--primary)",
                borderRadius: "8px",
                textTransform: "none",
                px: 3,
                py: 1.5,
                fontWeight: 600,
                boxShadow: "var(--shadow-md)",
                "&:hover": {
                  backgroundColor: "var(--primary-hover)",
                  boxShadow: "var(--shadow-lg)",
                },
              }}
            >
              Add User
            </Button>
          </Box>

          {/* Filters */}
          <Box
            sx={{
              display: "flex",
              gap: 2,
              mb: 3,
              flexWrap: "wrap",
              alignItems: "center",
            }}
          >
            <Box sx={{ flex: "1 1 300px", minWidth: "250px" }}>
              <TextField
                fullWidth
                label="Search by Username, Email or ID"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Enter username, email or ID..."
                variant="outlined"
                size="small"
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "10px",
                  },
                }}
              />
            </Box>
            <Box sx={{ flex: "1 1 250px", minWidth: "200px" }}>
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
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: "10px",
                      },
                    }}
                  />
                )}
              />
            </Box>
            <Box sx={{ flex: "0 1 150px" }}>
              <Button
                fullWidth
                variant="outlined"
                onClick={handleClearFilters}
                disabled={!searchTerm && !filterRole}
                sx={{
                  borderRadius: "10px",
                  textTransform: "none",
                  py: 1,
                }}
              >
                Clear Filters
              </Button>
            </Box>
          </Box>

          {/* Users List */}
          <Box sx={{ maxHeight: "900px", overflowY: "auto" }}>
            {filteredUsers.length === 0 ? (
              <Box
                sx={{
                  textAlign: "center",
                  py: 8,
                  color: "var(--text-muted)",
                }}
              >
                <Typography variant="h6">No users found</Typography>
                <Typography variant="body2" sx={{ mt: 1 }}>
                  {systemUsers.length === 0
                    ? "Add your first user to get started"
                    : "Try adjusting your filters"}
                </Typography>
              </Box>
            ) : (
              <AutoSizer disableHeight>
                {({ width }) => (
                  <List
                    width={width}
                    height={listHeight}
                    rowCount={filteredUsers.length}
                    rowHeight={rowHeight}
                    rowRenderer={({ index, key, style }) => (
                      <Box key={key} style={style}>
                        <SystemUserItem
                          user={filteredUsers[index]}
                          onChangeRole={handleSelectUser}
                          onResetPassword={handleSelectResetPassword}
                          onDelete={handleSelectDeleteUser}
                        />
                      </Box>
                    )}
                  />
                )}
              </AutoSizer>
            )}
          </Box>
        </Box>
      </Container>

      {/* Dialog for changing role with Autocomplete */}
      <Dialog
        open={openRoleDialog}
        onClose={handleCloseRoleDialog}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: "16px",
            boxShadow: "var(--shadow-xl)",
          },
        }}
      >
        <DialogTitle
          sx={{
            p: 3,
            pb: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Typography
            variant="h6"
            sx={{ fontWeight: 600, color: "var(--text-primary)" }}
          >
            Change User Role
          </Typography>
          <IconButton
            onClick={handleCloseRoleDialog}
            sx={{
              color: "var(--text-muted)",
              "&:hover": { backgroundColor: "var(--surface-hover)" },
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: 3, pt: 1 }}>
          {selectedUser && (
            <Box mb={3}>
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
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "10px",
                  },
                }}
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
        <DialogActions sx={{ p: 3, pt: 2, gap: 1 }}>
          <Button
            onClick={handleCloseRoleDialog}
            disabled={loading}
            sx={{
              textTransform: "none",
              borderRadius: "8px",
              px: 3,
              py: 1,
              color: "var(--text-secondary)",
              "&:hover": {
                backgroundColor: "var(--surface-hover)",
              },
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleUpdateRole}
            variant="contained"
            disabled={loading || !selectedRole}
            sx={{
              textTransform: "none",
              borderRadius: "8px",
              px: 3,
              py: 1,
              backgroundColor: "var(--primary)",
              boxShadow: "var(--shadow-md)",
              "&:hover": {
                backgroundColor: "var(--primary-hover)",
                boxShadow: "var(--shadow-lg)",
              },
            }}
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
        PaperProps={{
          sx: {
            borderRadius: "16px",
            boxShadow: "var(--shadow-xl)",
          },
        }}
      >
        {selectedUser && (
          <>
            <DialogTitle
              sx={{
                p: 3,
                pb: 2,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Typography
                variant="h6"
                sx={{ fontWeight: 600, color: "var(--text-primary)" }}
              >
                Confirm Delete User
              </Typography>
              <IconButton
                onClick={handleCloseDeleteDialog}
                sx={{
                  color: "var(--text-muted)",
                  "&:hover": { backgroundColor: "var(--surface-hover)" },
                }}
              >
                <CloseIcon />
              </IconButton>
            </DialogTitle>

            <DialogContent sx={{ p: 3, pt: 1 }}>
              <Typography variant="body1" mb={2}>
                Are you sure you want to delete this user?
              </Typography>

              {/* User info box */}
              <Box
                sx={{
                  p: 2,
                  mb: 2,
                  borderRadius: "12px",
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

            <DialogActions sx={{ p: 3, pt: 2, gap: 1 }}>
              <Button
                onClick={handleCloseDeleteDialog}
                sx={{
                  textTransform: "none",
                  borderRadius: "8px",
                  px: 3,
                  py: 1,
                  color: "var(--text-secondary)",
                  "&:hover": {
                    backgroundColor: "var(--surface-hover)",
                  },
                }}
              >
                Cancel
              </Button>
              <Button
                variant="contained"
                onClick={handleDeleteUser}
                sx={{
                  textTransform: "none",
                  borderRadius: "8px",
                  px: 3,
                  py: 1,
                  backgroundColor: "var(--error)",
                  "&:hover": {
                    backgroundColor: "var(--error-dark)",
                  },
                }}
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
    </Box>
  );
};

export default ManageUsersByAdmin;
