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
export const Dashboard = () => {
  const [openQRScan, setOpenQRScan] = useState(false);
  const handleQRClick = () => {
    setOpenQRScan(true);
  };

  const handleQRScanSuccess = (decodedText: string) => {
    console.log("QR Code scanned:", decodedText);
    // Xử lý kết quả QR code ở đây
    // Ví dụ: navigate, search, etc.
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
    </Box>
  );
};
