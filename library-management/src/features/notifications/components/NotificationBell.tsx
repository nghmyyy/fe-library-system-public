import React from 'react';
import { Badge, IconButton, Box } from '@mui/material';
import NotificationsIcon from '@mui/icons-material/Notifications';
import { useAppSelector } from '../../../store/hooks';
import NotificationDropdown from './NotificationDropdown';

const NotificationBell: React.FC = () => {
    const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
    const unreadCount = useAppSelector((state) => state.notifications.unreadCount);
    const open = Boolean(anchorEl);

    // Debug logging
    React.useEffect(() => {
        console.log('🔔 NotificationBell unreadCount changed to:', unreadCount);
    }, [unreadCount]);

    const handleClick = (event: React.MouseEvent<HTMLElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    return (
        <Box>
            <IconButton
                onClick={handleClick}
                color="inherit"
                aria-label="notifications"
                aria-controls={open ? 'notification-menu' : undefined}
                aria-haspopup="true"
                aria-expanded={open ? 'true' : undefined}
            >
                <Badge badgeContent={unreadCount} color="error">
                    <NotificationsIcon />
                </Badge>
            </IconButton>

            <NotificationDropdown
                anchorEl={anchorEl}
                open={open}
                onClose={handleClose}
            />
        </Box>
    );
};

export default NotificationBell;
