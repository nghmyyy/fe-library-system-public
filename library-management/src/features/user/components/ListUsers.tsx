import {
  Box,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Button,
  MenuItem,
  Select,
  Typography,
  IconButton,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import { UserItem } from "./UserItem";
import { useAppDispatch, useAppSelector } from "../../../store/hooks";
import { useState } from "react";
import { deleteUser, getAllUsers, updateUser } from "../slice/users.slice";
import { EUserStatus, EDialogMode } from "../../../constants/enum";
import { List, AutoSizer } from "react-virtualized";
import { AddUserDialog } from "./AddUserDialog";
import ResetUserPasswordDialog from "./ResetUserPasswordDialog";
import { toast } from "react-toastify";
import type { Member } from "../type/user.type";

interface ListUsersProps {
  filteredUsers: Member[];
}

export const ListUsers = ({ filteredUsers }: ListUsersProps) => {
  const users = useAppSelector((state) => state.user.users);
  const dispatch = useAppDispatch();

  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showStatusDialog, setShowStatusDialog] = useState(false);
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [showResetPasswordDialog, setShowResetPasswordDialog] = useState(false);
  const [resetPasswordUserName, setResetPasswordUserName] = useState("");

  const [selectedUserId, setSelectedUserId] = useState<string | number | null>(
    null
  );
  const [newStatus, setNewStatus] = useState<EUserStatus>(EUserStatus.ACTIVE);

  // Fix: search by both user_id and id
  const selectedUser = users.find(
    (u) => u.user_id === selectedUserId || u.id === selectedUserId
  );

  const handleDelete = (id: string | number) => {
    setSelectedUserId(id);
    setShowDeleteDialog(true);
  };

  const confirmDelete = async () => {
    if (selectedUserId) {
      try {
        await dispatch(deleteUser(selectedUserId)).unwrap();
        await dispatch(getAllUsers());
        toast.success("User deleted successfully!");
        setShowDeleteDialog(false);
        setSelectedUserId(null);
      } catch (error) {
        console.error("Delete failed:", error);
        toast.error("Failed to delete user");
      }
    }
  };

  const handleChangeStatus = (id: string | number) => {
    setSelectedUserId(id);
    setShowStatusDialog(true);
  };

  const confirmChangeStatus = async () => {
    if (selectedUserId) {
      try {
        await dispatch(
          updateUser({ memberId: selectedUserId, data: { status: newStatus } })
        ).unwrap();
        await dispatch(getAllUsers());
        toast.success("User status updated successfully!");
        setShowStatusDialog(false);
        setSelectedUserId(null);
      } catch (error) {
        console.error("Status update failed:", error);
        toast.error("Failed to update user status");
      }
    }
  };

  const handleShowDetail = (id: string | number) => {
    console.log("🔍 Opening detail for user ID:", id);
    const user = users.find((u) => u.user_id === id || u.id === id);
    console.log("🔍 Found user:", user);
    setSelectedUserId(id);
    setShowDetailDialog(true);
  };

  const handleResetPassword = (id: string | number, name: string) => {
    setSelectedUserId(id);
    setResetPasswordUserName(name);
    setShowResetPasswordDialog(true);
  };

  const rowHeight = 100;
  const totalHeight = users.length * rowHeight;
  const listHeight = Math.min(totalHeight, 600);

  return (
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
            {users.length === 0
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
                  <UserItem
                    key={filteredUsers[index].user_id ?? `user-${index}`}
                    user={filteredUsers[index]}
                    onChangeStatus={handleChangeStatus}
                    onDelete={handleDelete}
                    onShowDetail={handleShowDetail}
                    onResetPassword={handleResetPassword}
                  />
                </Box>
              )}
            />
          )}
        </AutoSizer>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        PaperProps={{
          sx: {
            borderRadius: "16px",
            boxShadow: "var(--shadow-xl)",
            minWidth: "400px",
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
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <WarningAmberIcon sx={{ color: "var(--error)", fontSize: 28 }} />
            <Typography
              variant="h6"
              sx={{ fontWeight: 600, color: "var(--text-primary)" }}
            >
              Confirm Delete
            </Typography>
          </Box>
          <IconButton
            onClick={() => setShowDeleteDialog(false)}
            sx={{
              color: "var(--text-muted)",
              "&:hover": { backgroundColor: "var(--surface-hover)" },
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ p: 3, pt: 1 }}>
          <Typography sx={{ color: "var(--text-secondary)" }}>
            Are you sure you want to delete this user? This action cannot be
            undone.
          </Typography>
        </DialogContent>

        <DialogActions sx={{ p: 3, pt: 2, gap: 1 }}>
          <Button
            onClick={() => setShowDeleteDialog(false)}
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
            onClick={confirmDelete}
            variant="contained"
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
      </Dialog>

      {/* Change Status Dialog */}
      <Dialog
        open={showStatusDialog}
        onClose={() => setShowStatusDialog(false)}
        PaperProps={{
          sx: {
            borderRadius: "16px",
            boxShadow: "var(--shadow-xl)",
            minWidth: "400px",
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
            Change User Status
          </Typography>
          <IconButton
            onClick={() => setShowStatusDialog(false)}
            sx={{
              color: "var(--text-muted)",
              "&:hover": { backgroundColor: "var(--surface-hover)" },
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ p: 3, pt: 1 }}>
          <Typography sx={{ color: "var(--text-secondary)", mb: 2 }}>
            Select the new status for this user:
          </Typography>
          <Select
            fullWidth
            value={newStatus}
            onChange={(e) => setNewStatus(e.target.value as EUserStatus)}
            sx={{
              borderRadius: "10px",
              "& fieldset": {
                borderColor: "var(--border-light)",
              },
              "&:hover fieldset": {
                borderColor: "var(--primary)",
              },
              "&.Mui-focused fieldset": {
                borderColor: "var(--primary)",
              },
            }}
          >
            <MenuItem value={EUserStatus.ACTIVE}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Box
                  sx={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    backgroundColor: "var(--success)",
                  }}
                />
                Active
              </Box>
            </MenuItem>
            <MenuItem value={EUserStatus.INACTIVE}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Box
                  sx={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    backgroundColor: "var(--error)",
                  }}
                />
                Inactive
              </Box>
            </MenuItem>
          </Select>
        </DialogContent>

        <DialogActions sx={{ p: 3, pt: 2, gap: 1 }}>
          <Button
            onClick={() => setShowStatusDialog(false)}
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
            onClick={confirmChangeStatus}
            variant="contained"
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
            Update Status
          </Button>
        </DialogActions>
      </Dialog>

      {/* Detail Dialog */}
      {showDetailDialog && (
        <AddUserDialog
          onClose={() => {
            setShowDetailDialog(false);
            setSelectedUserId(null);
          }}
          open={showDetailDialog}
          mode={EDialogMode.VIEW}
          userData={selectedUser}
        />
      )}

      {/* Reset Password Dialog */}
      <ResetUserPasswordDialog
        open={showResetPasswordDialog}
        onClose={() => {
          setShowResetPasswordDialog(false);
          setSelectedUserId(null);
          setResetPasswordUserName("");
        }}
        userId={selectedUserId || ""}
        userName={resetPasswordUserName}
      />
    </Box>
  );
};
