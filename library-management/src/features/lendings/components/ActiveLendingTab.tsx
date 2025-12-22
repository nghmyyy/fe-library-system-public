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
  Button,
  Menu,
  MenuItem,
  Badge,
} from "@mui/material";
import AssignmentReturnIcon from "@mui/icons-material/AssignmentReturn";
import FilterListIcon from "@mui/icons-material/FilterList";
import CheckIcon from "@mui/icons-material/Check";
import { type LendingRecord } from "../type/lending.type";
import { ELendingStatus } from "../../../constants/enum";
import { formatDateTimestamp } from "../../../utils";
import { useState } from "react";

interface ActiveLendingsTabProps {
  lendings: LendingRecord[];
  showMemberInfo?: boolean;
  showActions?: boolean;
  emptyTitle?: string;
  emptySubtitle?: string;
  onCheckIn?: (barcode: string) => void;
}

const getStatusColor = (status: ELendingStatus) => {
  switch (status) {
    case ELendingStatus.ACTIVE:
      return "success";
    case ELendingStatus.RETURNED:
      return "default";
    case ELendingStatus.OVERDUE:
      return "error";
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
  [ELendingStatus.OVERDUE]: 3,
};

const filterOptions = [
  { value: "all", label: "All" },
  { value: ELendingStatus.ACTIVE, label: "Active" },
  { value: ELendingStatus.RETURNED, label: "Returned" },
  { value: ELendingStatus.OVERDUE, label: "Overdue" },
] as const;

export const ActiveLendingsTab: React.FC<ActiveLendingsTabProps> = ({
  lendings,
  showMemberInfo = false,
  showActions = false,
  emptyTitle = "No active lendings",
  emptySubtitle = "Start borrowing books to see your lending history here",
  onCheckIn,
}) => {
  const [statusFilter, setStatusFilter] = useState<ELendingStatus | "all">(
    "all"
  );
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleOpenMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
  };

  const handleSelectFilter = (filter: ELendingStatus | "all") => {
    setStatusFilter(filter);
    handleCloseMenu();
  };

  const getCount = (status: ELendingStatus | "all") => {
    if (status === "all") return lendings.length;
    return lendings.filter((l) => l.status === status).length;
  };

  const filteredLendings = lendings.filter((lending) => {
    if (statusFilter === "all") return true;
    return lending.status === statusFilter;
  });

  const sortedLendings = [...filteredLendings].sort(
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
          badgeContent={statusFilter !== "all" ? filteredLendings.length : 0}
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
              onClick={() => handleSelectFilter(option.value)}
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
                <Chip label={getCount(option.value)} size="small" />
              </Box>
            </MenuItem>
          ))}
        </Menu>
      </Box>

      {/* Empty State */}
      {sortedLendings.length === 0 ? (
        <Box sx={{ p: 4, textAlign: "center" }}>
          <Typography variant="h6" color="text.secondary">
            {statusFilter === "all"
              ? emptyTitle
              : `No ${statusFilter} lendings`}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            {statusFilter === "all"
              ? emptySubtitle
              : `No lendings with status: ${statusFilter}`}
          </Typography>
        </Box>
      ) : (
        /* Table */
        <TableContainer sx={{ maxHeight: 500 }}>
          <Table stickyHeader>
            <TableHead sx={{ bgcolor: "var(--gray-50)" }}>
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
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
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
                        {lending.status === ELendingStatus.ACTIVE &&
                          onCheckIn && (
                            <Tooltip title="Check In">
                              <IconButton
                                size="small"
                                color="primary"
                                onClick={() =>
                                  onCheckIn(lending.book_item_barcode)
                                }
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
      )}
    </Box>
  );
};
