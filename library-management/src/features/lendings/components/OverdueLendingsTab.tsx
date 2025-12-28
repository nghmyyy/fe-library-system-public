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
    Button,
    CircularProgress,
} from "@mui/material";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import type { LendingRecord } from "../type/lending.type";
import { formatDateTimestamp } from "../../../utils";

interface OverdueLending extends LendingRecord {
    days_overdue: number;
}

interface OverdueLendingsTabProps {
    overdueLendings: OverdueLending[];
    onSendReminder: (lendingId: string) => void;
    loading?: boolean;
    sendingReminderId?: string | null;
}

const getSeverityColor = (daysOverdue: number): "warning" | "error" => {
    if (daysOverdue >= 7) return "error";
    return "warning";
};

const getSeverityLabel = (daysOverdue: number): string => {
    if (daysOverdue >= 14) return "Critical";
    if (daysOverdue >= 7) return "High";
    return "Overdue";
};

export const OverdueLendingsTab: React.FC<OverdueLendingsTabProps> = ({
    overdueLendings,
    onSendReminder,
    loading = false,
    sendingReminderId = null,
}) => {
    if (loading) {
        return (
            <Box sx={{ p: 4, textAlign: "center" }}>
                <CircularProgress />
                <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                    Loading overdue lendings...
                </Typography>
            </Box>
        );
    }

    if (overdueLendings.length === 0) {
        return (
            <Box sx={{ p: 4, textAlign: "center" }}>
                <Typography variant="h6" color="text.secondary">
                    No overdue lendings
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    All borrowed books are within their due dates
                </Typography>
            </Box>
        );
    }

    return (
        <Box>
            <TableContainer sx={{ maxHeight: 500 }}>
                <Table stickyHeader>
                    <TableHead sx={{ bgcolor: "var(--gray-50)" }}>
                        <TableRow>
                            <TableCell>
                                <strong>Member</strong>
                            </TableCell>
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
                                <strong>Due Date</strong>
                            </TableCell>
                            <TableCell>
                                <strong>Days Overdue</strong>
                            </TableCell>
                            <TableCell align="center">
                                <strong>Actions</strong>
                            </TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {overdueLendings.map((lending) => {
                            const severity = getSeverityColor(lending.days_overdue);
                            const severityLabel = getSeverityLabel(lending.days_overdue);
                            const isSending = sendingReminderId === lending.id;

                            return (
                                <TableRow
                                    key={lending.id}
                                    hover
                                    sx={{
                                        bgcolor:
                                            severity === "error"
                                                ? "rgba(211, 47, 47, 0.08)"
                                                : "rgba(237, 108, 2, 0.05)",
                                    }}
                                >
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
                                    <TableCell>{lending.book_title}</TableCell>
                                    <TableCell>{lending.book_author}</TableCell>
                                    <TableCell>
                                        <Typography variant="body2" fontFamily="monospace">
                                            {lending.book_item_barcode}
                                        </Typography>
                                    </TableCell>
                                    <TableCell>
                                        {formatDateTimestamp(lending.due_date)}
                                    </TableCell>
                                    <TableCell>
                                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                            <WarningAmberIcon
                                                color={severity}
                                                fontSize="small"
                                            />
                                            <Chip
                                                label={`${lending.days_overdue} day${lending.days_overdue > 1 ? "s" : ""}`}
                                                color={severity}
                                                size="small"
                                                sx={{ fontWeight: 600 }}
                                            />
                                            <Typography
                                                variant="caption"
                                                color={`${severity}.main`}
                                                fontWeight={600}
                                            >
                                                {severityLabel}
                                            </Typography>
                                        </Box>
                                    </TableCell>
                                    <TableCell align="center">
                                        <Button
                                            variant="outlined"
                                            color="warning"
                                            size="small"
                                            startIcon={
                                                isSending ? (
                                                    <CircularProgress size={16} color="inherit" />
                                                ) : (
                                                    <NotificationsActiveIcon />
                                                )
                                            }
                                            onClick={() => onSendReminder(String(lending.id))}
                                            disabled={isSending}
                                            sx={{ textTransform: "none" }}
                                        >
                                            {isSending ? "Sending..." : "Send Reminder"}
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </TableContainer>
        </Box>
    );
};
