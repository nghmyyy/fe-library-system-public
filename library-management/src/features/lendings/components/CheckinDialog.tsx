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
  Stack,
  Autocomplete,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  Alert,
} from "@mui/material";
//import QrCodeScannerIcon from "@mui/icons-material/QrCodeScanner";
import { type LendingRecord } from "../type/lending.type";
import { formatDateTimestamp } from "../../../utils";
interface CheckInDialogProps {
  open: boolean;
  onClose: () => void;
  onCheckIn: (barcode: string) => void;
  lendings: LendingRecord[];
}

export const CheckInDialog: React.FC<CheckInDialogProps> = ({
  open,
  onClose,
  onCheckIn,
  lendings,
}) => {
  const [barcode, setBarcode] = useState("");
  const [selectedLending, setSelectedLending] = useState<LendingRecord | null>(
    null
  );

  const handleClose = () => {
    setBarcode("");
    setSelectedLending(null);
    onClose();
  };

  const handleSubmit = () => {
    if (!barcode.trim()) {
      return;
    }
    onCheckIn(barcode.trim());
    handleClose();
  };

  const activeLendings = lendings.filter((l) => l.status === "active");

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Typography variant="h6" fontWeight={600}>
          Check In Book
        </Typography>
      </DialogTitle>
      <DialogContent>
        <Stack spacing={3} sx={{ mt: 1 }}>
          {/* <Alert severity="info">
            Scan the book barcode or select from the list of active lendings
          </Alert>

          <TextField
            fullWidth
            label="Book Barcode"
            value={barcode}
            onChange={(e) => setBarcode(e.target.value)}
            placeholder="Scan or enter barcode"
            autoFocus
            InputProps={{
              endAdornment: <QrCodeScannerIcon color="action" />,
            }}
            onKeyPress={(e) => {
              if (e.key === "Enter") {
                handleSubmit();
              }
            }}
          /> */}

          <Box>
            {/* <Typography variant="subtitle2" gutterBottom>
              Or select from active lendings:
            </Typography> */}
            <Autocomplete
              options={activeLendings}
              getOptionLabel={(option) =>
                `${option.book_title} - ${option.member_name} (${option.book_item_barcode})`
              }
              value={selectedLending}
              onChange={(_, newValue) => {
                setSelectedLending(newValue);
                if (newValue) {
                  setBarcode(newValue.book_item_barcode);
                }
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  placeholder="Search by book title or member name"
                />
              )}
              renderOption={(props, option) => (
                <Box component="li" {...props}>
                  <Stack sx={{ width: "100%" }}>
                    <Typography variant="body2" fontWeight={500}>
                      {option.book_title}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Member: {option.member_name} • Barcode:{" "}
                      {option.book_item_barcode}
                    </Typography>
                  </Stack>
                </Box>
              )}
            />
          </Box>

          {selectedLending && (
            <Box
              sx={{
                p: 2,
                bgcolor: "#f8fafc",
                borderRadius: 2,
                border: "1px solid",
                borderColor: "divider",
              }}
            >
              <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                Selected Lending:
              </Typography>
              <Stack spacing={0.5}>
                <Typography variant="body2">
                  <strong>Book:</strong> {selectedLending.book_title}
                </Typography>
                <Typography variant="body2">
                  <strong>Member:</strong> {selectedLending.member_name}
                </Typography>
                <Typography variant="body2">
                  <strong>Borrowed:</strong>{" "}
                  {formatDateTimestamp(selectedLending.borrowed_date)}
                </Typography>
                <Typography variant="body2">
                  <strong>Due:</strong>{" "}
                  {formatDateTimestamp(selectedLending.due_date)}
                </Typography>
              </Stack>
            </Box>
          )}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ p: 2.5 }}>
        <Button onClick={handleClose} variant="outlined" color="inherit">
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={!barcode.trim()}
          sx={{
            bgcolor: "#4a6fa5",
            "&:hover": { bgcolor: "#3a5a91" },
          }}
        >
          Check In
        </Button>
      </DialogActions>
    </Dialog>
  );
};
