// ============================================
import {
  Box,
  Typography,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Chip,
  IconButton,
  Tooltip,
} from "@mui/material";
import AssignmentReturnIcon from "@mui/icons-material/AssignmentReturn";
import { type LendingRecord } from "../type/lending.type";
import { ELendingStatus } from "../../../constants/enum";
import { formatDateTimestamp } from "../../../utils";

interface ActiveLendingsTabProps {
  lendings: LendingRecord[];
  // Display options
  showMemberInfo?: boolean; // For librarian view
  showActions?: boolean; // Show action buttons
  emptyTitle?: string;
  emptySubtitle?: string;
  // Actions
  onCheckIn?: (barcode: string) => void;
}

const getStatusColor = (status: ELendingStatus) => {
  switch (status) {
    case ELendingStatus.ACTIVE:
      return "success";
    case ELendingStatus.RETURNED:
      return "default";
    case ELendingStatus.PENDING:
      return "warning";
    default:
      return "default";
  }
};

const isOverdue = (dueDate: Date, status: ELendingStatus) => {
  if (status !== ELendingStatus.ACTIVE) return false;
  return new Date() > new Date(dueDate);
};

const statusOrder: Record<ELendingStatus, number> = {
  [ELendingStatus.ACTIVE]: 1,
  [ELendingStatus.RETURNED]: 2,
  [ELendingStatus.PENDING]: 3,
};

export const ActiveLendingsTab: React.FC<ActiveLendingsTabProps> = ({
  lendings,
  showMemberInfo = false,
  showActions = false,
  emptyTitle = "No active lendings",
  emptySubtitle = "Start borrowing books to see your lending history here",
  onCheckIn,
}) => {
  if (lendings.length === 0) {
    return (
      <Box sx={{ p: 4, textAlign: "center" }}>
        <Typography variant="h6" color="text.secondary">
          {emptyTitle}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          {emptySubtitle}
        </Typography>
      </Box>
    );
  }

  const sortedLendings = [...lendings].sort(
    (a, b) => statusOrder[a.status] - statusOrder[b.status]
  );

  return (
    <TableContainer sx={{ maxHeight: 500 }}>
      <Table stickyHeader>
        <TableHead sx={{ bgcolor: "#f8fafc" }}>
          <TableRow>
            {showMemberInfo && (
              <TableCell>
                <strong>Member</strong>
              </TableCell>
            )}
            <TableCell>
              <strong>Book Title</strong>
            </TableCell>
            <TableCell>
              <strong>Author</strong>
            </TableCell>
            <TableCell>
              <strong>Barcode</strong>
            </TableCell>
            <TableCell>
              <strong>Borrowed Date</strong>
            </TableCell>
            <TableCell>
              <strong>Due Date</strong>
            </TableCell>
            <TableCell>
              <strong>Status</strong>
            </TableCell>
            {showActions && (
              <TableCell align="center">
                <strong>Actions</strong>
              </TableCell>
            )}
          </TableRow>
        </TableHead>
        <TableBody>
          {sortedLendings.map((lending) => {
            const overdue = isOverdue(lending.due_date, lending.status);
            return (
              <TableRow
                key={lending.id}
                hover
                sx={{
                  bgcolor: overdue ? "rgba(211, 47, 47, 0.05)" : "inherit",
                }}
              >
                {showMemberInfo && (
                  <TableCell>
                    <Box>
                      <Typography variant="body2" fontWeight={500}>
                        {lending.member_name}
                      </Typography>
                      {lending.member_email && (
                        <Typography variant="caption" color="text.secondary">
                          {lending.member_email}
                        </Typography>
                      )}
                    </Box>
                  </TableCell>
                )}
                <TableCell>{lending.book_title}</TableCell>
                <TableCell>{lending.book_author}</TableCell>
                <TableCell>
                  <Typography variant="body2" fontFamily="monospace">
                    {lending.book_item_barcode}
                  </Typography>
                </TableCell>
                <TableCell>
                  {formatDateTimestamp(lending.borrowed_date)}
                </TableCell>
                <TableCell>
                  <Box>
                    <Typography variant="body2">
                      {formatDateTimestamp(lending.due_date)}
                    </Typography>
                    {overdue && (
                      <Chip
                        label="OVERDUE"
                        color="error"
                        size="small"
                        sx={{ mt: 0.5, height: 20, fontSize: "0.7rem" }}
                      />
                    )}
                  </Box>
                </TableCell>
                <TableCell>
                  <Chip
                    label={lending.status}
                    color={getStatusColor(lending.status)}
                    size="small"
                  />
                </TableCell>
                {showActions && (
                  <TableCell align="center">
                    {lending.status === ELendingStatus.ACTIVE && onCheckIn && (
                      <Tooltip title="Check In">
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() => onCheckIn(lending.book_item_barcode)}
                        >
                          <AssignmentReturnIcon />
                        </IconButton>
                      </Tooltip>
                    )}
                  </TableCell>
                )}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
};
