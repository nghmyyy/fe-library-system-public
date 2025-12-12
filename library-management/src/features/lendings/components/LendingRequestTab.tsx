import { Box, Typography, Stack } from "@mui/material";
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
const statusOrder = {
  pending: 1,
  expired: 2,
  completed: 3,
  cancelled: 4,
} as const;

export const LendingRequestsTab: React.FC<LendingRequestsTabProps> = ({
  requests,
  userRole,
  showMemberInfo = false,
  onViewQR,
  onApprove,
  onReject,
  onCancel,
}) => {
  if (requests.length === 0) {
    return (
      <Box sx={{ p: 4, textAlign: "center" }}>
        <Typography variant="h6" color="text.secondary">
          No lending requests
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          {userRole === EUserRole.MEMBER
            ? "Create a request by adding books to cart and checking out"
            : "No pending requests to review"}
        </Typography>
      </Box>
    );
  }
  const sortedRequests = [...requests].sort(
    (a, b) => statusOrder[a.status] - statusOrder[b.status]
  );
  return (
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
  );
};
