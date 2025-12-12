import {
  Paper,
  Stack,
  Box,
  Typography,
  Chip,
  Divider,
  Alert,
  Button,
  IconButton,
  Menu,
  MenuItem,
  Avatar,
  alpha,
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import QrCodeIcon from "@mui/icons-material/QrCode";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import PersonIcon from "@mui/icons-material/Person";
import BookIcon from "@mui/icons-material/Book";
import { type LendingRequest } from "../type/lending.type";
import { formatDateTimestamp } from "../../../utils";
import { useState } from "react";
import { EUserRole } from "../../../constants/enum";

interface LendingRequestCardProps {
  request: LendingRequest;
  userRole?: EUserRole;
  onViewQR?: (requestId: string) => void;
  onApprove?: (requestId: string) => void;
  onReject?: (requestId: string) => void;
  onCancel?: (requestId: string) => void;
  showActions?: boolean;
  showMemberInfo?: boolean;
}

const getStatusConfig = (status: string) => {
  switch (status) {
    case "completed":
      return {
        color: "success" as const,
        bg: "#dcfce7",
        border: "#86efac",
        text: "#166534",
      };
    case "pending":
      return {
        color: "warning" as const,
        bg: "#fef3c7",
        border: "#fcd34d",
        text: "#92400e",
      };
    case "expired":
      return {
        color: "error" as const,
        bg: "#fee2e2",
        border: "#fca5a5",
        text: "#991b1b",
      };
    case "cancelled":
      return {
        color: "default" as const,
        bg: "#f1f5f9",
        border: "#cbd5e1",
        text: "#475569",
      };
    default:
      return {
        color: "default" as const,
        bg: "#f1f5f9",
        border: "#cbd5e1",
        text: "#475569",
      };
  }
};

export const LendingRequestCard: React.FC<LendingRequestCardProps> = ({
  request,
  userRole,
  onViewQR,
  onApprove,
  onReject,
  onCancel,
  showActions = true,
  showMemberInfo = false,
}) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleAction = (action: () => void) => {
    action();
    handleMenuClose();
  };

  const statusConfig = getStatusConfig(request.status);

  // Determine which actions are available
  const canViewQR = request.status === "pending" && onViewQR;
  const canApprove =
    request.status === "pending" &&
    (userRole === EUserRole.LIBRARIAN || userRole === EUserRole.ADMIN) &&
    onApprove;
  const canReject =
    request.status === "pending" &&
    (userRole === EUserRole.LIBRARIAN || userRole === EUserRole.ADMIN) &&
    onReject;
  const canCancel =
    request.status === "pending" && userRole === EUserRole.MEMBER && onCancel;

  const hasActions = canViewQR || canApprove || canReject || canCancel;

  return (
    <Paper
      elevation={0}
      sx={{
        position: "relative",
        overflow: "hidden",
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 3,
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        "&:hover": {
          borderColor: "primary.main",
          boxShadow: "0 8px 24px rgba(102, 126, 234, 0.15)",
          transform: "translateY(-2px)",
        },
        "&::before": {
          content: '""',
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "4px",
          background: `linear-gradient(90deg, ${statusConfig.border}, ${alpha(
            statusConfig.border,
            0.5
          )})`,
        },
      }}
    >
      <Box sx={{ p: 3 }}>
        {/* Header */}
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="flex-start"
          mb={2}
        >
          <Stack direction="row" spacing={2} alignItems="center" flex={1}>
            <Avatar
              sx={{
                width: 48,
                height: 48,
                bgcolor: alpha(statusConfig.border, 0.2),
                color: statusConfig.text,
              }}
            >
              <BookIcon />
            </Avatar>
            <Box
              sx={{
                display: "flex",
                flexDirection: "row",
                justifyContent: "space-between",
                gap: "10px",
                alignItems: "center",
              }}
            >
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ fontSize: "0.75rem", mb: 0.5 }}
              >
                Request ID
              </Typography>
              <Typography
                variant="h6"
                fontWeight={700}
                sx={{
                  fontFamily: "monospace",
                  fontSize: "0.95rem",
                  letterSpacing: "0.5px",
                  color: "primary.main",
                }}
              >
                {request.id}
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" spacing={1} alignItems="center">
            <Chip
              label={request.status.toUpperCase()}
              sx={{
                fontWeight: 700,
                fontSize: "0.7rem",
                letterSpacing: "0.5px",
                bgcolor: statusConfig.bg,
                color: statusConfig.text,
                border: `1px solid ${statusConfig.border}`,
                px: 1,
              }}
            />
            {showActions && hasActions && (
              <IconButton
                size="small"
                onClick={handleMenuClick}
                sx={{
                  bgcolor: "background.paper",
                  border: "1px solid",
                  borderColor: "divider",
                  "&:hover": { bgcolor: "action.hover" },
                }}
              >
                <MoreVertIcon fontSize="small" />
              </IconButton>
            )}
          </Stack>
        </Stack>

        {/* Member Info */}
        {showMemberInfo && request.member_name && (
          <Paper
            elevation={0}
            sx={{
              p: 2,
              mb: 2,
              bgcolor: alpha("#667eea", 0.05),
              border: "1px solid",
              borderColor: alpha("#667eea", 0.1),
              borderRadius: 2,
            }}
          >
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="flex-start"
              spacing={2}
            >
              {/* LEFT: Member Info */}
              <Stack direction="row" spacing={1.5} alignItems="center" flex={1}>
                <PersonIcon sx={{ color: "primary.main", fontSize: 20 }} />
                <Box sx={{ textAlign: "left", pl: "10px" }}>
                  <Typography variant="body2" fontWeight={600}>
                    {request.member_name}
                  </Typography>

                  {request.member_email && (
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ fontSize: "0.7rem" }}
                    >
                      {request.member_email}
                    </Typography>
                  )}
                </Box>
              </Stack>

              {/* RIGHT: Time Info (align left INSIDE, but positioned right externally) */}
              <Stack spacing={0.6} sx={{ minWidth: 160 }}>
                {/* Created */}
                <Stack direction="row" spacing={0.5} alignItems="center">
                  <AccessTimeIcon
                    sx={{ fontSize: 16, color: "text.secondary" }}
                  />
                  <Typography variant="caption" color="text.secondary">
                    Created:{" "}
                    <strong>{formatDateTimestamp(request.created_at)}</strong>
                  </Typography>
                </Stack>

                {/* Expires */}
                {request.expires_at && (
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <AccessTimeIcon
                      sx={{ fontSize: 16, color: "warning.main" }}
                    />
                    <Typography variant="caption" color="text.secondary">
                      Expires:{" "}
                      <strong>{formatDateTimestamp(request.expires_at)}</strong>
                    </Typography>
                  </Stack>
                )}

                {/* Completed */}
                {request.completed_at && (
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <CheckCircleIcon
                      sx={{ fontSize: 16, color: "success.main" }}
                    />
                    <Typography variant="caption" color="text.secondary">
                      Completed:{" "}
                      <strong>
                        {formatDateTimestamp(request.completed_at)}
                      </strong>
                    </Typography>
                  </Stack>
                )}
              </Stack>
            </Stack>
          </Paper>
        )}

        <Divider sx={{ my: 2 }} />

        {/* Books Section */}
        <Box>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            mb={1.5}
          >
            <Typography
              variant="subtitle2"
              fontWeight={700}
              color="text.primary"
            >
              Books
            </Typography>
            <Chip
              label={`${request.items?.length || 0} items`}
              size="small"
              sx={{
                height: 22,
                fontSize: "0.7rem",
                fontWeight: 600,
                bgcolor: alpha("#667eea", 0.1),
                color: "primary.main",
              }}
            />
          </Stack>

          {request.items_details && request.items_details.length > 0 ? (
            <Stack spacing={1}>
              {request.items_details.map((item, index) => (
                <Paper
                  key={item.barcode}
                  elevation={0}
                  sx={{
                    p: 1.5,
                    bgcolor: alpha("#f8fafc", 0.5),
                    border: "1px solid",
                    borderColor: "divider",
                    borderRadius: 1.5,
                    transition: "all 0.2s",
                    "&:hover": {
                      bgcolor: alpha("#667eea", 0.05),
                      borderColor: alpha("#667eea", 0.3),
                    },
                  }}
                >
                  <Stack spacing={1.5}>
                    {/* Book Number + Barcode */}
                    <Box
                      display="flex"
                      justifyContent="space-between"
                      alignItems="center"
                    >
                      <Box
                        display="flex"
                        justifyContent="space-between"
                        sx={{ gap: "20px" }}
                        alignItems="center"
                      >
                        <Chip
                          label={`#${index + 1}`}
                          size="small"
                          color="primary"
                          variant="outlined"
                        />
                        <Box>
                          <Typography
                            variant="subtitle2"
                            fontWeight={600}
                            sx={{ textAlign: "left" }}
                          >
                            {item.title}
                          </Typography>

                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ textAlign: "left" }}
                          >
                            {item.author}
                          </Typography>
                        </Box>
                      </Box>

                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{
                          fontFamily: "monospace",
                          fontSize: "0.75rem",
                        }}
                      >
                        {item.barcode}
                      </Typography>
                    </Box>

                    {/* Title + Author */}
                  </Stack>
                </Paper>
              ))}
            </Stack>
          ) : (
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{
                textAlign: "center",
                py: 2,
                fontStyle: "italic",
              }}
            >
              {request.items?.length || 0} book(s) reserved
            </Typography>
          )}
        </Box>

        {/* Alerts */}
        {request.status === "pending" && userRole === EUserRole.MEMBER && (
          <Alert
            severity="info"
            icon={<QrCodeIcon />}
            sx={{
              mt: 2,
              borderRadius: 2,
              "& .MuiAlert-message": { fontSize: "0.8rem" },
            }}
          >
            Please show your QR code to the librarian to complete this request.
          </Alert>
        )}

        {request.status === "pending" &&
          (userRole === EUserRole.LIBRARIAN ||
            userRole === EUserRole.ADMIN) && (
            <Alert
              severity="warning"
              sx={{
                mt: 2,
                borderRadius: 2,
                "& .MuiAlert-message": { fontSize: "0.8rem" },
              }}
            >
              This request is waiting for approval. Please review and take
              action.
            </Alert>
          )}

        {/* Action Buttons */}
        {showActions && hasActions && (
          <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
            {canViewQR && (
              <Button
                size="small"
                variant="outlined"
                startIcon={<QrCodeIcon />}
                onClick={() => onViewQR(request.id)}
                sx={{
                  flex: 1,
                  borderRadius: 2,
                  textTransform: "none",
                  fontWeight: 600,
                  py: 1,
                }}
              >
                View QR
              </Button>
            )}
            {canApprove && (
              <Button
                size="small"
                variant="contained"
                color="success"
                startIcon={<CheckCircleIcon />}
                onClick={() => onApprove(request.id)}
                sx={{
                  flex: 1,
                  borderRadius: 2,
                  textTransform: "none",
                  fontWeight: 600,
                  py: 1,
                  boxShadow: "0 2px 8px rgba(34, 197, 94, 0.25)",
                  "&:hover": {
                    boxShadow: "0 4px 12px rgba(34, 197, 94, 0.35)",
                  },
                }}
              >
                Approve
              </Button>
            )}
            {canReject && (
              <Button
                size="small"
                variant="outlined"
                color="error"
                startIcon={<CancelIcon />}
                onClick={() => onReject(request.id)}
                sx={{
                  flex: 1,
                  borderRadius: 2,
                  textTransform: "none",
                  fontWeight: 600,
                  py: 1,
                }}
              >
                Reject
              </Button>
            )}
            {canCancel && (
              <Button
                size="small"
                variant="outlined"
                color="warning"
                startIcon={<CancelIcon />}
                onClick={() => onCancel(request.id)}
                sx={{
                  flex: 1,
                  borderRadius: 2,
                  textTransform: "none",
                  fontWeight: 600,
                  py: 1,
                }}
              >
                Cancel
              </Button>
            )}
          </Stack>
        )}
      </Box>

      {/* More Actions Menu */}
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleMenuClose}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "right",
        }}
        PaperProps={{
          sx: {
            borderRadius: 2,
            minWidth: 180,
            boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
          },
        }}
      >
        {canViewQR && (
          <MenuItem
            onClick={() => handleAction(() => onViewQR(request.id))}
            sx={{ py: 1.5 }}
          >
            <QrCodeIcon fontSize="small" sx={{ mr: 1.5 }} />
            <Typography variant="body2">View QR Code</Typography>
          </MenuItem>
        )}
        {canApprove && (
          <MenuItem
            onClick={() => handleAction(() => onApprove(request.id))}
            sx={{ py: 1.5 }}
          >
            <CheckCircleIcon
              fontSize="small"
              sx={{ mr: 1.5 }}
              color="success"
            />
            <Typography variant="body2">Approve Request</Typography>
          </MenuItem>
        )}
        {canReject && (
          <MenuItem
            onClick={() => handleAction(() => onReject(request.id))}
            sx={{ py: 1.5 }}
          >
            <CancelIcon fontSize="small" sx={{ mr: 1.5 }} color="error" />
            <Typography variant="body2">Reject Request</Typography>
          </MenuItem>
        )}
        {canCancel && (
          <MenuItem
            onClick={() => handleAction(() => onCancel(request.id))}
            sx={{ py: 1.5 }}
          >
            <CancelIcon fontSize="small" sx={{ mr: 1.5 }} color="warning" />
            <Typography variant="body2">Cancel Request</Typography>
          </MenuItem>
        )}
      </Menu>
    </Paper>
  );
};
