import { createTheme } from "@mui/material/styles";



// Common Component Overrides
const getComponentOverrides = (mode: "light" | "dark") => ({
  MuiButton: {
    styleOverrides: {
      root: {
        borderRadius: "99px", // Pill shaped
        textTransform: "none" as const,
        fontWeight: 600,
        fontSize: "0.95rem",
        boxShadow: "none",
        padding: "8px 20px",
        transition: "all 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275)",
        "&:hover": {
          boxShadow:
            mode === "light"
              ? "0 4px 12px rgba(124, 58, 237, 0.25)"
              : "0 4px 12px rgba(139, 92, 246, 0.3)",
          transform: "translateY(-1px)",
        },
      },
      containedPrimary: {
        background: `linear-gradient(135deg, ${
          mode === "light" ? "#8b5cf6" : "#7c3aed"
        }, ${mode === "light" ? "#6d28d9" : "#5b21b6"})`,
      },
    },
  },
  MuiCard: {
    styleOverrides: {
      root: {
        borderRadius: "16px",
        boxShadow:
          mode === "light"
            ? "0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)"
            : "0 4px 6px -1px rgba(0, 0, 0, 0.5)",
        backgroundImage: "none",
        border: `1px solid ${
          mode === "light" ? "rgba(226, 232, 240, 0.8)" : "rgba(63, 63, 70, 0.4)"
        }`,
      },
    },
  },
  MuiTextField: {
    styleOverrides: {
      root: {
        "& .MuiOutlinedInput-root": {
          borderRadius: "12px",
          "& fieldset": {
            borderColor:
              mode === "light" ? "rgba(203, 213, 225, 0.6)" : "rgba(82, 82, 91, 0.6)",
          },
        },
      },
    },
  },
  MuiPaper: {
    styleOverrides: {
      root: {
        backgroundImage: "none",
      },
    },
  },
});

export const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#8b5cf6", // Violet 500
      light: "#a78bfa",
      dark: "#6d28d9",
      contrastText: "#ffffff",
    },
    secondary: {
      main: "#06b6d4", // Cyan 500
      light: "#67e8f9",
      dark: "#0891b2",
      contrastText: "#ffffff",
    },
    success: {
      main: "#10b981",
      light: "#34d399",
      dark: "#047857",
    },
    warning: {
      main: "#f59e0b",
      light: "#fbbf24",
      dark: "#b45309",
    },
    error: {
      main: "#ef4444",
      light: "#f87171",
      dark: "#b91c1c",
    },
    info: {
      main: "#3b82f6",
      light: "#60a5fa",
      dark: "#1d4ed8",
    },
    background: {
      default: "#ffffff",
      paper: "#ffffff",
    },
    text: {
      primary: "#0f172a", // Slate 900
      secondary: "#64748b", // Slate 500
      disabled: "#cbd5e1",
    },
    divider: "#e2e8f0",
  },
  typography: {
    fontFamily: '"Inter", "Outfit", sans-serif',
    h1: { fontFamily: '"Outfit", sans-serif', fontWeight: 700 },
    h2: { fontFamily: '"Outfit", sans-serif', fontWeight: 700 },
    h3: { fontFamily: '"Outfit", sans-serif', fontWeight: 700 },
    h4: { fontFamily: '"Outfit", sans-serif', fontWeight: 600 },
    h5: { fontFamily: '"Outfit", sans-serif', fontWeight: 600 },
    h6: { fontFamily: '"Outfit", sans-serif', fontWeight: 600 },
    button: { fontFamily: '"Inter", sans-serif', fontWeight: 600 },
  },
  shape: {
    borderRadius: 12,
  },
  components: getComponentOverrides("light"),
});

// Dark Theme tailored for Zinc palette
export const darkTheme = createTheme({
  palette: {
    mode: "dark",
    primary: {
      main: "#8b5cf6", // Violet 500
      light: "#a78bfa",
      dark: "#6d28d9",
      contrastText: "#ffffff",
    },
    secondary: {
      main: "#06b6d4",
      light: "#67e8f9",
      dark: "#0891b2",
      contrastText: "#ffffff",
    },
    background: {
      default: "#09090b", // Zinc 950
      paper: "#18181b", // Zinc 900
    },
    text: {
      primary: "#fafafa",
      secondary: "#a1a1aa",
      disabled: "#52525b",
    },
    divider: "#27272a",
  },
  typography: {
    fontFamily: '"Inter", "Outfit", sans-serif',
    h1: { fontFamily: '"Outfit", sans-serif', fontWeight: 700 },
    h2: { fontFamily: '"Outfit", sans-serif', fontWeight: 700 },
    h3: { fontFamily: '"Outfit", sans-serif', fontWeight: 700 },
    h4: { fontFamily: '"Outfit", sans-serif', fontWeight: 600 },
    h5: { fontFamily: '"Outfit", sans-serif', fontWeight: 600 },
    button: { fontFamily: '"Inter", sans-serif', fontWeight: 600 },
  },
  shape: {
    borderRadius: 12,
  },
  components: getComponentOverrides("dark"),
});

