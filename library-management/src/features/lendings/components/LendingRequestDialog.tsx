import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Divider,
  Stack,
  Chip,
  Paper,
  CircularProgress,
  Alert,
} from "@mui/material";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import BookIcon from "@mui/icons-material/Book";
import PersonIcon from "@mui/icons-material/Person";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import { type LendingItem } from "../type/lending.type";
import { ELendingStatus } from "../../../constants/enum";
import { formatDateTimestamp } from "../../../utils";

interface LendingRequestDialogProps {
  open: boolean;
  onClose: () => void;
  requestData: {
    request_id: string;
    member_id: string | number;
    member_name?: string;
    member_email?: string;
    items: LendingItem[];
    status: ELendingStatus;
    created_at?: Date;
    expires_at?: Date;
  } | null;
  loading?: boolean;
  error?: string | null;
  onConfirm?: (requestId: string) => void;
}

export const LendingRequestDialog = ({
  open,
  onClose,
  requestData,
  loading = false,
  error = null,
  onConfirm,
}: LendingRequestDialogProps) => {
  const getStatusColor = (status: ELendingStatus) => {
    switch (status) {
      case "pending":
        return "warning";
      case "completed":
        return "success";
      case "expired":
        return "error";
      case "cancelled":
        return "default";
      default:
        return "default";
    }
  };

  const handleConfirm = () => {
    if (requestData && onConfirm) {
      onConfirm(requestData.request_id);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
        },
      }}
    >
      <DialogTitle
        sx={{
          pb: 1,
          background:
            "linear-gradient(135deg, var(--blue-500) 0%, var(--gradient-purple-end) 100%)",
          color: "white",
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1}>
          <BookIcon />
          <Typography variant="h6" component="span">
            Lending Request Infomation
          </Typography>
        </Stack>
      </DialogTitle>

      <DialogContent sx={{ mt: 2 }}>
        {loading && (
          <Box display="flex" justifyContent="center" py={4}>
            <CircularProgress />
          </Box>
        )}

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {!loading && !error && requestData && (
          <Stack spacing={3}>
            {/* Request Info */}
            <Paper
              elevation={0}
              sx={{
                p: 2,
                bgcolor: "grey.50",
                borderRadius: 2,
              }}
            >
              <Stack spacing={2}>
                <Box
                  display="flex"
                  justifyContent="space-between"
                  alignItems="center"
                >
                  <Typography variant="body2" color="text.secondary">
                    Request ID: <strong>{requestData.request_id}</strong>
                  </Typography>
                  <Chip
                    label={requestData.status}
                    color={getStatusColor(requestData.status)}
                    size="small"
                  />
                </Box>

                <Divider />

                {/* Member Info */}
                <Stack spacing={1}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <PersonIcon fontSize="small" color="action" />
                    <Typography variant="body2">
                      <strong>Member</strong> {requestData.member_name}
                      {`ID: ${requestData.member_id}`}
                    </Typography>
                  </Stack>
                  {requestData.member_email && (
                    <Typography variant="body2" color="text.secondary" pl={4}>
                      Email: {requestData.member_email}
                    </Typography>
                  )}
                </Stack>

                {/* Date Info */}
                {requestData.created_at && (
                  <Stack direction="row" spacing={1} alignItems="center">
                    <CalendarTodayIcon fontSize="small" color="action" />
                    <Typography variant="body2">
                      <strong>Created Date:</strong>{" "}
                      {formatDateTimestamp(requestData.created_at)}
                    </Typography>
                  </Stack>
                )}
                {requestData.expires_at && (
                  <Stack direction="row" spacing={1} alignItems="center">
                    <CalendarTodayIcon fontSize="small" color="action" />
                    <Typography variant="body2">
                      <strong>Expired Date:</strong>{" "}
                      {formatDateTimestamp(requestData.expires_at)}
                    </Typography>
                  </Stack>
                )}
              </Stack>
            </Paper>

            {/* Books List */}
            <Box>
              <Typography variant="subtitle1" fontWeight={600} mb={2}>
                Book List ({requestData.items.length})
              </Typography>
              <Stack spacing={2}>
                {requestData.items.map((item, index) => (
                  <Paper
                    key={item.barcode}
                    elevation={1}
                    sx={{
                      p: 2,
                      borderRadius: 2,
                      border: "1px solid",
                      borderColor: "divider",
                      transition: "all 0.2s",
                      "&:hover": {
                        borderColor: "primary.main",
                        boxShadow: 2,
                      },
                    }}
                  >
                    <Stack spacing={1.5}>
                      {/* Book Number */}
                      <Box
                        display="flex"
                        justifyContent="space-between"
                        alignItems="center"
                      >
                        <Chip
                          label={`#${index + 1}`}
                          size="small"
                          color="primary"
                          variant="outlined"
                        />
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ fontFamily: "monospace" }}
                        >
                          {item.barcode}
                        </Typography>
                      </Box>

                      {/* Title & Author */}
                      <Box>
                        <Typography variant="subtitle2" fontWeight={600}>
                          {item.title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {item.author}
                        </Typography>
                      </Box>

                      {/* Location */}
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1,
                          p: 1.5,
                          bgcolor: "success.50",
                          borderRadius: 1,
                          border: "1px solid",
                          borderColor: "success.200",
                        }}
                      >
                        <LocationOnIcon
                          sx={{ color: "success.main", fontSize: 20 }}
                        />
                        <Box flex={1}>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            display="block"
                          >
                            Location
                          </Typography>
                          <Typography
                            variant="body2"
                            fontWeight={600}
                            color="success.dark"
                          >
                            {item.location}
                          </Typography>
                        </Box>
                        {item.call_number && (
                          <Box>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                              display="block"
                            >
                              Call Number
                            </Typography>
                            <Typography
                              variant="body2"
                              fontWeight={600}
                              color="success.dark"
                            >
                              {item.call_number}
                            </Typography>
                          </Box>
                        )}
                      </Box>
                    </Stack>
                  </Paper>
                ))}
              </Stack>
            </Box>
          </Stack>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} variant="outlined">
          Close
        </Button>
        {requestData?.status === "pending" && onConfirm && (
          <Button
            onClick={handleConfirm}
            variant="contained"
            disabled={loading}
          >
            Confirm
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};
