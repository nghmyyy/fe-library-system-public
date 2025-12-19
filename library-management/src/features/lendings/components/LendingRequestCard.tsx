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
        bg: "var(--success-light)",
        border: "#10b981", // var(--success)
        text: "var(--success-dark)",
      };
    case "pending":
      return {
        color: "warning" as const,
        bg: "var(--warning-light)",
        border: "#f59e0b", // var(--warning)
        text: "var(--warning-dark)",
      };
    case "expired":
      return {
        color: "error" as const,
        bg: "var(--error-light)",
        border: "#ef4444", // var(--error)
        text: "var(--error-dark)",
      };
    case "cancelled":
      return {
        color: "default" as const,
        bg: "var(--gray-100)",
        border: "#94a3b8", // var(--gray-400)
        text: "var(--text-secondary)",
      };
    default:
      return {
        color: "default" as const,
        bg: "var(--gray-100)",
        border: "#94a3b8", // var(--gray-400)
        text: "var(--text-secondary)",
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
        border: "1px solid var(--border-light)",
        borderRadius: 3,
        bgcolor: "var(--surface)",
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        "&:hover": {
          borderColor: "var(--primary)",
          boxShadow: "var(--shadow-xl)",
          transform: "translateY(-2px)",
        },
        "&::before": {
          content: '""',
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "4px",
          background: `linear-gradient(90deg, ${statusConfig.border}, ${statusConfig.border}80)`,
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
                bgcolor: statusConfig.bg,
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
                sx={{
                  fontSize: "0.75rem",
                  mb: 0.5,
                  color: "var(--text-secondary)",
                }}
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
                  color: "var(--primary)",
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
                  bgcolor: "var(--surface)",
                  border: "1px solid var(--border-light)",
                  "&:hover": {
                    bgcolor: "var(--surface-hover)",
                  },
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
              bgcolor: "var(--primary-lightest)",
              border: "1px solid var(--primary-lighter)",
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
                <PersonIcon sx={{ color: "var(--primary)", fontSize: 20 }} />
                <Box sx={{ textAlign: "left", pl: "10px" }}>
                  <Typography
                    variant="body2"
                    fontWeight={600}
                    sx={{ color: "var(--text-primary)" }}
                  >
                    {request.member_name}
                  </Typography>

                  {request.member_email && (
                    <Typography
                      variant="caption"
                      sx={{
                        fontSize: "0.7rem",
                        color: "var(--text-secondary)",
                      }}
                    >
                      {request.member_email}
                    </Typography>
                  )}
                </Box>
              </Stack>

              {/* RIGHT: Time Info */}
              <Stack spacing={0.6} sx={{ minWidth: 160 }}>
                {/* Created */}
                <Stack direction="row" spacing={0.5} alignItems="center">
                  <AccessTimeIcon
                    sx={{ fontSize: 16, color: "var(--text-muted)" }}
                  />
                  <Typography
                    variant="caption"
                    sx={{ color: "var(--text-secondary)" }}
                  >
                    Created:{" "}
                    <strong>{formatDateTimestamp(request.created_at)}</strong>
                  </Typography>
                </Stack>

                {/* Expires */}
                {request.expires_at && (
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <AccessTimeIcon
                      sx={{ fontSize: 16, color: "var(--warning)" }}
                    />
                    <Typography
                      variant="caption"
                      sx={{ color: "var(--text-secondary)" }}
                    >
                      Expires:{" "}
                      <strong>{formatDateTimestamp(request.expires_at)}</strong>
                    </Typography>
                  </Stack>
                )}

                {/* Completed */}
                {request.completed_at && (
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <CheckCircleIcon
                      sx={{ fontSize: 16, color: "var(--success)" }}
                    />
                    <Typography
                      variant="caption"
                      sx={{ color: "var(--text-secondary)" }}
                    >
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

        <Divider sx={{ my: 2, borderColor: "var(--border-light)" }} />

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
              sx={{ color: "var(--text-primary)" }}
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
                bgcolor: "var(--primary-lightest)",
                color: "var(--primary)",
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
                    bgcolor: "var(--bg-muted)",
                    border: "1px solid var(--border-light)",
                    borderRadius: 1.5,
                    transition: "all 0.2s",
                    "&:hover": {
                      bgcolor: "var(--primary-lightest)",
                      borderColor: "var(--primary-lighter)",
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
                          sx={{
                            bgcolor: "var(--primary)",
                            color: "var(--text-inverse)",
                            fontWeight: 600,
                          }}
                        />
                        <Box>
                          <Typography
                            variant="subtitle2"
                            fontWeight={600}
                            sx={{
                              textAlign: "left",
                              color: "var(--text-primary)",
                            }}
                          >
                            {item.title}
                          </Typography>

                          <Typography
                            variant="body2"
                            sx={{
                              textAlign: "left",
                              color: "var(--text-secondary)",
                            }}
                          >
                            {item.author}
                          </Typography>
                        </Box>
                      </Box>

                      <Typography
                        variant="caption"
                        sx={{
                          fontFamily: "monospace",
                          fontSize: "0.75rem",
                          color: "var(--text-muted)",
                        }}
                      >
                        {item.barcode}
                      </Typography>
                    </Box>
                  </Stack>
                </Paper>
              ))}
            </Stack>
          ) : (
            <Typography
              variant="body2"
              sx={{
                textAlign: "center",
                py: 2,
                fontStyle: "italic",
                color: "var(--text-secondary)",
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
              bgcolor: "var(--info-light)",
              color: "var(--info-dark)",
              "& .MuiAlert-message": { fontSize: "0.8rem" },
              "& .MuiAlert-icon": { color: "var(--info)" },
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
                bgcolor: "var(--warning-light)",
                color: "var(--warning-dark)",
                "& .MuiAlert-message": { fontSize: "0.8rem" },
                "& .MuiAlert-icon": { color: "var(--warning)" },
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
                  borderColor: "var(--primary)",
                  color: "var(--primary)",
                  "&:hover": {
                    borderColor: "var(--primary-hover)",
                    bgcolor: "var(--primary-lightest)",
                  },
                }}
              >
                View QR
              </Button>
            )}
            {canApprove && (
              <Button
                size="small"
                variant="contained"
                startIcon={<CheckCircleIcon />}
                onClick={() => onApprove(request.id)}
                sx={{
                  flex: 1,
                  borderRadius: 2,
                  textTransform: "none",
                  fontWeight: 600,
                  py: 1,
                  bgcolor: "var(--success)",
                  color: "white",
                  boxShadow: "0 2px 8px rgba(16, 185, 129, 0.25)",
                  "&:hover": {
                    bgcolor: "var(--success-dark)",
                    boxShadow: "0 4px 12px rgba(16, 185, 129, 0.35)",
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
                startIcon={<CancelIcon />}
                onClick={() => onReject(request.id)}
                sx={{
                  flex: 1,
                  borderRadius: 2,
                  textTransform: "none",
                  fontWeight: 600,
                  py: 1,
                  borderColor: "var(--error)",
                  color: "var(--error)",
                  "&:hover": {
                    borderColor: "var(--error-dark)",
                    bgcolor: "var(--error-light)",
                  },
                }}
              >
                Reject
              </Button>
            )}
            {canCancel && (
              <Button
                size="small"
                variant="outlined"
                startIcon={<CancelIcon />}
                onClick={() => onCancel(request.id)}
                sx={{
                  flex: 1,
                  borderRadius: 2,
                  textTransform: "none",
                  fontWeight: 600,
                  py: 1,
                  borderColor: "var(--warning)",
                  color: "var(--warning)",
                  "&:hover": {
                    borderColor: "var(--warning-dark)",
                    bgcolor: "var(--warning-light)",
                  },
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
            boxShadow: "var(--shadow-lg)",
            bgcolor: "var(--surface)",
            border: "1px solid var(--border-light)",
          },
        }}
      >
        {canViewQR && (
          <MenuItem
            onClick={() => handleAction(() => onViewQR(request.id))}
            sx={{
              py: 1.5,
              color: "var(--text-primary)",
              "&:hover": {
                bgcolor: "var(--surface-hover)",
              },
            }}
          >
            <QrCodeIcon
              fontSize="small"
              sx={{ mr: 1.5, color: "var(--primary)" }}
            />
            <Typography variant="body2">View QR Code</Typography>
          </MenuItem>
        )}
        {canApprove && (
          <MenuItem
            onClick={() => handleAction(() => onApprove(request.id))}
            sx={{
              py: 1.5,
              color: "var(--text-primary)",
              "&:hover": {
                bgcolor: "var(--surface-hover)",
              },
            }}
          >
            <CheckCircleIcon
              fontSize="small"
              sx={{ mr: 1.5, color: "var(--success)" }}
            />
            <Typography variant="body2">Approve Request</Typography>
          </MenuItem>
        )}
        {canReject && (
          <MenuItem
            onClick={() => handleAction(() => onReject(request.id))}
            sx={{
              py: 1.5,
              color: "var(--text-primary)",
              "&:hover": {
                bgcolor: "var(--surface-hover)",
              },
            }}
          >
            <CancelIcon
              fontSize="small"
              sx={{ mr: 1.5, color: "var(--error)" }}
            />
            <Typography variant="body2">Reject Request</Typography>
          </MenuItem>
        )}
        {canCancel && (
          <MenuItem
            onClick={() => handleAction(() => onCancel(request.id))}
            sx={{
              py: 1.5,
              color: "var(--text-primary)",
              "&:hover": {
                bgcolor: "var(--surface-hover)",
              },
            }}
          >
            <CancelIcon
              fontSize="small"
              sx={{ mr: 1.5, color: "var(--warning)" }}
            />
            <Typography variant="body2">Cancel Request</Typography>
          </MenuItem>
        )}
      </Menu>
    </Paper>
  );
};
