import { createTheme } from "@mui/material/styles";

const getCssVar = (name: string, fallback: string): string => {
  if (typeof window === "undefined") return fallback;
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
  return value || fallback;
};

// Light theme using CSS variables
export const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: getCssVar("--primary", "#4a6fa5"),
      light: getCssVar("--primary-light", "#729fcf"),
      dark: getCssVar("--primary-active", "#2e4f72"),
      contrastText: getCssVar("--text-inverse", "#ffffff"),
    },
    secondary: {
      main: getCssVar("--secondary", "#729fcf"),
      light: getCssVar("--secondary-light", "#b8dcf2"),
      dark: getCssVar("--secondary-hover", "#4a6fa5"),
      contrastText: getCssVar("--text-inverse", "#ffffff"),
    },
    success: {
      main: getCssVar("--success", "#10b981"),
      light: getCssVar("--success-light", "#d1fae5"),
      dark: getCssVar("--success-dark", "#047857"),
    },
    warning: {
      main: getCssVar("--warning", "#f59e0b"),
      light: getCssVar("--warning-light", "#fef3c7"),
      dark: getCssVar("--warning-dark", "#d97706"),
    },
    error: {
      main: getCssVar("--error", "#ef4444"),
      light: getCssVar("--error-light", "#fee2e2"),
      dark: getCssVar("--error-dark", "#dc2626"),
    },
    info: {
      main: getCssVar("--info", "#4a6fa5"),
      light: getCssVar("--info-light", "#e8f4fd"),
      dark: getCssVar("--info-dark", "#2e4f72"),
    },
    text: {
      primary: getCssVar("--text-primary", "#2e4f72"),
      secondary: getCssVar("--text-secondary", "#475569"),
      disabled: getCssVar("--text-disabled", "#cbd5e1"),
    },
    background: {
      default: getCssVar("--bg-primary", "#ffffff"),
      paper: getCssVar("--surface", "#ffffff"),
    },
    divider: getCssVar("--border-light", "#e2e8f0"),
    action: {
      active: getCssVar("--text-secondary", "#475569"),
      hover: getCssVar("--surface-hover", "#f0f8ff"),
      selected: getCssVar("--surface-pressed", "#e8f4fd"),
      disabled: getCssVar("--text-disabled", "#cbd5e1"),
      disabledBackground: getCssVar("--surface-disabled", "#f1f5f9"),
    },
  },
  typography: {
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    h1: { fontSize: "2.5rem", fontWeight: 600 },
    h2: { fontSize: "2rem", fontWeight: 600 },
    h3: { fontSize: "1.5rem", fontWeight: 600 },
    h4: { fontSize: "1.25rem", fontWeight: 600 },
    h5: { fontSize: "1.125rem", fontWeight: 600 },
    h6: { fontSize: "1rem", fontWeight: 600 },
    body1: { color: getCssVar("--text-secondary", "#475569") },
  },
  shape: {
    borderRadius: 12,
  },
  shadows: [
    "none",
    getCssVar("--shadow-sm", "0 1px 2px rgba(0,0,0,0.05)"),
    getCssVar("--shadow-md", "0 4px 6px rgba(0,0,0,0.1)"),
    getCssVar("--shadow-lg", "0 10px 15px rgba(0,0,0,0.1)"),
    getCssVar("--shadow-xl", "0 20px 25px rgba(0,0,0,0.1)"),
    getCssVar("--shadow-sm", "0 1px 2px rgba(0,0,0,0.05)"),
    getCssVar("--shadow-sm", "0 1px 2px rgba(0,0,0,0.05)"),
    getCssVar("--shadow-md", "0 4px 6px rgba(0,0,0,0.1)"),
    getCssVar("--shadow-md", "0 4px 6px rgba(0,0,0,0.1)"),
    getCssVar("--shadow-lg", "0 10px 15px rgba(0,0,0,0.1)"),
    getCssVar("--shadow-lg", "0 10px 15px rgba(0,0,0,0.1)"),
    getCssVar("--shadow-xl", "0 20px 25px rgba(0,0,0,0.1)"),
    getCssVar("--shadow-xl", "0 20px 25px rgba(0,0,0,0.1)"),
    getCssVar("--shadow-xl", "0 20px 25px rgba(0,0,0,0.1)"),
    getCssVar("--shadow-xl", "0 20px 25px rgba(0,0,0,0.1)"),
    getCssVar("--shadow-xl", "0 20px 25px rgba(0,0,0,0.1)"),
    getCssVar("--shadow-xl", "0 20px 25px rgba(0,0,0,0.1)"),
    getCssVar("--shadow-xl", "0 20px 25px rgba(0,0,0,0.1)"),
    getCssVar("--shadow-xl", "0 20px 25px rgba(0,0,0,0.1)"),
    getCssVar("--shadow-xl", "0 20px 25px rgba(0,0,0,0.1)"),
    getCssVar("--shadow-xl", "0 20px 25px rgba(0,0,0,0.1)"),
    getCssVar("--shadow-xl", "0 20px 25px rgba(0,0,0,0.1)"),
    getCssVar("--shadow-xl", "0 20px 25px rgba(0,0,0,0.1)"),
    getCssVar("--shadow-xl", "0 20px 25px rgba(0,0,0,0.1)"),
    getCssVar("--shadow-xl", "0 20px 25px rgba(0,0,0,0.1)"),
  ],
});

