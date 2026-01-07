import { Box, Paper, Typography, Tooltip } from "@mui/material";
import type { Racks } from "../type/racks.type";

type RackVisualMapProps = {
    racks: Racks[];
    onRackClick?: (rack: Racks) => void;
};

export const RackVisualMap = ({ racks, onRackClick }: RackVisualMapProps) => {
    // Mock grouping racks into "Aisles" or generic sections based on Location Identifier
    // For simplicity, we just display them in a grid, but visualized as a "Map"

    return (
        <Paper sx={{ p: 3, mt: 3, bgcolor: "var(--bg-secondary)" }}>
            <Typography variant="h6" gutterBottom>
                Library Floor Map (Mock)
            </Typography>
            <Box
                sx={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))",
                    gap: 2,
                    p: 2,
                    border: "2px dashed #ccc",
                    borderRadius: 2,
                    minHeight: 300,
                    position: 'relative'
                }}
            >
                {/* Entrance Indicator */}
                <Box sx={{ position: 'absolute', bottom: -10, left: '50%', transform: 'translateX(-50%)', bgcolor: 'var(--primary)', color: 'white', px: 2, py: 0.5, borderRadius: 1 }}>
                    Entrance
                </Box>

                {racks.map((rack) => {
                    const fillPercentage = (rack.books_count / rack.capacity) * 100;
                    let color = "success.main";
                    if (fillPercentage > 80) color = "warning.main";
                    if (fillPercentage >= 100) color = "error.main";

                    return (
                        <Tooltip key={rack.id} title={`${rack.location_identifier}: ${rack.books_count}/${rack.capacity} books`}>
                            <Box
                                onClick={() => onRackClick?.(rack)}
                                sx={{
                                    height: 100,
                                    border: "1px solid",
                                    borderColor: "divider",
                                    borderRadius: 1,
                                    bgcolor: "background.paper",
                                    display: "flex",
                                    flexDirection: "column",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    cursor: "pointer",
                                    position: "relative",
                                    overflow: "hidden",
                                    transition: "transform 0.2s",
                                    "&:hover": {
                                        transform: "scale(1.05)",
                                        boxShadow: 2
                                    }
                                }}
                            >
                                <Box
                                    sx={{
                                        position: "absolute",
                                        bottom: 0,
                                        left: 0,
                                        right: 0,
                                        height: `${fillPercentage}%`,
                                        bgcolor: color,
                                        opacity: 0.3,
                                        transition: "height 0.5s ease"
                                    }}
                                />
                                <Typography variant="subtitle1" fontWeight="bold" zIndex={1}>
                                    {rack.location_identifier}
                                </Typography>
                                <Typography variant="caption" color="text.secondary" zIndex={1}>
                                    {rack.category}
                                </Typography>
                            </Box>
                        </Tooltip>
                    );
                })}
            </Box>
        </Paper>
    );
};
