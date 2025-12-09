import React, { useState, useRef } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Stack,
  Box,
  Typography,
  Alert,
  IconButton,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import CameraAltIcon from "@mui/icons-material/CameraAlt";
import PhotoLibraryIcon from "@mui/icons-material/PhotoLibrary";
import { Html5Qrcode } from "html5-qrcode";

interface QRScannerProps {
  open: boolean;
  onClose: () => void;
  onScanSuccess: (decodedText: string) => void;
}

export const QRScanner: React.FC<QRScannerProps> = ({
  open,
  onClose,
  onScanSuccess,
}) => {
  const [scanMode, setScanMode] = useState<"camera" | "file" | null>(null);
  const [error, setError] = useState<string>("");
  const [isScanning, setIsScanning] = useState(false);
  const html5QrCodeRef = useRef<Html5Qrcode | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleStartCamera = async () => {
    try {
      setError("");
      setScanMode("camera");
      setIsScanning(true);

      const html5QrCode = new Html5Qrcode("qr-reader");
      html5QrCodeRef.current = html5QrCode;

      await html5QrCode.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        (decodedText) => {
          handleScanSuccess(decodedText);
        },
        (errorMessage) => {
          console.error("QR Code scanning error:", errorMessage);
        }
      );
    } catch (err) {
      console.log(err);
      setError("Camera cannot be accessed. Please check access rights.");
      setIsScanning(false);
      setScanMode(null);
    }
  };

  const handleFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setError("");
      setScanMode("file");

      const html5QrCode = new Html5Qrcode("qr-reader");
      const decodedText = await html5QrCode.scanFile(file, true);
      handleScanSuccess(decodedText);
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (err) {
      setError("QR code not found in image. Please try another image.");
    }
  };

  const handleScanSuccess = async (decodedText: string) => {
    onScanSuccess(decodedText);
    await handleClose();
  };

  const handleClose = async () => {
    if (html5QrCodeRef.current && isScanning) {
      try {
        await html5QrCodeRef.current.stop();
      } catch (err) {
        console.error("Error stopping scanner:", err);
      }
    }
    setIsScanning(false);
    setScanMode(null);
    setError("");
    onClose();
  };

  return (
    <>
      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
          },
        }}
      >
        <DialogTitle>
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
          >
            <Typography variant="h6" fontWeight={600}>
              Quét mã QR
            </Typography>
            <IconButton onClick={handleClose} size="small">
              <CloseIcon />
            </IconButton>
          </Stack>
        </DialogTitle>

        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          {!scanMode && (
            <Stack spacing={2} sx={{ py: 2 }}>
              <Button
                variant="contained"
                size="large"
                startIcon={<CameraAltIcon />}
                onClick={handleStartCamera}
                fullWidth
                sx={{
                  py: 2,
                  borderRadius: 2,
                }}
              >
                Scanning by Camera
              </Button>

              <Button
                variant="outlined"
                size="large"
                startIcon={<PhotoLibraryIcon />}
                onClick={handleFileSelect}
                fullWidth
                sx={{
                  py: 2,
                  borderRadius: 2,
                }}
              >
                Choose image from library
              </Button>
            </Stack>
          )}

          <Box
            id="qr-reader"
            sx={{
              width: "100%",
              "& video": {
                width: "100%",
                borderRadius: 2,
              },
            }}
          />

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            style={{ display: "none" }}
            onChange={handleFileChange}
          />
        </DialogContent>

        {scanMode === "camera" && (
          <DialogActions>
            <Button onClick={handleClose} variant="outlined">
              Close
            </Button>
          </DialogActions>
        )}
      </Dialog>
    </>
  );
};
