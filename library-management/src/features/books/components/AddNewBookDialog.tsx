import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  Typography,
  IconButton,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Stack,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import ImageIcon from "@mui/icons-material/Image";
import { useState } from "react";
import { useAppDispatch } from "../../../store/hooks";
import { addNewBook, getAllBooks } from "../slice/booksSlice";
import { toast } from "react-toastify";

interface AddNewBookDialogProps {
  open: boolean;
  onClose: () => void;
}

export const AddNewBookDialog = ({ open, onClose }: AddNewBookDialogProps) => {
  const dispatch = useAppDispatch();
  const [loading, setLoading] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    title: "",
    author: "",
    isbn: "",
    subject: "",
    publisher: "",
    genre: "",
    description: "",
    format: "PDF",
    status: "Available",
    copies: "1",
    pdfUrl: "",
    coverUrl: "",
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const validateUrl = (url: string): boolean => {
    if (!url) return true; // Empty is valid (optional)
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const handleSubmit = async () => {
    // Validate required fields
    if (!formData.title.trim() || !formData.author.trim()) {
      return;
    }

    // Validate URLs
    if (formData.pdfUrl && !validateUrl(formData.pdfUrl)) {
      return;
    }
    if (formData.coverUrl && !validateUrl(formData.coverUrl)) {
      return;
    }

    // Validate copies
    const copiesNum = parseInt(formData.copies);
    if (isNaN(copiesNum) || copiesNum < 0 || copiesNum > 100) {
      return;
    }

    setLoading(true);

    try {
      // Prepare book data
      const bookData = {
        title: formData.title.trim(),
        author: formData.author.trim(),
        format: formData.format,
        status: formData.status,
        copies: copiesNum,
        ...(formData.isbn.trim() && { isbn: formData.isbn.trim() }),
        ...(formData.subject.trim() && { subject: formData.subject.trim() }),
        ...(formData.publisher.trim() && {
          publisher: formData.publisher.trim(),
        }),
        ...(formData.genre.trim() && { genre: formData.genre.trim() }),
        ...(formData.description.trim() && {
          description: formData.description.trim(),
        }),
        ...(formData.pdfUrl.trim() && { pdfUrl: formData.pdfUrl.trim() }),
        ...(formData.coverUrl.trim() && { coverUrl: formData.coverUrl.trim() }),
      };

      // Send to API
      await dispatch(addNewBook(bookData)).unwrap();
      await dispatch(getAllBooks());
      console.log(bookData);
      toast.success("Add Book successful");
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      // Reset form
      setFormData({
        title: "",
        author: "",
        isbn: "",
        subject: "",
        publisher: "",
        genre: "",
        description: "",
        format: "PDF",
        status: "Available",
        copies: "1",
        pdfUrl: "",
        coverUrl: "",
      });
      onClose();
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          maxHeight: "90vh",
        },
      }}
    >
      <DialogTitle
        sx={{
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          color: "white",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          py: 2,
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          Add New Book
        </Typography>
        <IconButton
          onClick={handleClose}
          disabled={loading}
          sx={{
            color: "white",
            "&:hover": { bgcolor: "rgba(255, 255, 255, 0.1)" },
          }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ mt: 3 }}>
        <Stack spacing={3}>
          {/* Title & Copies Row */}
          <Box sx={{ display: "flex", gap: 2 }}>
            <TextField
              fullWidth
              label="Title"
              required
              value={formData.title}
              onChange={(e) => handleInputChange("title", e.target.value)}
              disabled={loading}
              sx={{ flex: 2 }}
            />
            <TextField
              label="Physical Copies"
              type="number"
              required
              value={formData.copies}
              onChange={(e) => handleInputChange("copies", e.target.value)}
              disabled={loading}
              inputProps={{ min: 0, max: 100 }}
              sx={{ width: "150px" }}
            />
          </Box>

          {/* Author & ISBN Row */}
          <Box sx={{ display: "flex", gap: 2 }}>
            <TextField
              fullWidth
              label="Author"
              required
              value={formData.author}
              onChange={(e) => handleInputChange("author", e.target.value)}
              disabled={loading}
            />
            <TextField
              fullWidth
              label="ISBN"
              value={formData.isbn}
              onChange={(e) => handleInputChange("isbn", e.target.value)}
              disabled={loading}
            />
          </Box>

          {/* Publisher & Genre Row */}
          <Box sx={{ display: "flex", gap: 2 }}>
            <TextField
              fullWidth
              label="Publisher"
              value={formData.publisher}
              onChange={(e) => handleInputChange("publisher", e.target.value)}
              disabled={loading}
            />
            <TextField
              fullWidth
              label="Genre"
              value={formData.genre}
              onChange={(e) => handleInputChange("genre", e.target.value)}
              disabled={loading}
              placeholder="e.g., Fiction, Science, History"
            />
          </Box>

          {/* Subject & Format Row */}
          <Box sx={{ display: "flex", gap: 2 }}>
            <TextField
              fullWidth
              label="Subject"
              value={formData.subject}
              onChange={(e) => handleInputChange("subject", e.target.value)}
              disabled={loading}
            />
            <FormControl fullWidth>
              <InputLabel>Format</InputLabel>
              <Select
                value={formData.format}
                label="Format"
                onChange={(e) => handleInputChange("format", e.target.value)}
                disabled={loading}
              >
                <MenuItem value="PDF">PDF</MenuItem>
                <MenuItem value="Hardcover">Hardcover</MenuItem>
                <MenuItem value="Paperback">Paperback</MenuItem>
                <MenuItem value="E-book">E-book</MenuItem>
              </Select>
            </FormControl>
          </Box>

          {/* Description */}
          <TextField
            fullWidth
            label="Description"
            multiline
            rows={3}
            value={formData.description}
            onChange={(e) => handleInputChange("description", e.target.value)}
            disabled={loading}
          />

          {/* PDF URL */}
          <Box
            sx={{
              border: "2px solid #e0e0e0",
              borderRadius: 2,
              p: 2.5,
              bgcolor: "#f8f9fa",
            }}
          >
            <Stack spacing={1.5}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <PictureAsPdfIcon sx={{ color: "#667eea", fontSize: 28 }} />
                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                  PDF Book URL
                </Typography>
              </Box>
              <TextField
                fullWidth
                placeholder="https://example.com/book.pdf"
                value={formData.pdfUrl}
                onChange={(e) => handleInputChange("pdfUrl", e.target.value)}
                disabled={loading}
                helperText="Enter the URL of the PDF file (optional)"
                size="small"
              />
            </Stack>
          </Box>

          {/* Cover Image URL */}
          <Box
            sx={{
              border: "2px solid #e0e0e0",
              borderRadius: 2,
              p: 2.5,
              bgcolor: "#f8f9fa",
            }}
          >
            <Stack spacing={1.5}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <ImageIcon sx={{ color: "#764ba2", fontSize: 28 }} />
                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                  Cover Image URL
                </Typography>
              </Box>
              <TextField
                fullWidth
                placeholder="https://example.com/cover.jpg"
                value={formData.coverUrl}
                onChange={(e) => handleInputChange("coverUrl", e.target.value)}
                disabled={loading}
                helperText="Enter the URL of the cover image (optional)"
                size="small"
              />
              {formData.coverUrl && validateUrl(formData.coverUrl) && (
                <Box
                  sx={{
                    mt: 2,
                    textAlign: "center",
                    p: 2,
                    bgcolor: "white",
                    borderRadius: 1,
                  }}
                >
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ mb: 1, display: "block" }}
                  >
                    Preview:
                  </Typography>
                  <Box
                    component="img"
                    src={formData.coverUrl}
                    alt="Cover preview"
                    sx={{
                      maxWidth: 200,
                      maxHeight: 250,
                      objectFit: "contain",
                      borderRadius: 1,
                      boxShadow: 2,
                    }}
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = "none";
                    }}
                  />
                </Box>
              )}
            </Stack>
          </Box>
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2, bgcolor: "#f5f5f5" }}>
        <Button
          onClick={handleClose}
          disabled={loading}
          sx={{ textTransform: "none" }}
        >
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={
            loading || !formData.title.trim() || !formData.author.trim()
          }
          sx={{
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            textTransform: "none",
            px: 4,
            "&:hover": {
              background: "linear-gradient(135deg, #5568d3 0%, #6a3f8f 100%)",
            },
          }}
        >
          {loading ? (
            <>
              <CircularProgress size={20} sx={{ mr: 1, color: "white" }} />
              Creating...
            </>
          ) : (
            "Create Book"
          )}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
