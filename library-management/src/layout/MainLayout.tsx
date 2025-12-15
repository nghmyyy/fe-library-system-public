import { Outlet } from "react-router";
import { HeaderBar } from "./HeaderBar";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { useEffect } from "react";
import { getAllBooks } from "../features/books/slice/booksSlice";
import { socketService } from "../services/socket.service";
import { fetchNotifications, fetchUnreadCount } from "../features/notifications/slice/notificationSlice";

export default function MainLayout() {
  const dispatch = useAppDispatch();
  const token = useAppSelector((state) => state.auth.token);
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);

  useEffect(() => {
    dispatch(getAllBooks());
  }, [dispatch]);

  // Set up Socket.IO connection
  useEffect(() => {
    if (isAuthenticated && token) {
      console.log('Connecting to Socket.IO...');
      socketService.connect(token);

      // Fetch initial notifications
      dispatch(fetchNotifications());
      dispatch(fetchUnreadCount());

      return () => {
        console.log('Disconnecting from Socket.IO...');
        socketService.disconnect();
      };
    }
  }, [isAuthenticated, token, dispatch]);

  return (
    <>
      <HeaderBar />
      <main>
        <Outlet />
      </main>
    </>
  );
}
