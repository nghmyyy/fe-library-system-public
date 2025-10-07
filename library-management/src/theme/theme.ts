import { createTheme } from "@mui/material/styles";

const getCssVar = (name: string, fallback: string): string => {
  if (typeof window === "undefined") return fallback;
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
  return value || fallback;
};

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
    getCssVar("--shadow-6", "0 1.5px 3px rgba(0,0,0,0.07)"),
    getCssVar("--shadow-7", "0 2px 4px rgba(0,0,0,0.08)"),
    getCssVar("--shadow-8", "0 2.5px 5px rgba(0,0,0,0.09)"),
    getCssVar("--shadow-9", "0 3px 6px rgba(0,0,0,0.10)"),
    getCssVar("--shadow-10", "0 3.5px 7px rgba(0,0,0,0.11)"),
    getCssVar("--shadow-11", "0 4px 8px rgba(0,0,0,0.12)"),
    getCssVar("--shadow-12", "0 4.5px 9px rgba(0,0,0,0.13)"),
    getCssVar("--shadow-13", "0 5px 10px rgba(0,0,0,0.14)"),
    getCssVar("--shadow-14", "0 5.5px 11px rgba(0,0,0,0.15)"),
    getCssVar("--shadow-15", "0 6px 12px rgba(0,0,0,0.16)"),
    getCssVar("--shadow-16", "0 6.5px 13px rgba(0,0,0,0.17)"),
    getCssVar("--shadow-17", "0 7px 14px rgba(0,0,0,0.18)"),
    getCssVar("--shadow-18", "0 7.5px 15px rgba(0,0,0,0.19)"),
    getCssVar("--shadow-19", "0 8px 16px rgba(0,0,0,0.20)"),
    getCssVar("--shadow-20", "0 8.5px 17px rgba(0,0,0,0.21)"),
    getCssVar("--shadow-21", "0 9px 18px rgba(0,0,0,0.22)"),
    getCssVar("--shadow-22", "0 9.5px 19px rgba(0,0,0,0.23)"),
    getCssVar("--shadow-23", "0 10px 20px rgba(0,0,0,0.24)"),
    getCssVar("--shadow-24", "0 10.5px 21px rgba(0,0,0,0.25)"),
    getCssVar("--shadow-25", "0 11px 22px rgba(0,0,0,0.26)"),
  ],
});
