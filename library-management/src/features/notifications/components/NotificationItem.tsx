import React from 'react';
import { Box, Typography, Avatar } from '@mui/material';
import {
    CheckCircle as CheckCircleIcon,
    Cancel as CancelIcon,
    LibraryBooks as LibraryBooksIcon,
    Warning as WarningIcon,
} from '@mui/icons-material';
import { useAppDispatch } from '../../../store/hooks';
import { markAsRead, type Notification } from '../slice/notificationSlice';
import { useNavigate } from 'react-router-dom';

interface NotificationItemProps {
    notification: Notification;
}

const NotificationItem: React.FC<NotificationItemProps> = ({ notification }) => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();

    const getIcon = () => {
        switch (notification.type) {
            case 'lending_request':
                return <LibraryBooksIcon sx={{ color: 'primary.main' }} />;
            case 'lending_rejected':
                return <CancelIcon sx={{ color: 'error.main' }} />;
            case 'overdue_book':
                return <WarningIcon sx={{ color: 'warning.main' }} />;
            default:
                return <CheckCircleIcon sx={{ color: 'success.main' }} />;
        }
    };

    const getBackgroundColor = () => {
        return notification.status === 'unread' ? 'action.hover' : 'transparent';
    };

    const handleClick = async () => {
        if (notification.status === 'unread') {
            await dispatch(markAsRead(notification.id));
        }

        // Navigate based on notification type
        if (notification.type === 'lending_request' && notification.request_id) {
            navigate('/lendings'); // Navigate to lendings page where librarians can view requests
        } else if (notification.type === 'lending_rejected' && notification.request_id) {
            navigate('/my-account'); // Navigate to member's account/requests page
        } else if (notification.type === 'overdue_book' && notification.lending_id) {
            navigate('/my-account'); // Navigate to member's borrowed books
        }
    };

    const getRelativeTime = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffInMs = now.getTime() - date.getTime();
        const diffInMins = Math.floor(diffInMs / 60000);
        const diffInHours = Math.floor(diffInMs / 3600000);
        const diffInDays = Math.floor(diffInMs / 86400000);

        if (diffInMins < 1) return 'Just now';
        if (diffInMins < 60) return `${diffInMins}m ago`;
        if (diffInHours < 24) return `${diffInHours}h ago`;
        if (diffInDays < 7) return `${diffInDays}d ago`;
        return date.toLocaleDateString();
    };

    return (
        <Box
            onClick={handleClick}
            sx={{
                display: 'flex',
                gap: 2,
                p: 2,
                width: '100%',
                bgcolor: getBackgroundColor(),
                cursor: 'pointer',
                '&:hover': {
                    bgcolor: 'action.selected',
                },
            }}
        >
            <Avatar sx={{ width: 40, height: 40, bgcolor: 'background.paper' }}>
                {getIcon()}
            </Avatar>

            <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography
                    variant="body2"
                    sx={{
                        fontWeight: notification.status === 'unread' ? 600 : 400,
                        mb: 0.5,
                    }}
                >
                    {notification.content}
                </Typography>

                {notification.book_title && (
                    <Typography variant="caption" color="text.secondary" display="block">
                        Book: {notification.book_title}
                    </Typography>
                )}

                {notification.days_overdue && (
                    <Typography variant="caption" color="error.main" display="block">
                        {notification.days_overdue} days overdue • Fine: ${notification.fine_amount?.toFixed(2)}
                    </Typography>
                )}

                <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
                    {getRelativeTime(notification.created_at)}
                </Typography>
            </Box>

            {notification.status === 'unread' && (
                <Box
                    sx={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        bgcolor: 'primary.main',
                        mt: 1,
                    }}
                />
            )}
        </Box>
    );
};

export default NotificationItem;
