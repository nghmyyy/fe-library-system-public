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
  Stack,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import ImageIcon from "@mui/icons-material/Image";
import { useState } from "react";
import { useAppDispatch } from "../../../store/hooks";
import { addNewBook } from "../slice/booksSlice";
import { toast } from "react-toastify";
interface AddNewBookDialogProps {
  open: boolean;
  onClose: () => void;
}
const textFieldSx = {
  "& .MuiOutlinedInput-root": {
    bgcolor: "action.hover",

    "& fieldset": {
      borderColor: "divider",
    },

    "&:hover fieldset": {
      borderColor: "text.secondary",
    },

    "&.Mui-focused fieldset": {
      borderColor: "primary.main",
      borderWidth: 1.5,
    },
  },

  "& .MuiInputLabel-root": {
    color: "text.secondary",
  },

  "& .MuiInputLabel-root.Mui-focused": {
    color: "primary.main",
  },
};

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
    status: "Available",
    copies: "1",
  });

  // File state
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string>("");

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handlePdfFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type === "application/pdf") {
      setPdfFile(file);
    } else if (file) {
      toast.error("Please select a valid PDF file");
    }
  };

  const handleCoverFileChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith("image/")) {
      setCoverFile(file);
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setCoverPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else if (file) {
      toast.error("Please select a valid image file");
    }
  };

  const handleSubmit = async () => {
    // Validate required fields
    if (!formData.title.trim() || !formData.author.trim()) {
      return;
    }

    // Validate copies
    const copiesNum = parseInt(formData.copies);
    if (isNaN(copiesNum) || copiesNum < 0 || copiesNum > 100) {
      return;
    }

    setLoading(true);

    try {
      // Prepare book data with FormData for file upload
      const formDataToSend = new FormData();
      formDataToSend.append("title", formData.title.trim());
      formDataToSend.append("author", formData.author.trim());
      formDataToSend.append("status", formData.status);
      formDataToSend.append("copies", copiesNum.toString());

      if (formData.isbn.trim())
        formDataToSend.append("isbn", formData.isbn.trim());
      if (formData.subject.trim())
        formDataToSend.append("subject", formData.subject.trim());
      if (formData.publisher.trim())
        formDataToSend.append("publisher", formData.publisher.trim());
      if (formData.genre.trim())
        formDataToSend.append("genre", formData.genre.trim());
      if (formData.description.trim())
        formDataToSend.append("description", formData.description.trim());

      // Add files if selected - backend expects 'pdf' and 'cover' field names
      if (pdfFile) formDataToSend.append("pdf", pdfFile);
      if (coverFile) formDataToSend.append("cover", coverFile);

      // Send to API
      await dispatch(addNewBook(formDataToSend)).unwrap();
      toast.success("Add Book successful");
      handleClose();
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
        status: "Available",
        copies: "1",
      });
      setPdfFile(null);
      setCoverFile(null);
      setCoverPreview("");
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
        sx={(theme) => ({
          background: `linear-gradient(135deg, 
    ${theme.palette.primary.light} 0%, 
    ${theme.palette.primary.main} 100%)`,
          color: theme.palette.primary.contrastText,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          py: 2,
        })}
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
              sx={{ ...textFieldSx, flex: 2 }}
            />
            <TextField
              label="Physical Copies"
              type="number"
              required
              value={formData.copies}
              onChange={(e) => handleInputChange("copies", e.target.value)}
              disabled={loading}
              inputProps={{ min: 0, max: 100 }}
              sx={{ ...textFieldSx, width: "150px" }}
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
              sx={{ ...textFieldSx }}
            />
            <TextField
              fullWidth
              label="ISBN"
              value={formData.isbn}
              onChange={(e) => handleInputChange("isbn", e.target.value)}
              disabled={loading}
              sx={{ ...textFieldSx }}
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
              sx={{ ...textFieldSx }}
            />
            <TextField
              fullWidth
              label="Genre"
              value={formData.genre}
              onChange={(e) => handleInputChange("genre", e.target.value)}
              disabled={loading}
              placeholder="e.g., Fiction, Science, History"
              sx={{ ...textFieldSx }}
            />
          </Box>

          {/* Subject */}
          <TextField
            fullWidth
            label="Subject"
            value={formData.subject}
            onChange={(e) => handleInputChange("subject", e.target.value)}
            disabled={loading}
            sx={{ ...textFieldSx }}
          />

          {/* Description */}
          <TextField
            fullWidth
            label="Description"
            multiline
            rows={3}
            value={formData.description}
            onChange={(e) => handleInputChange("description", e.target.value)}
            disabled={loading}
            sx={{ ...textFieldSx }}
          />

          {/* PDF File Upload */}
          <Box
            sx={(theme) => ({
              border: "2px dashed",
              borderColor: theme.palette.divider,
              borderRadius: 2,
              p: 2.5,
              bgcolor: theme.palette.background.default,
              transition: "all 0.3s",
            })}
          >
            <Stack spacing={1.5}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <PictureAsPdfIcon
                  sx={(theme) => ({
                    color: theme.palette.primary.main,
                    fontSize: 28,
                  })}
                />
                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                  PDF Book File
                </Typography>
              </Box>
              <Button
                variant="outlined"
                component="label"
                sx={(theme) => ({
                  textTransform: "none",
                  borderColor: theme.palette.primary.main,
                  color: theme.palette.primary.main,
                  "&:hover": {
                    bgcolor: theme.palette.action.hover,
                    borderColor: theme.palette.primary.dark,
                  },
                })}
              >
                {pdfFile ? "Change PDF File" : "Select PDF File"}
                <input
                  type="file"
                  hidden
                  accept=".pdf,application/pdf"
                  onChange={handlePdfFileChange}
                />
              </Button>
              {pdfFile && (
                <Typography variant="body2" color="text.secondary">
                  Selected: {pdfFile.name} (
                  {(pdfFile.size / 1024 / 1024).toFixed(2)} MB)
                </Typography>
              )}
            </Stack>
          </Box>

          {/* Cover Image File Upload */}
          <Box
            sx={(theme) => ({
              border: "2px dashed",
              borderColor: theme.palette.divider,
              borderRadius: 2,
              p: 2.5,
              bgcolor: theme.palette.background.default,
              transition: "all 0.3s",
            })}
          >
            <Stack spacing={1.5}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <ImageIcon sx={{ color: "var(--blue-700)", fontSize: 28 }} />
                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                  Cover Image File
                </Typography>
              </Box>
              <Button
                variant="outlined"
                component="label"
                sx={(theme) => ({
                  textTransform: "none",
                  borderColor: theme.palette.primary.main,
                  color: theme.palette.primary.main,
                  "&:hover": {
                    bgcolor: theme.palette.action.hover,
                    borderColor: theme.palette.primary.dark,
                  },
                })}
              >
                {coverFile ? "Change Cover Image" : "Select Cover Image"}
                <input
                  type="file"
                  hidden
                  accept="image/*"
                  onChange={handleCoverFileChange}
                />
              </Button>
              {coverFile && (
                <Typography variant="body2" color="text.secondary">
                  Selected: {coverFile.name} (
                  {(coverFile.size / 1024 / 1024).toFixed(2)} MB)
                </Typography>
              )}
              {coverPreview && (
                <Box
                  sx={{
                    mt: 2,
                    textAlign: "center",
                    p: 2,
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
                    src={coverPreview}
                    alt="Cover preview"
                    sx={{
                      maxWidth: 200,
                      maxHeight: 250,
                      objectFit: "contain",
                      borderRadius: 1,
                      boxShadow: 2,
                    }}
                  />
                </Box>
              )}
            </Stack>
          </Box>
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2, bgcolor: "var(--bg-primary)" }}>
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
          sx={(theme) => ({
            background: `linear-gradient(135deg,
    ${theme.palette.primary.light} 0%,
    ${theme.palette.primary.main} 100%)`,
            textTransform: "none",
            px: 4,
            "&:hover": {
              background: `linear-gradient(135deg,
      ${theme.palette.primary.main} 0%,
      ${theme.palette.primary.dark} 100%)`,
            },
          })}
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
