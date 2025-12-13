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
  confirmLendingRequest,
  checkinBook,
} from "../slice/lendingSlice";
import { toast } from "react-toastify";
import { ActiveLendingsTab } from "../components/ActiveLendingTab";
import { LendingRequestsTab } from "../components/LendingRequestTab";
import { CheckInDialog } from "../components/CheckinDialog";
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
  const loading = useAppSelector((state) => state.lendings.loading);
  const currentUser = useAppSelector((s) => s.auth.user);

  const [activeTab, setActiveTab] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [showCheckInDialog, setShowCheckInDialog] = useState(false);

  // Sửa loadData để return Promise
  const loadData = useCallback(async () => {
    await Promise.all([
      dispatch(fetchAllLendings()),
      dispatch(fetchAllLendingRequests()),
    ]);
  }, [dispatch]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRefresh = async () => {
    await loadData();
    toast.info("Data refreshed");
  };

  // Đợi refresh hoàn tất trước khi hiện toast
  const handleApprove = async (requestId: string) => {
    try {
      await dispatch(confirmLendingRequest(requestId)).unwrap();
      // Đợi refresh hoàn tất
      await loadData();
      toast.success("Request approved successfully!");
    } catch (error) {
      console.log(error);
      toast.error("Failed to approve request");
    }
  };

  const handleReject = async (requestId: string) => {
    console.log("Reject request:", requestId);
    toast.warning("Reject feature coming soon!");
  };

  // Đợi refresh hoàn tất trước khi hiện toast
  const handleCheckIn = async (barcode: string) => {
    try {
      const result = await dispatch(checkinBook(barcode)).unwrap();

      // Đợi refresh hoàn tất
      await loadData();

      if (result.fine_created) {
        toast.warning(
          "Book checked in successfully! A fine has been created for late return."
        );
      } else {
        toast.success("Book checked in successfully!");
      }

      setShowCheckInDialog(false);
    } catch (error) {
      console.log(error);
      toast.error("Failed to check in book");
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
              bgcolor: "#4a6fa5",
              "&:hover": { bgcolor: "#3a5a91" },
            }}
          >
            Check In Book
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
            onReject={handleReject}
          />
        </TabPanel>
      </Paper>

      <CheckInDialog
        open={showCheckInDialog}
        onClose={() => setShowCheckInDialog(false)}
        onCheckIn={handleCheckIn}
        lendings={lendings.filter((l) => l.status === "active")}
      />
    </Container>
  );
};
