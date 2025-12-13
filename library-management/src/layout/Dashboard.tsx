import {
  Box,
  Typography,
  Paper,
  Stack,
  Container,
  Button,
} from "@mui/material";
import { ListBook } from "../features/books/components/ListBook";
import { EUserRole } from "../constants/enum";
import QrCodeScannerIcon from "@mui/icons-material/QrCodeScanner";
import { useState } from "react";
import { QRScanner } from "../features/books/components/QRScanner";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  clearCreatedRequest,
  fetchLendingRequestById,
  confirmLendingRequest,
  clearCurrentRequest,
} from "../features/lendings/slice/lendingSlice";
import { LendingRequestDialog } from "../features/lendings/components/LendingRequestDialog";
export const Dashboard = () => {
  const dispatch = useAppDispatch();
  const currentRequest = useAppSelector((s) => s.lendings.currentRequest);
  const [openQRScan, setOpenQRScan] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const handleQRClick = () => {
    setOpenQRScan(true);
  };

  const handleQRScanSuccess = async (decodedText: string) => {
    console.log("QR Code scanned:", decodedText);
    setOpenDialog(false);

    try {
      const requestId = decodedText.trim();
      await dispatch(fetchLendingRequestById(requestId)).unwrap();
      setOpenDialog(true);
    } catch (err) {
      console.log(err);
    }
  };

  const handleConfirmLending = async (requestId: string) => {
    try {
      await dispatch(confirmLendingRequest(requestId)).unwrap();
      setOpenDialog(false);
      dispatch(clearCurrentRequest());
    } catch (err) {
      console.log(err);
    }
  };

  const handleDialogClose = () => {
    setOpenDialog(false);
    dispatch(clearCreatedRequest());
  };
  return (
    <Box>
      <Container maxWidth="lg">
        <Paper
          elevation={0}
          sx={{
            color: "white",
            p: 4,
            borderRadius: 3,
            mb: 4,
            my: 2,
            boxShadow: "0 4px 20px rgba(102, 126, 234, 0.15)",
            position: "relative",
            overflow: "hidden",
            "&::before": {
              content: '""',
              position: "absolute",
              top: "-50%",
              right: "-10%",
              width: "600px",
              height: "600px",
              background:
                "radial-gradient(circle, rgba(255, 255, 255, 0.1) 0%, transparent 70%)",
              borderRadius: "50%",
            },
            "&::after": {
              content: '""',
              position: "absolute",
              bottom: "-30%",
              left: "-5%",
              width: "400px",
              height: "400px",
              background:
                "radial-gradient(circle, rgba(255, 255, 255, 0.08) 0%, transparent 70%)",
              borderRadius: "50%",
            },
          }}
        >
          <Stack direction="row" alignItems="center" spacing={2} mb={2}>
            <Box>
              <Typography
                variant="h3"
                sx={{
                  fontWeight: 800,
                  letterSpacing: "-0.5px",
                }}
              >
                📚 Explore world knowledge
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  opacity: 0.95,
                  fontSize: "1.1rem",
                  mt: 0.5,
                }}
              >
                Many books are waiting for you to discover
              </Typography>
            </Box>
          </Stack>
        </Paper>
      </Container>

      <ListBook
        userRole={EUserRole.MEMBER}
        showFilters={true}
        itemsPerPage={12}
        containerMaxWidth={"lg"}
      />

      <Button
        sx={{
          position: "fixed",
          bottom: 24,
          right: 24,
          zIndex: 9999,
          width: 80,
          height: 80,
          borderRadius: "100%",
        }}
        variant="contained"
        onClick={() => handleQRClick()}
      >
        <QrCodeScannerIcon fontSize="large" />
      </Button>

      <QRScanner
        open={openQRScan}
        onClose={() => setOpenQRScan(false)}
        onScanSuccess={handleQRScanSuccess}
      />

      <LendingRequestDialog
        open={openDialog}
        onClose={handleDialogClose}
        requestData={currentRequest}
        onConfirm={handleConfirmLending}
      />
    </Box>
  );
};
