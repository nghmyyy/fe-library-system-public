import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Alert,
  Typography,
  List,
  ListItem,
  ListItemText,
  Box,
  Divider,
} from "@mui/material";

interface ConfirmLendingDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  cartItems: Array<{ id: string | number; title: string; author: string }>;
}

export const ConfirmLendingDialog: React.FC<ConfirmLendingDialogProps> = ({
  open,
  onClose,
  onConfirm,
  cartItems,
}) => {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Typography variant="h6" fontWeight={600}>
          Confirm Lending Request
        </Typography>
      </DialogTitle>
      <DialogContent>
        <Alert severity="info" sx={{ mb: 2 }}>
          You are about to create a lending request for {cartItems.length}{" "}
          book(s). After confirmation, you will receive a QR code to show at the
          library counter.
        </Alert>

        <Typography variant="subtitle2" fontWeight={600} gutterBottom>
          Books in your cart:
        </Typography>
        <List>
          {cartItems.map((book, index) => (
            <Box key={book.id}>
              <ListItem sx={{ px: 0 }}>
                <ListItemText
                  primary={book.title}
                  secondary={`by ${book.author}`}
                />
              </ListItem>
              {index < cartItems.length - 1 && <Divider />}
            </Box>
          ))}
        </List>
      </DialogContent>
      <DialogActions sx={{ p: 2.5 }}>
        <Button onClick={onClose} variant="outlined" color="inherit">
          Cancel
        </Button>
        <Button
          onClick={onConfirm}
          variant="contained"
          sx={{
            bgcolor: "var(--blue-500)",
            "&:hover": { bgcolor: "var(--blue-600)" },
          }}
        >
          Confirm Request
        </Button>
      </DialogActions>
    </Dialog>
  );
};
