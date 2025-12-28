import { useCallback, useEffect, useState } from "react";
import {
  Box,
  Container,
  Typography,
  Paper,
  Tabs,
  Tab,
  Stack,
  Chip,
  CircularProgress,
  TextField,
  InputAdornment,
  Button,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import RefreshIcon from "@mui/icons-material/Refresh";
import { useAppDispatch, useAppSelector } from "../../../store/hooks";
import {
  fetchAllLendings,
  fetchAllLendingRequests,
  fetchOverdueLendings,
  confirmLendingRequest,
  checkinBook,
  rejectLendingRequest,
  sendOverdueReminder,
} from "../slice/lendingSlice";
import { toast } from "react-toastify";
import { ActiveLendingsTab } from "../components/ActiveLendingTab";
import { LendingRequestsTab } from "../components/LendingRequestTab";
import { OverdueLendingsTab } from "../components/OverdueLendingsTab";
import { CheckInDialog } from "../components/CheckinDialog";
import { RejectDialog } from "../components/RejectDialog";
import { EUserRole } from "../../../constants/enum";

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`tabpanel-${index}`}
      aria-labelledby={`tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

export const ManageLendings = () => {
  const dispatch = useAppDispatch();
  const lendings = useAppSelector((state) => state.lendings.lendings);
  const lendingRequests = useAppSelector(
    (state) => state.lendings.lendingRequests
  );
  const overdueLendings = useAppSelector(
    (state) => state.lendings.overdueLendings
  );
  const loading = useAppSelector((state) => state.lendings.loading);
  const currentUser = useAppSelector((s) => s.auth.user);

  const [activeTab, setActiveTab] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [showCheckInDialog, setShowCheckInDialog] = useState(false);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(
    null
  );
  const [sendingReminderId, setSendingReminderId] = useState<string | null>(
    null
  );
  const loadData = useCallback(async () => {
    await Promise.all([
      dispatch(fetchAllLendings()),
      dispatch(fetchAllLendingRequests()),
      dispatch(fetchOverdueLendings()),
    ]);
  }, [dispatch]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRefresh = async () => {
    await loadData();
    toast.info("Data refreshed");
  };

  const handleApprove = async (requestId: string) => {
    try {
      await dispatch(confirmLendingRequest(requestId)).unwrap();
      await dispatch(fetchAllLendings());
      toast.success("Request approved successfully!");
    } catch (error) {
      console.log(error);
    }
  };

  const handleRejectClick = (requestId: string) => {
    setSelectedRequestId(requestId);
    setShowRejectDialog(true);
  };

  const handleRejectConfirm = async (requestId: string, reason?: string) => {
    try {
      await dispatch(rejectLendingRequest({ id: requestId, reason })).unwrap();
      toast.success("Request rejected successfully");
    } catch (err) {
      console.log(err);
    }
  };

  const handleCheckIn = async (barcode: string) => {
    try {
      const result = await dispatch(checkinBook(barcode)).unwrap();

      if (result.fine_created) {
        toast.warning(
          "Book checked in successfully! A fine has been created for late return."
        );
      } else {
        toast.success("Book checked in successfully!");
      }

      setShowCheckInDialog(false);
      // Refresh overdue lendings after check-in
      dispatch(fetchOverdueLendings());
    } catch (error) {
      console.log(error);
    }
  };

  const handleSendReminder = async (lendingId: string) => {
    setSendingReminderId(lendingId);
    try {
      await dispatch(sendOverdueReminder(lendingId)).unwrap();
      toast.success("Reminder sent successfully!");
    } catch (error) {
      console.log(error);
      toast.error("Failed to send reminder");
    } finally {
      setSendingReminderId(null);
    }
  };

  // Filter data based on search
  const filteredLendings = lendings.filter((lending) => {
    const q = searchQuery.toLowerCase();

    return (
      lending.book_title?.toLowerCase().includes(q) ||
      lending.member_name?.toLowerCase().includes(q) ||
      lending.book_item_barcode?.toLowerCase().includes(q)
    );
  });

  const filteredRequests = lendingRequests.filter(
    (request) =>
      request.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      request.member_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      request.member_email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const userRole =
    currentUser?.role === "admin" ? EUserRole.ADMIN : EUserRole.LIBRARIAN;

  const pendingRequestsCount = lendingRequests.filter(
    (r) => r.status === "pending"
  ).length;

  const activeLendingsCount = lendings.filter(
    (l) => l.status === "active"
  ).length;

  const overdueCount = overdueLendings.length;

  if (loading && !lendings.length && !lendingRequests.length) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="400px"
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        mb={3}
      >
        <Typography variant="h4" fontWeight={700}>
          Manage Lendings
        </Typography>
        <Stack direction="row" spacing={2}>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={handleRefresh}
            disabled={loading}
          >
            Refresh
          </Button>
          <Button
            variant="contained"
            onClick={() => setShowCheckInDialog(true)}
            sx={{
              bgcolor: "var(--blue-500)",
              "&:hover": { bgcolor: "var(--blue-600)" },
            }}
          >
            Check In Book
          </Button>
          <Button
            variant="contained"
            onClick={() => window.location.href = '/app/checkin-monitor'} // Quick nav for now, preferably useNavigate
            sx={{
              bgcolor: "var(--green-500)",
              "&:hover": { bgcolor: "var(--green-600)" },
            }}
          >
            QR Monitor
          </Button>
        </Stack>
      </Stack>

      <Paper sx={{ mb: 3, p: 2 }}>
        <TextField
          fullWidth
          placeholder="Search by book title, member name, barcode, or request ID..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
        />
      </Paper>

      <Paper>
        <Tabs
          value={activeTab}
          onChange={(_, newValue) => setActiveTab(newValue)}
          sx={{
            borderBottom: 1,
            borderColor: "divider",
            "& .MuiTab-root": {
              textTransform: "none",
              fontSize: "1rem",
              fontWeight: 600,
            },
          }}
        >
          <Tab
            label={
              <Stack direction="row" spacing={1} alignItems="center">
                <span>All Lendings</span>
                <Chip
                  label={activeLendingsCount}
                  size="small"
                  color="primary"
                  sx={{ height: 20, minWidth: 28 }}
                />
              </Stack>
            }
          />
          <Tab
            label={
              <Stack direction="row" spacing={1} alignItems="center">
                <span>Pending Requests</span>
                <Chip
                  label={pendingRequestsCount}
                  size="small"
                  color="warning"
                  sx={{ height: 20, minWidth: 28 }}
                />
              </Stack>
            }
          />
          <Tab
            label={
              <Stack direction="row" spacing={1} alignItems="center">
                <span>Overdue</span>
                <Chip
                  label={overdueCount}
                  size="small"
                  color="error"
                  sx={{ height: 20, minWidth: 28 }}
                />
              </Stack>
            }
          />
        </Tabs>

        <TabPanel value={activeTab} index={0}>
          <ActiveLendingsTab
            lendings={filteredLendings}
            showMemberInfo={true}
            showActions={true}
            onCheckIn={handleCheckIn}
            emptyTitle="No lendings found"
            emptySubtitle="All lendings will appear here"
          />
        </TabPanel>

        <TabPanel value={activeTab} index={1}>
          <LendingRequestsTab
            requests={filteredRequests}
            userRole={userRole}
            showMemberInfo={true}
            onApprove={handleApprove}
            onReject={handleRejectClick}
          />
        </TabPanel>

        <TabPanel value={activeTab} index={2}>
          <OverdueLendingsTab
            overdueLendings={overdueLendings}
            onSendReminder={handleSendReminder}
            loading={loading && overdueLendings.length === 0}
            sendingReminderId={sendingReminderId}
          />
        </TabPanel>
      </Paper>

      <CheckInDialog
        open={showCheckInDialog}
        onClose={() => setShowCheckInDialog(false)}
        onCheckIn={handleCheckIn}
        lendings={lendings.filter((l) => l.status === "active")}
      />

      <RejectDialog
        open={showRejectDialog}
        requestId={selectedRequestId}
        onClose={() => {
          setShowRejectDialog(false);
          setSelectedRequestId(null);
        }}
        onConfirm={handleRejectConfirm}
      />
    </Container>
  );
};