// Dark theme that will read from CSS variables when [data-theme="dark"]
export const darkTheme = createTheme({
  palette: {
    mode: "dark",
    primary: {
      main: getCssVar("--primary", "#4a6fa5"),
      light: getCssVar("--primary-light", "#729fcf"),
      dark: getCssVar("--primary-active", "#2e4f72"),
      contrastText: getCssVar("--text-inverse", "#ffffff"),
    },
    secondary: {
      main: getCssVar("--secondary", "#729fcf"),
      light: getCssVar("--secondary-light", "#b8dcf2"),
      dark: getCssVar("--secondary-hover", "#4a6fa5"),
      contrastText: getCssVar("--text-inverse", "#ffffff"),
    },
    success: {
      main: getCssVar("--success", "#34d399"),
      light: getCssVar("--success-light", "rgba(52, 211, 153, 0.15)"),
      dark: getCssVar("--success-dark", "#6ee7b7"),
    },
    warning: {
      main: getCssVar("--warning", "#fbbf24"),
      light: getCssVar("--warning-light", "rgba(251, 191, 36, 0.15)"),
      dark: getCssVar("--warning-dark", "#fde68a"),
    },
    error: {
      main: getCssVar("--error", "#f87171"),
      light: getCssVar("--error-light", "rgba(248, 113, 113, 0.15)"),
      dark: getCssVar("--error-dark", "#fca5a5"),
    },
    info: {
      main: getCssVar("--info", "#729fcf"),
      light: getCssVar("--info-light", "rgba(114, 159, 207, 0.15)"),
      dark: getCssVar("--info-dark", "#87ceeb"),
    },
    text: {
      primary: getCssVar("--text-primary", "#f1f5f9"),
      secondary: getCssVar("--text-secondary", "#cbd5e1"),
      disabled: getCssVar("--text-disabled", "#64748b"),
    },
    background: {
      default: getCssVar("--bg-primary", "#0f172a"),
      paper: getCssVar("--surface", "#1e293b"),
    },
    divider: getCssVar("--border-light", "#334155"),
    action: {
      active: getCssVar("--text-secondary", "#cbd5e1"),
      hover: getCssVar("--surface-hover", "#334155"),
      selected: getCssVar("--surface-pressed", "#475569"),
      disabled: getCssVar("--text-disabled", "#64748b"),
      disabledBackground: getCssVar("--surface-disabled", "#334155"),
    },
  },
  typography: {
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    h1: { fontSize: "2.5rem", fontWeight: 600 },
    h2: { fontSize: "2rem", fontWeight: 600 },
    h3: { fontSize: "1.5rem", fontWeight: 600 },
    h4: { fontSize: "1.25rem", fontWeight: 600 },
    h5: { fontSize: "1.125rem", fontWeight: 600 },
    h6: { fontSize: "1rem", fontWeight: 600 },
    body1: { color: getCssVar("--text-secondary", "#cbd5e1") },
  },
  shape: {
    borderRadius: 12,
  },
  shadows: [
    "none",
    getCssVar("--shadow-sm", "0 1px 2px 0 rgba(0, 0, 0, 0.3)"),
    getCssVar("--shadow-md", "0 4px 6px -1px rgba(0, 0, 0, 0.4)"),
    getCssVar("--shadow-lg", "0 10px 15px -3px rgba(0, 0, 0, 0.5)"),
    getCssVar("--shadow-xl", "0 20px 25px -5px rgba(0, 0, 0, 0.6)"),
    getCssVar("--shadow-sm", "0 1px 2px 0 rgba(0, 0, 0, 0.3)"),
    getCssVar("--shadow-sm", "0 1px 2px 0 rgba(0, 0, 0, 0.3)"),
    getCssVar("--shadow-md", "0 4px 6px -1px rgba(0, 0, 0, 0.4)"),
    getCssVar("--shadow-md", "0 4px 6px -1px rgba(0, 0, 0, 0.4)"),
    getCssVar("--shadow-lg", "0 10px 15px -3px rgba(0, 0, 0, 0.5)"),
    getCssVar("--shadow-lg", "0 10px 15px -3px rgba(0, 0, 0, 0.5)"),
    getCssVar("--shadow-xl", "0 20px 25px -5px rgba(0, 0, 0, 0.6)"),
    getCssVar("--shadow-xl", "0 20px 25px -5px rgba(0, 0, 0, 0.6)"),
    getCssVar("--shadow-xl", "0 20px 25px -5px rgba(0, 0, 0, 0.6)"),
    getCssVar("--shadow-xl", "0 20px 25px -5px rgba(0, 0, 0, 0.6)"),
    getCssVar("--shadow-xl", "0 20px 25px -5px rgba(0, 0, 0, 0.6)"),
    getCssVar("--shadow-xl", "0 20px 25px -5px rgba(0, 0, 0, 0.6)"),
    getCssVar("--shadow-xl", "0 20px 25px -5px rgba(0, 0, 0, 0.6)"),
    getCssVar("--shadow-xl", "0 20px 25px -5px rgba(0, 0, 0, 0.6)"),
    getCssVar("--shadow-xl", "0 20px 25px -5px rgba(0, 0, 0, 0.6)"),
    getCssVar("--shadow-xl", "0 20px 25px -5px rgba(0, 0, 0, 0.6)"),
    getCssVar("--shadow-xl", "0 20px 25px -5px rgba(0, 0, 0, 0.6)"),
    getCssVar("--shadow-xl", "0 20px 25px -5px rgba(0, 0, 0, 0.6)"),
    getCssVar("--shadow-xl", "0 20px 25px -5px rgba(0, 0, 0, 0.6)"),
    getCssVar("--shadow-xl", "0 20px 25px -5px rgba(0, 0, 0, 0.6)"),
  ],
});
