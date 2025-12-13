import { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Typography,
  Box,
} from "@mui/material";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";

interface RejectDialogProps {
  open: boolean;
  requestId: string | null;
  onClose: () => void;
  onConfirm: (requestId: string, reason?: string) => void;
}

export const RejectDialog: React.FC<RejectDialogProps> = ({
  open,
  requestId,
  onClose,
  onConfirm,
}) => {
  const [reason, setReason] = useState("");

  const handleConfirm = () => {
    if (requestId) {
      onConfirm(requestId, reason.trim() || undefined);
      setReason("");
      onClose();
    }
  };

  const handleClose = () => {
    setReason("");
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Box display="flex" alignItems="center" gap={1}>
          <WarningAmberIcon color="warning" />
          <Typography variant="h6" fontWeight={600}>
            Reject Lending Request
          </Typography>
        </Box>
      </DialogTitle>

      <DialogContent>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Are you sure you want to reject this request? This action cannot be
          undone.
        </Typography>

        <TextField
          fullWidth
          multiline
          rows={4}
          label="Rejection Reason (Optional)"
          placeholder="Enter reason for rejection..."
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          helperText="The member will be notified with this reason"
        />
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={handleClose} variant="outlined">
          Cancel
        </Button>
        <Button
          onClick={handleConfirm}
          variant="contained"
          color="error"
          sx={{
            bgcolor: "#d32f2f",
            "&:hover": { bgcolor: "#c62828" },
          }}
        >
          Reject Request
        </Button>
      </DialogActions>
    </Dialog>
  );
};
