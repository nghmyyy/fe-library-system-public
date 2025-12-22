import {
  Box,
  Typography,
  Stack,
  Button,
  Menu,
  MenuItem,
  Chip,
  Badge,
} from "@mui/material";
import FilterListIcon from "@mui/icons-material/FilterList";
import CheckIcon from "@mui/icons-material/Check";
import { useState } from "react";
import { type LendingRequest } from "../type/lending.type";
import { LendingRequestCard } from "./LendingRequestCard";
import { EUserRole } from "../../../constants/enum";

interface LendingRequestsTabProps {
  requests: LendingRequest[];
  userRole?: EUserRole;
  showMemberInfo?: boolean;
  onViewQR?: (requestId: string) => void;
  onApprove?: (requestId: string) => void;
  onReject?: (requestId: string) => void;
  onCancel?: (requestId: string) => void;
}

type RequestStatus = "pending" | "expired" | "completed" | "cancelled";

const statusOrder = {
  pending: 1,
  expired: 2,
  completed: 3,
  cancelled: 4,
} as const;

const filterOptions = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "expired", label: "Expired" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
] as const;

export const LendingRequestsTab: React.FC<LendingRequestsTabProps> = ({
  requests,
  userRole,
  showMemberInfo = false,
  onViewQR,
  onApprove,
  onReject,
  onCancel,
}) => {
  const [statusFilter, setStatusFilter] = useState<RequestStatus | "all">(
    "all"
  );
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleOpenMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
  };

  const handleSelectFilter = (filter: RequestStatus | "all") => {
    setStatusFilter(filter);
    handleCloseMenu();
  };

  const getCount = (status: RequestStatus | "all") => {
    if (status === "all") return requests.length;
    return requests.filter((r) => r.status === status).length;
  };

  const filteredRequests = requests.filter((request) => {
    if (statusFilter === "all") return true;
    return request.status === statusFilter;
  });

  const sortedRequests = [...filteredRequests].sort(
    (a, b) => statusOrder[a.status] - statusOrder[b.status]
  );

  const activeFilterLabel = filterOptions.find(
    (opt) => opt.value === statusFilter
  )?.label;

  return (
    <Box>
      {/* Filter Button */}
      <Box sx={{ mb: 2, display: "flex", justifyContent: "flex-start", ml: 2 }}>
        <Badge
          badgeContent={statusFilter !== "all" ? filteredRequests.length : 0}
          color="primary"
        >
          <Button
            variant="outlined"
            startIcon={<FilterListIcon />}
            onClick={handleOpenMenu}
            size="medium"
            sx={{
              fontWeight: 600,
              color: "text.primary",
              borderColor: "divider",
              textTransform: "none",
              borderWidth: 2,
              "&:hover": {
                borderColor: "primary.main",
                bgcolor: "action.hover",
                borderWidth: 2,
              },
              boxShadow: "0 1px 1px white",
            }}
          >
            {activeFilterLabel}
          </Button>
        </Badge>

        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleCloseMenu}
          anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
          transformOrigin={{ vertical: "top", horizontal: "left" }}
        >
          {filterOptions.map((option) => (
            <MenuItem
              key={option.value}
              onClick={() =>
                handleSelectFilter(option.value as RequestStatus | "all")
              }
              selected={statusFilter === option.value}
            >
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  width: "100%",
                  gap: 2,
                }}
              >
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  {statusFilter === option.value && (
                    <CheckIcon fontSize="small" color="primary" />
                  )}
                  <Typography>{option.label}</Typography>
                </Box>
                <Chip
                  label={getCount(option.value as RequestStatus | "all")}
                  size="small"
                />
              </Box>
            </MenuItem>
          ))}
        </Menu>
      </Box>

      {/* Empty State or Request List */}
      {sortedRequests.length === 0 ? (
        <Box sx={{ p: 4, textAlign: "center" }}>
          <Typography variant="h6" color="text.secondary">
            {statusFilter === "all"
              ? "No lending requests"
              : `No ${statusFilter} requests`}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            {statusFilter === "all"
              ? userRole === EUserRole.MEMBER
                ? "Create a request by adding books to cart and checking out"
                : "No pending requests to review"
              : `No requests with status: ${statusFilter}`}
          </Typography>
        </Box>
      ) : (
        <Box
          sx={{
            maxHeight: "60vh",
            overflowY: "auto",
            pr: 1,
          }}
        >
          <Stack spacing={2}>
            {sortedRequests.map((request) => (
              <LendingRequestCard
                key={request.id}
                request={request}
                userRole={userRole}
                showMemberInfo={showMemberInfo}
                onViewQR={onViewQR}
                onApprove={onApprove}
                onReject={onReject}
                onCancel={onCancel}
              />
            ))}
          </Stack>
        </Box>
      )}
    </Box>
  );
};
