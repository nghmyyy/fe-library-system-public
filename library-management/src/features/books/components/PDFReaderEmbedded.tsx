import { useState, useMemo } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import {
  Box,
  Typography,
  CircularProgress,
  IconButton,
  Stack,
  TextField,
  Button,
  Select,
  MenuItem,
  Paper,
  Fade,
  Chip,
  LinearProgress,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import NavigateBeforeIcon from "@mui/icons-material/NavigateBefore";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import FirstPageIcon from "@mui/icons-material/FirstPage";
import LastPageIcon from "@mui/icons-material/LastPage";
import TranslateIcon from "@mui/icons-material/Translate";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import CheckIcon from "@mui/icons-material/Check";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import CloseIcon from "@mui/icons-material/Close";
import ZoomInIcon from "@mui/icons-material/ZoomIn";
import ZoomOutIcon from "@mui/icons-material/ZoomOut";
import FitScreenIcon from "@mui/icons-material/FitScreen";
import { useParams } from "react-router-dom";
import { translateBookPage } from "../api/books.api";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

// Configure worker - using CDN for version matching
pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`;

type PDFReaderEmbeddedProps = {
  fileUrl: string;
  maxPages?: number;
};

// Language options with flags
const LANGUAGES = [
  { code: "Vietnamese", label: "Vietnamese", flag: "🇻🇳" },
  { code: "English", label: "English", flag: "🇺🇸" },
  { code: "French", label: "French", flag: "🇫🇷" },
  { code: "Spanish", label: "Spanish", flag: "🇪🇸" },
  { code: "German", label: "German", flag: "🇩🇪" },
  { code: "Japanese", label: "Japanese", flag: "🇯🇵" },
  { code: "Korean", label: "Korean", flag: "🇰🇷" },
  { code: "Chinese", label: "Chinese", flag: "🇨🇳" },
];

export const PDFReaderEmbedded = ({
  fileUrl,
  maxPages = 10,
}: PDFReaderEmbeddedProps) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const [numPages, setNumPages] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageInput, setPageInput] = useState("1");
  const [loadError, setLoadError] = useState<string | null>(null);

  // Translation State
  const { id } = useParams<{ id: string }>();
  const [showTranslator, setShowTranslator] = useState(false);
  const [targetLanguage, setTargetLanguage] = useState("Vietnamese");
  const [translatedText, setTranslatedText] = useState("");
  const [isTranslating, setIsTranslating] = useState(false);
  const [translatedPage, setTranslatedPage] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  // Zoom State
  const [zoom, setZoom] = useState(100); // percentage
  const ZOOM_MIN = 50;
  const ZOOM_MAX = 200;
  const ZOOM_STEP = 25;

  const handleTranslate = async () => {
    if (!id) return;
    setIsTranslating(true);
    setTranslatedText("");
    try {
      const response = await translateBookPage(id, currentPage, targetLanguage);
      setTranslatedText(response.translatedText);
      setTranslatedPage(currentPage);
    } catch (error) {
      console.error("Translation failed", error);
      setTranslatedText("Failed to translate page. Please try again.");
    } finally {
      setIsTranslating(false);
    }
  };

  const handleCopyTranslation = async () => {
    try {
      await navigator.clipboard.writeText(translatedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      console.error("Failed to copy");
    }
  };

  const handleClearTranslation = () => {
    setTranslatedText("");
    setTranslatedPage(null);
  };

  // Memoize options to avoid unnecessary reloads
  const options = useMemo(
    () => ({
      cMapUrl: `https://unpkg.com/pdfjs-dist@${pdfjs.version}/cmaps/`,
      cMapPacked: true,
      standardFontDataUrl: `https://unpkg.com/pdfjs-dist@${pdfjs.version}/standard_fonts/`,
      isEvalSupported: false,
    }),
    []
  );

  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
    setLoadError(null);
  };

  const onDocumentLoadError = (error: Error) => {
    console.error("PDF Load Error:", error);
    setLoadError(error.message);
  };

  const maxAvailablePages = numPages ? Math.min(numPages, maxPages) : maxPages;

  const handlePrevPage = () => {
    if (currentPage > 1) {
      const newPage = currentPage - 1;
      setCurrentPage(newPage);
      setPageInput(String(newPage));
    }
  };

  const handleNextPage = () => {
    if (currentPage < maxAvailablePages) {
      const newPage = currentPage + 1;
      setCurrentPage(newPage);
      setPageInput(String(newPage));
    }
  };

  const handleFirstPage = () => {
    setCurrentPage(1);
    setPageInput("1");
  };

  const handleLastPage = () => {
    setCurrentPage(maxAvailablePages);
    setPageInput(String(maxAvailablePages));
  };

  const handlePageInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPageInput(e.target.value);
  };

  const handlePageInputSubmit = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      const pageNum = parseInt(pageInput);
      if (pageNum >= 1 && pageNum <= maxAvailablePages) {
        setCurrentPage(pageNum);
      } else {
        setPageInput(String(currentPage));
      }
    }
  };

  // Zoom handlers
  const handleZoomIn = () => {
    setZoom((prev) => Math.min(prev + ZOOM_STEP, ZOOM_MAX));
  };

  const handleZoomOut = () => {
    setZoom((prev) => Math.max(prev - ZOOM_STEP, ZOOM_MIN));
  };

  const handleZoomReset = () => {
    setZoom(100);
  };

  const handleFitWidth = () => {
    // Fit to container width
    setZoom(100);
  };

  const selectedLang = LANGUAGES.find((l) => l.code === targetLanguage);

  // Calculate base PDF width based on translator visibility
  const basePdfWidth = showTranslator && !isMobile
    ? Math.min(window.innerWidth - 500, 500)
    : Math.min(window.innerWidth - 100, 750);

  // Apply zoom to PDF width
  const pdfWidth = Math.round(basePdfWidth * (zoom / 100));

  return (
    <Box sx={{ width: "100%" }}>
      {/* Translation Toggle Button - Centered */}
      {numPages && (
        <Box sx={{ display: "flex", justifyContent: "center", mb: 2 }}>
          <Button
            variant={showTranslator ? "contained" : "outlined"}
            startIcon={<TranslateIcon />}
            onClick={() => setShowTranslator(!showTranslator)}
            sx={{
              borderRadius: 2,
              textTransform: "none",
              fontWeight: 600,
              px: 3,
              py: 1,
              bgcolor: showTranslator ? "var(--blue-500)" : "transparent",
              borderColor: "var(--blue-500)",
              color: showTranslator ? "white" : "var(--blue-500)",
              "&:hover": {
                bgcolor: showTranslator ? "var(--blue-700)" : "rgba(74,111,165,0.08)",
                borderColor: "var(--blue-700)",
              },
            }}
          >
            {showTranslator ? "Hide Translator" : `Translate Page ${currentPage}`}
          </Button>
        </Box>
      )}

      {/* Main Content - Side by Side Layout */}
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", md: showTranslator ? "row" : "column" },
          gap: 3,
          alignItems: { xs: "center", md: showTranslator ? "flex-start" : "center" },
          justifyContent: "center",
        }}
      >
        {/* PDF Viewer Section */}
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            flex: showTranslator && !isMobile ? "0 0 auto" : "1",
            maxWidth: "100%",
          }}
        >
          {/* Scrollable PDF Container */}
          <Box
            sx={{
              maxWidth: showTranslator && !isMobile ? 550 : "100%",
              maxHeight: "70vh",
              overflow: "auto",
              borderRadius: 2,
              border: "1px solid",
              borderColor: "divider",
              bgcolor: (theme) =>
                theme.palette.mode === "dark" ? "rgba(0,0,0,0.2)" : "#f5f5f5",
              mb: 2,
              "&::-webkit-scrollbar": {
                width: 8,
                height: 8,
              },
              "&::-webkit-scrollbar-track": {
                bgcolor: "transparent",
              },
              "&::-webkit-scrollbar-thumb": {
                bgcolor: "rgba(102, 126, 234, 0.3)",
                borderRadius: 4,
                "&:hover": {
                  bgcolor: "rgba(102, 126, 234, 0.5)",
                },
              },
            }}
          >
            <Document
              file={fileUrl}
              onLoadSuccess={onDocumentLoadSuccess}
              onLoadError={onDocumentLoadError}
              options={options}
              loading={
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    py: 4,
                    gap: 2,
                  }}
                >
                  <CircularProgress sx={{ color: "var(--blue-500)" }} />
                  <Typography variant="body2" color="text.secondary">
                    Loading PDF...
                  </Typography>
                </Box>
              }
              error={
                <Box sx={{ py: 4, color: "error.main", textAlign: "center" }}>
                  <Typography variant="h6" gutterBottom>
                    Failed to load PDF
                  </Typography>
                  {loadError && (
                    <Typography variant="body2" sx={{ mt: 1, color: "text.secondary" }}>
                      {loadError}
                    </Typography>
                  )}
                </Box>
              }
            >
              <Box
                sx={{
                  boxShadow: 3,
                  bgcolor: "white",
                  mb: 2,
                  border: "1px solid #e0e0e0",
                  borderRadius: 1,
                  transition: "all 0.3s ease",
                }}
              >
                <Page
                  pageNumber={currentPage}
                  renderTextLayer={true}
                  renderAnnotationLayer={true}
                  width={pdfWidth}
                  loading={
                    <Box sx={{ py: 8, textAlign: "center", bgcolor: "#f5f5f5", width: pdfWidth }}>
                      <CircularProgress size={40} sx={{ color: "var(--blue-500)" }} />
                      <Typography variant="body2" sx={{ mt: 2 }}>
                        Loading page {currentPage}...
                      </Typography>
                    </Box>
                  }
                  error={
                    <Box sx={{ py: 4, textAlign: "center", bgcolor: "#fff3e0" }}>
                      <Typography variant="body2" color="warning.dark">
                        Failed to render page
                      </Typography>
                    </Box>
                  }
                  onLoadError={(error) => {
                    console.error(`Page ${currentPage} load error:`, error);
                  }}
                />
              </Box>
            </Document>
          </Box>

          {/* Page Navigation Controls */}
          {numPages && (
            <Stack spacing={1} alignItems="center">
              <Stack direction="row" spacing={1} alignItems="center">
                <IconButton
                  onClick={handleFirstPage}
                  disabled={currentPage === 1}
                  size="small"
                  sx={{
                    bgcolor: "rgba(102, 126, 234, 0.1)",
                    "&:hover": { bgcolor: "rgba(102, 126, 234, 0.2)" },
                    "&:disabled": { bgcolor: "var(--gray-200)" },
                  }}
                >
                  <FirstPageIcon fontSize="small" />
                </IconButton>

                <IconButton
                  onClick={handlePrevPage}
                  disabled={currentPage === 1}
                  size="small"
                  sx={{
                    bgcolor: "rgba(102, 126, 234, 0.1)",
                    "&:hover": { bgcolor: "rgba(102, 126, 234, 0.2)" },
                    "&:disabled": { bgcolor: "var(--gray-200)" },
                  }}
                >
                  <NavigateBeforeIcon fontSize="small" />
                </IconButton>

                <Stack direction="row" spacing={0.5} alignItems="center">
                  <TextField
                    value={pageInput}
                    onChange={handlePageInputChange}
                    onKeyDown={handlePageInputSubmit}
                    size="small"
                    sx={{
                      width: "50px",
                      "& input": { textAlign: "center", fontWeight: 600, fontSize: "0.875rem" },
                    }}
                  />
                  <Typography variant="body2" color="text.secondary">
                    / {maxAvailablePages}
                  </Typography>
                </Stack>

                <IconButton
                  onClick={handleNextPage}
                  disabled={currentPage === maxAvailablePages}
                  size="small"
                  sx={{
                    bgcolor: "rgba(102, 126, 234, 0.1)",
                    "&:hover": { bgcolor: "rgba(102, 126, 234, 0.2)" },
                    "&:disabled": { bgcolor: "var(--gray-200)" },
                  }}
                >
                  <NavigateNextIcon fontSize="small" />
                </IconButton>

                <IconButton
                  onClick={handleLastPage}
                  disabled={currentPage === maxAvailablePages}
                  size="small"
                  sx={{
                    bgcolor: "rgba(102, 126, 234, 0.1)",
                    "&:hover": { bgcolor: "rgba(102, 126, 234, 0.2)" },
                    "&:disabled": { bgcolor: "var(--gray-200)" },
                  }}
                >
                  <LastPageIcon fontSize="small" />
                </IconButton>
              </Stack>

              {/* Zoom Controls */}
              <Stack
                direction="row"
                spacing={1}
                alignItems="center"
                sx={{
                  bgcolor: (theme) =>
                    theme.palette.mode === "dark"
                      ? "rgba(255,255,255,0.05)"
                      : "rgba(0,0,0,0.03)",
                  borderRadius: 2,
                  px: 1.5,
                  py: 0.5,
                }}
              >
                <IconButton
                  onClick={handleZoomOut}
                  disabled={zoom <= ZOOM_MIN}
                  size="small"
                  sx={{
                    color: "text.secondary",
                    "&:hover": { color: "var(--blue-500)", bgcolor: "rgba(102, 126, 234, 0.1)" },
                    "&:disabled": { color: "var(--gray-300)" },
                  }}
                >
                  <ZoomOutIcon fontSize="small" />
                </IconButton>

                <Chip
                  label={`${zoom}%`}
                  size="small"
                  onClick={handleZoomReset}
                  sx={{
                    minWidth: 55,
                    fontWeight: 600,
                    fontSize: "0.75rem",
                    bgcolor: zoom !== 100
                      ? "rgba(102, 126, 234, 0.15)"
                      : "transparent",
                    color: zoom !== 100 ? "var(--blue-500)" : "text.secondary",
                    cursor: "pointer",
                    "&:hover": {
                      bgcolor: "rgba(102, 126, 234, 0.2)",
                    },
                  }}
                />

                <IconButton
                  onClick={handleZoomIn}
                  disabled={zoom >= ZOOM_MAX}
                  size="small"
                  sx={{
                    color: "text.secondary",
                    "&:hover": { color: "var(--blue-500)", bgcolor: "rgba(102, 126, 234, 0.1)" },
                    "&:disabled": { color: "var(--gray-300)" },
                  }}
                >
                  <ZoomInIcon fontSize="small" />
                </IconButton>

                <Box sx={{ width: 1, height: 20, bgcolor: "divider", mx: 0.5 }} />

                <IconButton
                  onClick={handleFitWidth}
                  size="small"
                  title="Fit to width"
                  sx={{
                    color: zoom === 100 ? "var(--blue-500)" : "text.secondary",
                    "&:hover": { color: "var(--blue-500)", bgcolor: "rgba(102, 126, 234, 0.1)" },
                  }}
                >
                  <FitScreenIcon fontSize="small" />
                </IconButton>
              </Stack>

              <Typography variant="caption" color="text.secondary">
                Preview: {maxPages} of {numPages} pages
              </Typography>
            </Stack>
          )}
        </Box>

        {/* Translation Panel - Side by Side on Desktop */}
        <Fade in={showTranslator}>
          <Box
            sx={{
              display: showTranslator ? "block" : "none",
              flex: { xs: "1", md: "1" },
              maxWidth: { xs: "100%", md: 450 },
              minWidth: { xs: "100%", md: 350 },
              position: { xs: "static", md: "sticky" },
              top: 20,
              alignSelf: "flex-start",
            }}
          >
            <Paper
              elevation={0}
              sx={{
                p: 2.5,
                bgcolor: (theme) =>
                  theme.palette.mode === "dark"
                    ? "rgba(255,255,255,0.05)"
                    : "rgba(102,126,234,0.04)",
                borderRadius: 3,
                border: "1px solid",
                borderColor: (theme) =>
                  theme.palette.mode === "dark"
                    ? "rgba(255,255,255,0.1)"
                    : "rgba(102,126,234,0.2)",
                height: "fit-content",
              }}
            >
              {/* Header */}
              <Stack direction="row" alignItems="center" spacing={1.5} mb={2}>
                <Box
                  sx={{
                    width: 32,
                    height: 32,
                    borderRadius: 1.5,
                    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <AutoAwesomeIcon sx={{ color: "white", fontSize: 18 }} />
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="subtitle2" fontWeight={700} color="text.primary">
                    AI Translator
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Page {currentPage}
                  </Typography>
                </Box>
                <Chip
                  label="AI"
                  size="small"
                  sx={{
                    bgcolor: "rgba(102,126,234,0.15)",
                    color: "var(--blue-500)",
                    fontWeight: 700,
                    fontSize: "0.65rem",
                    height: 20,
                  }}
                />
              </Stack>

              {/* Language Selector */}
              <Box sx={{ mb: 2 }}>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  fontWeight={600}
                  sx={{ display: "block", mb: 0.5, textTransform: "uppercase", letterSpacing: 0.5, fontSize: "0.65rem" }}
                >
                  Translate to
                </Typography>
                <Select
                  size="small"
                  value={targetLanguage}
                  onChange={(e) => setTargetLanguage(e.target.value)}
                  fullWidth
                  sx={{
                    borderRadius: 1.5,
                    "& .MuiSelect-select": {
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      py: 1,
                    },
                  }}
                  renderValue={() => (
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <span style={{ fontSize: "1.1rem" }}>{selectedLang?.flag}</span>
                      <span style={{ fontWeight: 500 }}>{selectedLang?.label}</span>
                    </Stack>
                  )}
                >
                  {LANGUAGES.map((lang) => (
                    <MenuItem key={lang.code} value={lang.code}>
                      <Stack direction="row" alignItems="center" spacing={1}>
                        <span style={{ fontSize: "1.1rem" }}>{lang.flag}</span>
                        <span>{lang.label}</span>
                      </Stack>
                    </MenuItem>
                  ))}
                </Select>
              </Box>

              {/* Translate Button */}
              <Button
                variant="contained"
                onClick={handleTranslate}
                disabled={isTranslating}
                fullWidth
                startIcon={
                  isTranslating ? (
                    <CircularProgress size={16} color="inherit" />
                  ) : (
                    <TranslateIcon />
                  )
                }
                sx={{
                  borderRadius: 1.5,
                  textTransform: "none",
                  fontWeight: 600,
                  py: 1.2,
                  mb: 2,
                  bgcolor: "var(--blue-500)",
                  "&:hover": { bgcolor: "var(--blue-700)" },
                  "&:disabled": {
                    bgcolor: "var(--gray-300)",
                    color: "var(--gray-500)",
                  },
                }}
              >
                {isTranslating ? "Translating..." : "Translate This Page"}
              </Button>

              {/* Progress Bar */}
              {isTranslating && (
                <Box sx={{ mb: 2 }}>
                  <LinearProgress
                    sx={{
                      borderRadius: 1,
                      height: 4,
                      bgcolor: "rgba(102,126,234,0.1)",
                      "& .MuiLinearProgress-bar": {
                        bgcolor: "var(--blue-500)",
                      },
                    }}
                  />
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ display: "block", mt: 0.5, textAlign: "center", fontSize: "0.7rem" }}
                  >
                    Analyzing content...
                  </Typography>
                </Box>
              )}

              {/* Translation Result */}
              {translatedText && !isTranslating && (
                <Fade in={true}>
                  <Box>
                    <Stack
                      direction="row"
                      alignItems="center"
                      justifyContent="space-between"
                      mb={1}
                    >
                      <Stack direction="row" alignItems="center" spacing={0.5}>
                        <Typography variant="caption" fontWeight={600} color="text.primary">
                          Result
                        </Typography>
                        {translatedPage && (
                          <Chip
                            label={`P.${translatedPage}`}
                            size="small"
                            sx={{
                              height: 18,
                              fontSize: "0.6rem",
                              bgcolor: "rgba(16,185,129,0.15)",
                              color: "var(--success)",
                            }}
                          />
                        )}
                      </Stack>
                      <Stack direction="row" spacing={0.5}>
                        <IconButton
                          size="small"
                          onClick={handleCopyTranslation}
                          sx={{
                            p: 0.5,
                            color: copied ? "var(--success)" : "text.secondary",
                          }}
                        >
                          {copied ? <CheckIcon sx={{ fontSize: 16 }} /> : <ContentCopyIcon sx={{ fontSize: 16 }} />}
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={handleClearTranslation}
                          sx={{ p: 0.5, color: "text.secondary" }}
                        >
                          <CloseIcon sx={{ fontSize: 16 }} />
                        </IconButton>
                      </Stack>
                    </Stack>

                    <Box
                      sx={{
                        p: 2,
                        bgcolor: (theme) =>
                          theme.palette.mode === "dark" ? "rgba(0,0,0,0.2)" : "white",
                        borderRadius: 1.5,
                        maxHeight: 400,
                        overflowY: "auto",
                        border: "1px solid",
                        borderColor: "divider",
                      }}
                    >
                      <Typography
                        variant="body2"
                        sx={{
                          whiteSpace: "pre-wrap",
                          lineHeight: 1.7,
                          color: "text.primary",
                          fontSize: "0.85rem",
                        }}
                      >
                        {translatedText}
                      </Typography>
                    </Box>

                    {copied && (
                      <Typography
                        variant="caption"
                        sx={{ display: "block", mt: 0.5, color: "var(--success)", fontSize: "0.7rem" }}
                      >
                        ✓ Copied
                      </Typography>
                    )}
                  </Box>
                </Fade>
              )}

              {/* Empty State */}
              {!translatedText && !isTranslating && (
                <Box
                  sx={{
                    p: 3,
                    textAlign: "center",
                    bgcolor: (theme) =>
                      theme.palette.mode === "dark" ? "rgba(0,0,0,0.1)" : "rgba(0,0,0,0.02)",
                    borderRadius: 1.5,
                  }}
                >
                  <TranslateIcon sx={{ fontSize: 32, color: "text.disabled", mb: 1 }} />
                  <Typography variant="body2" color="text.secondary" sx={{ fontSize: "0.8rem" }}>
                    Click "Translate This Page" to see the translation here
                  </Typography>
                </Box>
              )}
            </Paper>
          </Box>
        </Fade>
      </Box>
    </Box>
  );
};
