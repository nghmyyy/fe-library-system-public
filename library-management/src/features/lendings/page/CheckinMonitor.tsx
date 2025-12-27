import { useEffect, useState, useRef } from 'react';
import { Box, Paper, Typography, Button, Container, Card, CardContent, Divider, Chip, Stack } from '@mui/material';
import { socketService } from '../../../services/socket.service';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useNavigate } from 'react-router-dom';
import { useAppSelector } from '../../../store/hooks';

interface CheckedInBook {
    book_item_barcode: string;
    book_title: string;
    book_author: string;
    fine_created: boolean;
    checked_in_at: string;
    rack_info: {
        location_identifier: string;
        description?: string;
        category?: string;
    } | null;
}

export const CheckinMonitor = () => {
    const navigate = useNavigate();
    const [checkedInBooks, setCheckedInBooks] = useState<CheckedInBook[]>([]);
    const latestBookRef = useRef<HTMLDivElement>(null);
    const isSocketConnected = useAppSelector((state) => state.notifications.isConnected);

    useEffect(() => {
        if (!isSocketConnected) return;

        console.log('Socket connected, subscribing to check-in events...');

        // Subscribe to events
        const unsubscribeCheckin = socketService.onBookCheckedIn((data: any) => {
            console.log('Book checked in event:', data);
            setCheckedInBooks(prev => [data, ...prev]);
        });

        return () => {
            unsubscribeCheckin();
        };
    }, [isSocketConnected]);

    const handleFinish = () => {
        navigate('/app/manage-lendings');
    };

    return (
        <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
            <Button
                startIcon={<ArrowBackIcon />}
                onClick={handleFinish}
                sx={{ mb: 2 }}
            >
                Back to Lendings
            </Button>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '300px 1fr' }, gap: 3 }}>

                {/* Left Column: Status info */}
                <Paper elevation={3} sx={{ p: 3, textAlign: 'center', height: 'fit-content' }}>
                    <Typography variant="h6" gutterBottom>
                        Check-in Monitor
                    </Typography>
                    <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                        Listening for check-ins from your account...
                    </Typography>

                    <Box sx={{ mt: 3 }}>
                        <Stack direction="column" spacing={2} alignItems="center">
                            <Chip
                                icon={<CheckCircleIcon />}
                                label="Active"
                                color="success"
                                variant="filled"
                                sx={{ width: '100%' }}
                            />
                            <Typography variant="caption" color="text.secondary">
                                Scan books using the mobile app logged in as the same user.
                            </Typography>
                        </Stack>
                    </Box>
                </Paper>

                {/* Right Column: Check-in Activity */}
                <Box>
                    {/* Latest Book (Featured) */}
                    {checkedInBooks.length > 0 && (
                        <Card sx={{ mb: 3, borderLeft: '6px solid #4caf50' }} ref={latestBookRef}>
                            <CardContent>
                                <Typography variant="overline" color="success.main" sx={{ fontWeight: 'bold' }}>
                                    LATEST CHECK-IN
                                </Typography>
                                <Typography variant="h4" component="div" gutterBottom>
                                    {checkedInBooks[0].book_title}
                                </Typography>
                                <Typography variant="h6" color="text.secondary" gutterBottom>
                                    by {checkedInBooks[0].book_author}
                                </Typography>

                                <Divider sx={{ my: 2 }} />

                                <Stack direction="row" spacing={4} sx={{ mt: 2 }}>
                                    <Box>
                                        <Typography variant="caption" color="text.secondary">BARCODE</Typography>
                                        <Typography variant="h6">{checkedInBooks[0].book_item_barcode}</Typography>
                                    </Box>

                                    <Box>
                                        <Typography variant="caption" color="text.secondary">RETURN TO RACK</Typography>
                                        <Typography variant="h5" color="primary.main" sx={{ fontWeight: 'bold' }}>
                                            {checkedInBooks[0].rack_info?.location_identifier || 'Unassigned'}
                                        </Typography>
                                        {checkedInBooks[0].rack_info?.description && (
                                            <Typography variant="body2" color="text.secondary">
                                                {checkedInBooks[0].rack_info.description}
                                            </Typography>
                                        )}
                                    </Box>
                                </Stack>

                                {checkedInBooks[0].fine_created && (
                                    <Chip label="Overdue Fine Applied" color="error" size="small" sx={{ mt: 2 }} />
                                )}
                            </CardContent>
                        </Card>
                    )}

                    <Typography variant="h6" sx={{ mb: 2 }}>Session History ({checkedInBooks.length})</Typography>

                    {checkedInBooks.length === 0 ? (
                        <Paper sx={{ p: 4, textAlign: 'center', color: 'text.secondary' }}>
                            <Typography>No books checked in yet this session.</Typography>
                        </Paper>
                    ) : (
                        <Stack spacing={2}>
                            {checkedInBooks.slice(1).map((book, index) => (
                                <Paper key={index} sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <Box>
                                        <Typography variant="subtitle1">{book.book_title}</Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            {book.book_item_barcode} • Rack: {book.rack_info?.location_identifier || 'N/A'}
                                        </Typography>
                                    </Box>
                                    <Box sx={{ textAlign: 'right' }}>
                                        <Typography variant="caption" component="div">
                                            {new Date(book.checked_in_at).toLocaleTimeString()}
                                        </Typography>
                                        {book.fine_created && (
                                            <Typography variant="caption" color="error">Fine Applied</Typography>
                                        )}
                                    </Box>
                                </Paper>
                            ))}
                        </Stack>
                    )}
                </Box>
            </Box>
        </Container>
    );
};
