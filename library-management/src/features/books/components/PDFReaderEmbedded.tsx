import { useState } from "react";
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

// Configure worker
pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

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

    const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
        setNumPages(numPages);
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
                loading={
                    <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
                        <CircularProgress sx={{ color: "#667eea" }} />
                    </Box>
                }
                error={
                    <Box sx={{ py: 4, color: "error.main", textAlign: "center" }}>
                        <Typography>Failed to load PDF file.</Typography>
                    </Box>
                }
            >
                <Box
                    sx={{
                        boxShadow: 3,
                        bgcolor: "white",
                        mb: 2,
                    }}
                >
                    <Page
                        pageNumber={currentPage}
                        renderTextLayer
                        renderAnnotationLayer
                        width={Math.min(window.innerWidth - 100, 750)}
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
                            sx={{
                                bgcolor: "rgba(102, 126, 234, 0.1)",
                                "&:hover": { bgcolor: "rgba(102, 126, 234, 0.2)" },
                                "&:disabled": { bgcolor: "#e2e8f0" },
                            }}
                        >
                            <FirstPageIcon />
                        </IconButton>

                        <IconButton
                            onClick={handlePrevPage}
                            disabled={currentPage === 1}
                            sx={{
                                bgcolor: "rgba(102, 126, 234, 0.1)",
                                "&:hover": { bgcolor: "rgba(102, 126, 234, 0.2)" },
                                "&:disabled": { bgcolor: "#e2e8f0" },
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
                            sx={{
                                bgcolor: "rgba(102, 126, 234, 0.1)",
                                "&:hover": { bgcolor: "rgba(102, 126, 234, 0.2)" },
                                "&:disabled": { bgcolor: "#e2e8f0" },
                            }}
                        >
                            <NavigateNextIcon />
                        </IconButton>

                        <IconButton
                            onClick={handleLastPage}
                            disabled={currentPage === maxAvailablePages}
                            sx={{
                                bgcolor: "rgba(102, 126, 234, 0.1)",
                                "&:hover": { bgcolor: "rgba(102, 126, 234, 0.2)" },
                                "&:disabled": { bgcolor: "#e2e8f0" },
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
