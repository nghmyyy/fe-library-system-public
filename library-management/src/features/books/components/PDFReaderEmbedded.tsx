import { useState, useMemo } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import {
  Box,
  Typography,
  CircularProgress,
  IconButton,
  Stack,
  TextField,
} from "@mui/material";
import NavigateBeforeIcon from "@mui/icons-material/NavigateBefore";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import FirstPageIcon from "@mui/icons-material/FirstPage";
import LastPageIcon from "@mui/icons-material/LastPage";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

// Configure worker - using CDN for version matching
pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`;

type PDFReaderEmbeddedProps = {
  fileUrl: string;
  maxPages?: number;
};

export const PDFReaderEmbedded = ({
  fileUrl,
  maxPages = 10,
}: PDFReaderEmbeddedProps) => {
  const [numPages, setNumPages] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageInput, setPageInput] = useState("1");
  const [loadError, setLoadError] = useState<string | null>(null);

  // ✅ Memoize options để tránh unnecessary reloads
  const options = useMemo(
    () => ({
      cMapUrl: `https://unpkg.com/pdfjs-dist@${pdfjs.version}/cmaps/`,
      cMapPacked: true,
      standardFontDataUrl: `https://unpkg.com/pdfjs-dist@${pdfjs.version}/standard_fonts/`,
      isEvalSupported: false,
    }),
    [] // Empty dependency - options không thay đổi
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

  return (
    <Box
      sx={{
        width: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 2,
      }}
    >
      <Document
        file={fileUrl}
        onLoadSuccess={onDocumentLoadSuccess}
        onLoadError={onDocumentLoadError}
        options={options} // ✅ Sử dụng memoized options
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
              Loading PDF... This may take a moment for large files.
            </Typography>
          </Box>
        }
        error={
          <Box sx={{ py: 4, color: "error.main", textAlign: "center" }}>
            <Typography variant="h6" gutterBottom>
              Failed to load PDF file
            </Typography>
            {loadError && (
              <Typography
                variant="body2"
                sx={{ mt: 1, color: "text.secondary" }}
              >
                Error: {loadError}
              </Typography>
            )}
            <Typography variant="body2" sx={{ mt: 2 }}>
              Try{" "}
              <a
                href={fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "var(--blue-500)" }}
              >
                opening the PDF directly
              </a>
            </Typography>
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
          }}
        >
          <Page
            pageNumber={currentPage}
            renderTextLayer={true}
            renderAnnotationLayer={true}
            width={Math.min(window.innerWidth - 100, 750)}
            loading={
              <Box sx={{ py: 8, textAlign: "center", bgcolor: "#f5f5f5" }}>
                <CircularProgress size={40} sx={{ color: "var(--blue-500)" }} />
                <Typography variant="body2" sx={{ mt: 2 }}>
                  Loading page {currentPage}...
                </Typography>
              </Box>
            }
            error={
              <Box sx={{ py: 4, textAlign: "center", bgcolor: "#fff3e0" }}>
                <Typography variant="body2" color="warning.dark">
                  Failed to render page {currentPage}
                </Typography>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ display: "block", mt: 1 }}
                >
                  Some images may not be supported
                </Typography>
              </Box>
            }
            onLoadError={(error) => {
              console.error(`Page ${currentPage} load error:`, error);
            }}
          />
        </Box>
      </Document>

      {/* Page Navigation Controls */}
      {numPages && (
        <Stack spacing={2} alignItems="center" sx={{ width: "100%" }}>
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
              <FirstPageIcon />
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
              <NavigateBeforeIcon />
            </IconButton>

            <Stack direction="row" spacing={1} alignItems="center">
              <TextField
                value={pageInput}
                onChange={handlePageInputChange}
                onKeyDown={handlePageInputSubmit}
                size="small"
                sx={{
                  width: "60px",
                  "& input": {
                    textAlign: "center",
                    fontWeight: 600,
                  },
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
              <NavigateNextIcon />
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
              <LastPageIcon />
            </IconButton>
          </Stack>

          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ fontWeight: 600 }}
          >
            Preview limited to first {maxPages} pages of {numPages} total
          </Typography>
        </Stack>
      )}
    </Box>
  );
};
