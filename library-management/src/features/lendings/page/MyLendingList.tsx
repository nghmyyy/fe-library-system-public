import { useEffect, useState } from "react";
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
} from "@mui/material";
import { useAppDispatch, useAppSelector } from "../../../store/hooks";
import {
  fetchAllLendings,
  clearCreatedRequest,
  fetchLendingRequestByMemberId,
  cancelLendingRequest,
} from "../slice/lendingSlice";
import { ActiveLendingsTab } from "../components/ActiveLendingTab";
import { LendingRequestsTab } from "../components/LendingRequestTab";
import { QRCodeDialog } from "../components/QRCodeDialog";
import QRCode from "qrcode";
import { EUserRole } from "../../../constants/enum";
import { toast } from "react-toastify";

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

export const MyLendingList = () => {
  const dispatch = useAppDispatch();
  const lendings = useAppSelector((state) => state.lendings.lendings);
  const lendingRequests = useAppSelector(
    (state) => state.lendings.lendingRequests
  );
  const loading = useAppSelector((state) => state.lendings.loading);
  const createdRequest = useAppSelector((s) => s.lendings.createdRequest);
  const myAccount = useAppSelector((s) => s.account.account);

  const [activeTab, setActiveTab] = useState(0);
  const [showQRDialog, setShowQRDialog] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState("");
  const [selectedRequestId, setSelectedRequestId] = useState<string>("");

  useEffect(() => {
    if (myAccount?.member_id) {
      dispatch(fetchAllLendings());
      dispatch(fetchLendingRequestByMemberId(myAccount.member_id));
    }
  }, [dispatch, myAccount]);

  useEffect(() => {
    if (createdRequest) {
      generateQRCode(createdRequest.request_id);
      setSelectedRequestId(createdRequest.request_id);
      setShowQRDialog(true);
    }
  }, [createdRequest]);

  const generateQRCode = async (requestId: string) => {
    try {
      const url = await QRCode.toDataURL(requestId, {
        width: 300,
        margin: 2,
        color: { dark: "#000000", light: "#FFFFFF" },
      });
      setQrCodeUrl(url);
    } catch (error) {
      console.error("Error generating QR code:", error);
      toast.error("Failed to generate QR code");
    }
  };

  const myLendings = lendings.filter(
    (lending) => lending.member_id === myAccount?.member_id
  );

  const myRequests = lendingRequests.filter(
    (request) => request.member_id === myAccount?.member_id
  );

  const handleViewQR = async (requestId: string) => {
    await generateQRCode(requestId);
    setSelectedRequestId(requestId);
    setShowQRDialog(true);
  };

  const handleCancelRequest = async (requestId: string) => {
    try {
      if (myAccount?.member_id) {
        await dispatch(
          cancelLendingRequest({
            id: requestId,
            member_id: myAccount.member_id,
          })
        ).unwrap();
      }
    } catch (err) {
      console.log(err);
    }
  };

  const handleCloseQRDialog = () => {
    setShowQRDialog(false);
    setQrCodeUrl("");
    setSelectedRequestId("");
    dispatch(clearCreatedRequest());
  };

  const handleDownloadQR = () => {
    if (!qrCodeUrl) return;
    const link = document.createElement("a");
    link.href = qrCodeUrl;
    link.download = `lending-request-${selectedRequestId}.png`;
    link.click();
  };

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

  const currentRequestForQR = myRequests.find(
    (r) => r.id === selectedRequestId
  );

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        My Lending History
      </Typography>

      <Paper sx={{ mt: 3 }}>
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
                <span>Active Lendings</span>
                <Chip
                  label={myLendings.length}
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
                <span>Lending Requests</span>
                <Chip
                  label={myRequests.length}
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
            lendings={myLendings}
            showMemberInfo={false}
            showActions={false}
            emptyTitle="No active lendings"
            emptySubtitle="Start borrowing books to see your lending history here"
          />
        </TabPanel>

        <TabPanel value={activeTab} index={1}>
          <LendingRequestsTab
            requests={myRequests}
            userRole={EUserRole.MEMBER}
            onViewQR={handleViewQR}
            onCancel={handleCancelRequest}
          />
        </TabPanel>
      </Paper>

      <QRCodeDialog
        open={showQRDialog}
        onClose={handleCloseQRDialog}
        onDownload={handleDownloadQR}
        qrCodeUrl={qrCodeUrl}
        requestId={selectedRequestId}
        itemsCount={
          currentRequestForQR?.items?.length || createdRequest?.items_count || 0
        }
      />
    </Container>
  );
};
