import { io, Socket } from 'socket.io-client';
import { store } from '../store/store';
import {
  addNotification,
  setConnectionStatus,
  fetchUnreadCount,
  type Notification,
} from '../features/notifications/slice/notificationSlice';
import { toast } from 'react-toastify';

// Get the API URL from environment (includes /api)
// Socket.IO server is on the base URL without /api
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

// Remove /api suffix to get base server URL for Socket.IO
const SOCKET_URL = API_URL.replace(/\/api\/?$/, '');

console.log('API URL:', API_URL);
console.log('Socket.IO connecting to:', SOCKET_URL);

class SocketService {
  private socket: Socket | null = null;

  connect(token: string) {
    if (this.socket?.connected) {
      console.log('Socket already connected');
      return;
    }

    console.log('Attempting to connect to Socket.IO at:', SOCKET_URL);
    console.log('With token:', token ? token.substring(0, 20) + '...' : 'NO TOKEN');

    this.socket = io(SOCKET_URL, {
      auth: {
        token,
      },
      transports: ['websocket'], // Force WebSocket only - avoids "Session ID unknown" errors from long-polling
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    this.socket.on('connect', () => {
      console.log('✅ Socket connected successfully!');
      console.log('Socket ID:', this.socket?.id);
      store.dispatch(setConnectionStatus(true));
      // Fetch unread count on connection
      store.dispatch(fetchUnreadCount());
    });

    this.socket.on('disconnect', () => {
      console.log('❌ Socket disconnected');
      store.dispatch(setConnectionStatus(false));
    });

    this.socket.on('connect_error', (error) => {
      console.error('❌ Socket connection error:', error);
      console.error('Error message:', error.message);
      store.dispatch(setConnectionStatus(false));
    });

    // Listen for new lending request notifications (for librarians/admins)
    this.socket.on('new_lending_request', (data: any) => {
      console.log('📬 New lending request received:', data);
      console.log('Redux store state before dispatch:', store.getState().notifications);
      
      const notification: Notification = {
        id: `temp_${Date.now()}`, // Temporary ID until we get the real one
        user_id: '',
        request_id: data.request_id,
        member_id: data.member_id,
        content: data.message,
        type: 'lending_request',
        status: 'unread',
        created_at: data.created_at,
      };

      console.log('Dispatching notification:', notification);
      store.dispatch(addNotification(notification));
      console.log('Redux store state after dispatch:', store.getState().notifications);
      
      // Show toast notification
      toast.info(`📚 ${data.message}`, {
        position: 'top-right',
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        onClick: () => {
          window.location.href = '/app/manage-lendings';
        },
      });
      
      // Play notification sound
      this.playNotificationSound();
      
      // Show browser notification if permitted
      this.showBrowserNotification('New Lending Request', data.message);
    });

    // Listen for lending request rejection notifications (for members)
    this.socket.on('lending_request_rejected', (data: any) => {
      console.log('Lending request rejected:', data);
      
      const notification: Notification = {
        id: data.notification_id,
        user_id: '',
        request_id: data.request_id,
        content: data.content,
        type: 'lending_rejected',
        status: 'unread',
        created_at: data.created_at,
      };

      store.dispatch(addNotification(notification));
      
      // Show toast notification
      toast.error(`❌ ${data.content}`, {
        position: 'top-right',
        autoClose: 7000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        onClick: () => {
          window.location.href = '/app/my-lending-list';
        },
      });
      
      this.playNotificationSound();
      this.showBrowserNotification('Request Rejected', data.content);
    });

    // Listen for overdue book notifications (for members)
    this.socket.on('overdue_book', (data: any) => {
      console.log('Overdue book notification:', data);
      
      const notification: Notification = {
        id: data.notification_id,
        user_id: '',
        lending_id: data.lending_id,
        content: data.content,
        type: 'overdue_book',
        status: 'unread',
        created_at: data.created_at,
        days_overdue: data.days_overdue,
        fine_amount: data.fine_amount,
        book_title: data.book_title,
      };

      store.dispatch(addNotification(notification));
      
      // Show toast notification
      toast.warn(`⚠️ ${data.content}`, {
        position: 'top-right',
        autoClose: 8000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        onClick: () => {
          window.location.href = '/app/my-lending-list';
        },
      });
      
      this.playNotificationSound();
      this.showBrowserNotification('Overdue Book', data.content);
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      store.dispatch(setConnectionStatus(false));
    }
  }

  isConnected(): boolean {
    return this.socket?.connected || false;
  }

  private playNotificationSound() {
    try {
      // Create a simple beep sound
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.value = 800;
      oscillator.type = 'sine';

      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
    } catch (error) {
      console.error('Error playing notification sound:', error);
    }
  }

  private async showBrowserNotification(title: string, body: string) {
    if ('Notification' in window) {
      if (Notification.permission === 'granted') {
        new Notification(title, { body, icon: '/favicon.ico' });
      } else if (Notification.permission !== 'denied') {
        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
          new Notification(title, { body, icon: '/favicon.ico' });
        }
      }
    }
  }


  // Check-in Session Methods
  registerCheckinSession(sessionId: string) {
    if (this.socket) {
      this.socket.emit('register_checkin_session', sessionId);
    }
  }

  endCheckinSession(sessionId: string) {
    if (this.socket) {
      this.socket.emit('end_checkin_session', sessionId);
    }
  }

  onScannerConnected(callback: (data: any) => void) {
    if (!this.socket) return () => {};
    this.socket.on('scanner_connected', callback);
    return () => {
      this.socket?.off('scanner_connected', callback);
    };
  }

  onBookCheckedIn(callback: (data: any) => void) {
      if (!this.socket) return () => {};
      // Listen for both generic and session-specific events?
      // Actually, server emits 'book_checked_in' to the session room now, 
      // AND 'book_checked_in' to the user room.
      // So we just need to listen to 'book_checked_in' ONCE.
      // However, since we might want to segregate logic, let's just ensure we have a listener.
      // The current implementation in this file doesn't seem to have a generic 'book_checked_in' listener that dispatches to Redux?
      // Let's check... I don't see one in the previous view_file.
      // So checking in here is fine.
      this.socket.on('book_checked_in', callback);
      return () => {
          this.socket?.off('book_checked_in', callback);
      };
  }
}

  onBookUpdated(callback: (data: any) => void) {
    if (!this.socket) return () => {};
    this.socket.on("book_updated", callback);
    return () => {
      this.socket?.off("book_updated", callback);
    };
  }
}

export const socketService = new SocketService();


