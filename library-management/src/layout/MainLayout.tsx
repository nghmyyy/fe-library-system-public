import { Outlet } from "react-router";
import { HeaderBar } from "./HeaderBar";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { useEffect } from "react";
import {
  getAllBooks,
  getRecommendBooks,
} from "../features/books/slice/booksSlice";
import { socketService } from "../services/socket.service";
import {
  fetchNotifications,
  fetchUnreadCount,
} from "../features/notifications/slice/notificationSlice";
import { Box } from "@mui/material";

export default function MainLayout() {
  const dispatch = useAppDispatch();
  const token = useAppSelector((state) => state.auth.token);
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);

  useEffect(() => {
    dispatch(getAllBooks());
    dispatch(getRecommendBooks());
  }, [dispatch]);

  // Set up Socket.IO connection
  useEffect(() => {
    if (isAuthenticated && token) {
      console.log("Connecting to Socket.IO...");
      socketService.connect(token);

      // Fetch initial notifications
      dispatch(fetchNotifications());
      dispatch(fetchUnreadCount());

      return () => {
        console.log("Disconnecting from Socket.IO...");
        socketService.disconnect();
      };
    }
  }, [isAuthenticated, token, dispatch]);

  return (
    <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <HeaderBar />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          pt: "64px", // Default AppBar height
          "@media (min-width: 0px) and (orientation: landscape)": {
            pt: "48px", // AppBar height on mobile landscape
          },
          "@media (min-width: 600px)": {
            pt: "64px", // AppBar height on tablet and up
          },
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
}
