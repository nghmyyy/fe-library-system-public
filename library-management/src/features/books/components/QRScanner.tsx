import React, { useState, useRef, useEffect } from "react";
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
  CircularProgress,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import CameraAltIcon from "@mui/icons-material/CameraAlt";
import PhotoLibraryIcon from "@mui/icons-material/PhotoLibrary";
import { Html5Qrcode, Html5QrcodeScannerState } from "html5-qrcode";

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
  const [isInitializing, setIsInitializing] = useState(false);
  const html5QrCodeRef = useRef<Html5Qrcode | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const hasScannedRef = useRef(false);

  // Cleanup khi component unmount hoặc dialog đóng
  useEffect(() => {
    if (!open) {
      cleanupScanner();
    }
    return () => {
      cleanupScanner();
    };
  }, [open]);

  const cleanupScanner = async () => {
    if (html5QrCodeRef.current) {
      try {
        const state = html5QrCodeRef.current.getState();
        if (state === Html5QrcodeScannerState.SCANNING) {
          await html5QrCodeRef.current.stop();
        }
        html5QrCodeRef.current.clear();
      } catch (err) {
        console.error("Error cleaning up scanner:", err);
      }
      html5QrCodeRef.current = null;
    }
    setIsScanning(false);
    setIsInitializing(false);
    setScanMode(null);
    setError("");
    hasScannedRef.current = false;
  };

  const handleStartCamera = async () => {
    try {
      setError("");
      setIsInitializing(true);
      setScanMode("camera");

      // Đợi DOM render
      await new Promise((resolve) => setTimeout(resolve, 100));

      // Kiểm tra element tồn tại
      const readerElement = document.getElementById("qr-reader");
      if (!readerElement) {
        throw new Error("QR reader element not found");
      }

      // Khởi tạo scanner
      const html5QrCode = new Html5Qrcode("qr-reader");
      html5QrCodeRef.current = html5QrCode;

      // Bắt đầu quét
      await html5QrCode.start(
        { facingMode: "environment" }, // Sử dụng camera sau
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1.0,
        },
        (decodedText) => {
          // Tránh quét nhiều lần
          if (!hasScannedRef.current) {
            hasScannedRef.current = true;
            handleScanSuccess(decodedText);
          }
        },
        (errorMessage) => {
          // Chỉ log lỗi quan trọng, bỏ qua lỗi "NotFoundException" (chưa tìm thấy QR)
          if (
            !errorMessage.includes("NotFoundException") &&
            !errorMessage.includes("No MultiFormat Readers")
          ) {
            console.error("QR scanning error:", errorMessage);
          }
        }
      );

      setIsScanning(true);
      setIsInitializing(false);
    } catch (err) {
      console.error("Camera error:", err);
      setIsScanning(false);
      setIsInitializing(false);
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
      setIsInitializing(true);
      setScanMode("file");

      const html5QrCode = new Html5Qrcode("qr-reader");
      const decodedText = await html5QrCode.scanFile(file, true);

      setIsInitializing(false);
      handleScanSuccess(decodedText);
    } catch (err) {
      console.error("File scan error:", err);
      setIsInitializing(false);
      setScanMode(null);
    }

    // Reset input để có thể chọn cùng file lần sau
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleScanSuccess = async (decodedText: string) => {
    console.log("QR Code scanned successfully:", decodedText);

    // Dừng scanner trước khi gọi callback
    await cleanupScanner();

    // Gọi callback với request_id
    onScanSuccess(decodedText);

    // Đóng dialog
    onClose();
  };

  const handleClose = async () => {
    await cleanupScanner();
    onClose();
  };

  return (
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

        {isInitializing && (
          <Box sx={{ textAlign: "center", py: 4 }}>
            <CircularProgress />
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
              Đang khởi động camera...
            </Typography>
          </Box>
        )}

        {!scanMode && !isInitializing && (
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
                bgcolor: "var(--blue-500)",
                "&:hover": { bgcolor: "var(--blue-600)" },
              }}
            >
              Quét bằng Camera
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
                borderColor: "var(--blue-500)",
                color: "var(--blue-500)",
                "&:hover": {
                  borderColor: "var(--blue-600)",
                  bgcolor: "var(--info-light)",
                },
              }}
            >
              Select an image from the library.
            </Button>
          </Stack>
        )}

        <Box
          id="qr-reader"
          sx={{
            width: "100%",
            minHeight: scanMode === "camera" ? 300 : 0,
            display:
              scanMode === "camera" && !isInitializing ? "block" : "none",
            "& video": {
              width: "100%",
              borderRadius: 2,
            },
          }}
        />

        {isScanning && (
          <Box sx={{ mt: 2 }}>
            <Alert severity="info">
              Point your camera at the QR code to scan it. The QR code will be
              automatically recognized.
            </Alert>
          </Box>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          style={{ display: "none" }}
          onChange={handleFileChange}
        />
      </DialogContent>

      {scanMode === "camera" && !isInitializing && (
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={handleClose} variant="outlined" fullWidth>
            Close
          </Button>
        </DialogActions>
      )}
    </Dialog>
  );
};
