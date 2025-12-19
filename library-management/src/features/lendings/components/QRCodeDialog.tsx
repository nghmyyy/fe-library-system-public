import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Paper,
  Alert,
  Typography,
} from "@mui/material";

interface QRCodeDialogProps {
  open: boolean;
  onClose: () => void;
  onDownload: () => void;
  qrCodeUrl: string;
  requestId: string;
  itemsCount: number;
}

export const QRCodeDialog: React.FC<QRCodeDialogProps> = ({
  open,
  onClose,
  onDownload,
  qrCodeUrl,
  requestId,
  itemsCount,
}) => {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Typography variant="h6" fontWeight={600} textAlign="center">
          📱 Lending Request QR Code
        </Typography>
      </DialogTitle>
      <DialogContent>
        <Box sx={{ textAlign: "center", py: 3 }}>
          {requestId && qrCodeUrl && (
            <>
              <Paper
                elevation={3}
                sx={{
                  p: 3,
                  display: "inline-block",
                  bgcolor: "white",
                  mb: 2,
                }}
              >
                <img
                  src={qrCodeUrl}
                  alt="QR Code"
                  style={{
                    width: "100%",
                    maxWidth: "300px",
                    height: "auto",
                  }}
                />
              </Paper>

              <Alert severity="success" sx={{ mb: 2 }}>
                QR Code generated successfully!
              </Alert>

              <Box sx={{ bgcolor: "var(--gray-50)", p: 2, borderRadius: 2 }}>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Request ID:
                </Typography>
                <Typography
                  variant="body1"
                  fontWeight={600}
                  fontFamily="monospace"
                >
                  {requestId}
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mt: 1 }}
                >
                  Books: {itemsCount}
                </Typography>
              </Box>

              <Typography variant="body2" color="text.secondary" sx={{ mt: 3 }}>
                Show this QR code to the librarian to complete your lending.
                <br />
                This request will expire in 24 hours.
              </Typography>
            </>
          )}
        </Box>
      </DialogContent>
      <DialogActions sx={{ p: 2.5, gap: 1 }}>
        <Button
          onClick={onDownload}
          variant="outlined"
          sx={{
            borderColor: "var(--blue-500)",
            color: "var(--blue-500)",
            "&:hover": {
              borderColor: "var(--blue-600)",
              bgcolor: "var(--gray-50)",
            },
          }}
        >
          Download QR
        </Button>
        <Button
          onClick={onClose}
          variant="contained"
          sx={{
            bgcolor: "var(--blue-500)",
            "&:hover": { bgcolor: "var(--blue-600)" },
          }}
        >
          Done
        </Button>
      </DialogActions>
    </Dialog>
  );
};
