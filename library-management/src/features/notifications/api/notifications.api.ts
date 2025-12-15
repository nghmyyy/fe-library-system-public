import apiClient from '../../../api/apiClient';
import { API_ENDPOINTS } from '../../../constants/endPoints';

export const notificationAPI = {
  getNotifications: () => {
    return apiClient.get(API_ENDPOINTS.NOTIFICATIONS.GET_ALL);
  },

  getUnreadCount: () => {
    return apiClient.get(API_ENDPOINTS.NOTIFICATIONS.GET_UNREAD_COUNT);
  },

  markAsRead: (notificationId: string) => {
    return apiClient.patch(API_ENDPOINTS.NOTIFICATIONS.MARK_AS_READ(notificationId));
  },

  markAllAsRead: () => {
    return apiClient.post(API_ENDPOINTS.NOTIFICATIONS.MARK_ALL_AS_READ);
  },
};
