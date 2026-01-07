import { Box, Button, Card, Typography, Chip, Avatar } from "@mui/material";
import type { Member } from "../type/user.type";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import ToggleOnIcon from "@mui/icons-material/ToggleOn";
import LockResetIcon from "@mui/icons-material/LockReset";
import { EUserStatus } from "../../../constants/enum";

type UserItemProps = {
  user: Member;
  onDelete?: (id: string | number) => void;
  onShowDetail: (id: string | number) => void;
  onChangeStatus: (id: string | number) => void;
  onResetPassword?: (id: string | number, name: string) => void;
};

export const UserItem = ({
  user,
  onDelete,
  onChangeStatus,
  onShowDetail,
  onResetPassword,
}: UserItemProps) => {
  const isActive = user.status === EUserStatus.ACTIVE;

  return (
    <Card
      sx={{
        mb: 2,
        borderRadius: "12px",
        border: "1px solid var(--border-light)",
        boxShadow: "var(--shadow-sm)",
        transition: "all 0.2s ease",
        "&:hover": {
          boxShadow: "var(--shadow-md)",
          borderColor: "var(--border-primary)",
        },
      }}
    >
      <Box
        sx={{
          p: 2.5,
          display: "flex",
          alignItems: "center",
          gap: 2,
          flexWrap: { xs: "wrap", sm: "nowrap" },
        }}
      >
        {/* Avatar */}
        <Avatar
          sx={{
            width: 56,
            height: 56,
            backgroundColor: "var(--primary)",
            fontSize: "1.5rem",
            fontWeight: 600,
          }}
        >
          {user.name?.charAt(0).toUpperCase() || "?"}
        </Avatar>

        {/* User Info */}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            variant="h5"
            sx={{
              fontWeight: 600,
              mb: 1,
              ml: 0.5,
              color: "var(--text-primary)",
              width: "fit-content",
            }}
          >
            {user.name}
          </Typography>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Chip
              label={isActive ? "Active" : "Inactive"}
              size="small"
              sx={{
                backgroundColor: isActive
                  ? "var(--success-light)"
                  : "var(--error-light)",
                color: isActive ? "var(--success-dark)" : "var(--error-dark)",
                fontWeight: 600,
                fontSize: "0.75rem",
                height: "24px",
              }}
            />
          </Box>
        </Box>

        {/* Action Buttons */}
        <Box
          sx={{
            display: "flex",
            gap: 1,
            flexWrap: { xs: "wrap", sm: "nowrap" },
            width: { xs: "100%", sm: "auto" },
            justifyContent: { xs: "flex-end", sm: "flex-start" },
          }}
        >
          <Button
            size="small"
            startIcon={<ToggleOnIcon />}
            onClick={() => onChangeStatus(user.id)}
            sx={{
              textTransform: "none",
              borderRadius: "8px",
              px: 2,
              color: "var(--primary)",
              borderColor: "var(--primary)",
              "&:hover": {
                backgroundColor: "var(--primary-lightest)",
                borderColor: "var(--primary)",
              },
            }}
            variant="outlined"
          >
            Status
          </Button>
          <Button
            size="small"
            startIcon={<InfoOutlinedIcon />}
            onClick={() => onShowDetail(user.id)}
            sx={{
              textTransform: "none",
              borderRadius: "8px",
              px: 2,
              color: "var(--warning)",
              borderColor: "var(--warning)",
              "&:hover": {
                backgroundColor: "var(--warning-light)",
                borderColor: "var(--warning)",
              },
            }}
            variant="outlined"
          >
            Details
          </Button>
          {onResetPassword && (
            <Button
              size="small"
              startIcon={<LockResetIcon />}
              onClick={() => onResetPassword(user.id, user.name || 'User')}
              sx={{
                textTransform: 'none',
                borderRadius: '8px',
                px: 2,
                color: 'var(--warning)',
                borderColor: 'var(--warning)',
                '&:hover': {
                  backgroundColor: 'var(--warning-light)',
                  borderColor: 'var(--warning)',
                }
              }}
              variant="outlined"
            >
              Password
            </Button>
          )}

          {onDelete && (
            <Button
              size="small"
              startIcon={<DeleteOutlineIcon />}
              onClick={() => onDelete(user.id)}
              sx={{
                textTransform: 'none',
                borderRadius: '8px',
                px: 2,
                color: 'var(--error)',
                borderColor: 'var(--error)',
                '&:hover': {
                  backgroundColor: 'var(--error-light)',
                  borderColor: 'var(--error)',
                }
              }}
              variant="outlined"
            >
              Delete
            </Button>
          )}
        </Box>
      </Box>
    </Card>
  );
};
