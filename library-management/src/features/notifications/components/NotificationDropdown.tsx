import React from 'react';
import {
    Menu,
    MenuItem,
    Typography,
    Box,
    Divider,
    Button,
    CircularProgress,
} from '@mui/material';
import { useAppSelector, useAppDispatch } from '../../../store/hooks';
import {
    fetchNotifications,
    markAllAsRead,
} from '../slice/notificationSlice';
import NotificationItem from './NotificationItem';

interface NotificationDropdownProps {
    anchorEl: null | HTMLElement;
    open: boolean;
    onClose: () => void;
}

const NotificationDropdown: React.FC<NotificationDropdownProps> = ({
    anchorEl,
    open,
    onClose,
}) => {
    const dispatch = useAppDispatch();
    const { notifications, loading, unreadCount } = useAppSelector(
        (state) => state.notifications
    );

    React.useEffect(() => {
        if (open && notifications.length === 0) {
            dispatch(fetchNotifications());
        }
    }, [open, dispatch, notifications.length]);

    const handleMarkAllAsRead = async () => {
        await dispatch(markAllAsRead());
    };

    return (
        <Menu
            id="notification-menu"
            anchorEl={anchorEl}
            open={open}
            onClose={onClose}
            PaperProps={{
                sx: {
                    width: 400,
                    maxHeight: 500,
                    overflow: 'auto',
                },
            }}
            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        >
            <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h6">Notifications</Typography>
                {unreadCount > 0 && (
                    <Button
                        size="small"
                        onClick={handleMarkAllAsRead}
                        sx={{ textTransform: 'none' }}
                    >
                        Mark all as read
                    </Button>
                )}
            </Box>
            <Divider />

            {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                    <CircularProgress />
                </Box>
            ) : notifications.length === 0 ? (
                <Box sx={{ p: 4, textAlign: 'center' }}>
                    <Typography variant="body2" color="text.secondary">
                        No notifications
                    </Typography>
                </Box>
            ) : (
                notifications.slice(0, 10).map((notification) => (
                    <MenuItem
                        key={notification.id}
                        sx={{ p: 0, '&:hover': { bgcolor: 'action.hover' } }}
                        onClick={onClose}
                    >
                        <NotificationItem notification={notification} />
                    </MenuItem>
                ))
            )}

            {notifications.length > 10 && (
                <>
                    <Divider />
                    <Box sx={{ p: 1, textAlign: 'center' }}>
                        <Button size="small" sx={{ textTransform: 'none' }}>
                            View all notifications
                        </Button>
                    </Box>
                </>
            )}
        </Menu>
    );
};

export default NotificationDropdown;
