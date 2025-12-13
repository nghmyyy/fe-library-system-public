import { Card, Box, Typography } from "@mui/material";

interface StatCardProps {
  icon: React.ReactNode;
  value: number | string;
  label: string;
  color: string;
}

export default function StatCard({ icon, value, label, color }: StatCardProps) {
  return (
    <Card
      sx={{
        display: "flex",
        alignItems: "center",
        padding: 2,
        boxShadow: 2,
        borderRadius: 2,
        minWidth: "200px",
        backgroundColor: "var(--bg-primary)",
      }}
    >
      <Box
        sx={{
          width: 50,
          height: 50,
          borderRadius: "8px",
          backgroundColor: color,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 20,
          mr: 2,
        }}
      >
        {icon}
      </Box>
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          ml: 1,
          alignItems: "flex-start",
        }}
      >
        <Typography variant="h5" sx={{ fontWeight: "bold", lineHeight: 1 }}>
          {value}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {label}
        </Typography>
      </Box>
    </Card>
  );
}
