import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  FormControlLabel,
  Checkbox,
  Stack,
} from "@mui/material";
import { useAppDispatch } from "../../../store/hooks";
import { addNewBook, updateBookById } from "../slice/booksSlice";

import { useForm, Controller, type SubmitHandler } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import type { Book } from "../types/books.type";
import { useEffect } from "react";
import { EDialogMode } from "../../../constants/enum";
import { toast } from "react-toastify";

// Define schema first
const schema = yup.object({
  title: yup.string().required("Title is required"),
  author: yup.string().required("Author is required"),
  isbn: yup.string().optional(),
  subject: yup.string().optional(),
  publisher: yup.string().optional(),
  genre: yup.string().required("Genre is required"),
  description: yup.string().optional(),
  format: yup.string().required("Format is required"),
  catalog_status: yup.string().required("Catalog status is required"),
  status: yup.string().required("Status is required"),
  is_available_online: yup.boolean().required(),
  cover_url: yup.string().default(""),
  pdf_url: yup.string().default(""),

  copies: yup
    .number()
    .min(1, "Must be at least 1")
    .required("Copies is required"),
});

// Infer type from schema
type FormValues = yup.InferType<typeof schema>;

type AddNewBookDialogProps = {
  open: boolean;
  onClose: () => void;
  mode: EDialogMode;
  bookData?: Book;
};

export const AddNewBookDialog = ({
  open,
  onClose,
  mode,
  bookData,
}: AddNewBookDialogProps) => {
  const dispatch = useAppDispatch();

  const {
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: yupResolver(schema),
    defaultValues: {
      title: "",
      author: "",
      isbn: "",
      subject: "",
      publisher: "",
      genre: "",
      description: "",
      format: "",
      catalog_status: "Available",
      status: "Available",
      is_available_online: false,
      pdf_url: "",
      cover_url: "",
      copies: 1,
    },
  });

  // Reset form when bookData changes (for edit mode)
  useEffect(() => {
    if (bookData && mode === EDialogMode.EDIT) {
      reset({
        title: bookData.title || "",
        author: bookData.author || "",
        isbn: bookData.isbn || "",
        subject: bookData.subject || "",
        publisher: bookData.publisher || "",
        genre: bookData.genre || "",
        description: bookData.description || "",
        format: bookData.format || "",
        catalog_status: bookData.status || "Available",
        status: bookData.status || "Available",
        is_available_online: bookData.is_available_online || false,
        pdf_url: bookData.pdf_url || "",
        cover_url: bookData.cover_url || "",
        copies: bookData.total_copies || 1,
      });
    } else if (mode === EDialogMode.ADD) {
      reset({
        title: "",
        author: "",
        isbn: "",
        subject: "",
        publisher: "",
        genre: "",
        description: "",
        format: "",
        catalog_status: "Available",
        status: "Available",
        is_available_online: false,
        pdf_url: "",
        cover_url: "",
        copies: 1,
      });
    }
  }, [bookData, mode, reset]);

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    const payload = {
      ...data,
      total_copies: data.copies,
      available_copies: data.copies,
      pdf_url: data.pdf_url || undefined,
      cover_url: data.cover_url || undefined,
    };

    try {
      if (mode === EDialogMode.ADD) {
        await dispatch(addNewBook(payload)).unwrap();
        toast.success("Add new book successful");
      } else if (mode === EDialogMode.EDIT && bookData?.id) {
        await dispatch(
          updateBookById({ id: bookData.id, data: payload })
        ).unwrap();
        toast.success("Edit successful!");
      }

      reset();
      onClose();
    } catch (error) {
      console.log(error);
    }
  };

  const handleCancel = () => {
    reset();
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>{mode === "add" ? "Add New Book" : "Edit Book"}</DialogTitle>

      <DialogContent dividers>
        <Stack spacing={2} mt={1}>
          {/* Title */}
          <Controller
            name="title"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Title"
                fullWidth
                error={!!errors.title}
                helperText={errors.title?.message}
              />
            )}
          />

          <Stack direction="row" spacing={2}>
            <Controller
              name="author"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Author"
                  fullWidth
                  error={!!errors.author}
                  helperText={errors.author?.message}
                />
              )}
            />
            <Controller
              name="isbn"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="ISBN"
                  fullWidth
                  error={!!errors.isbn}
                  helperText={errors.isbn?.message}
                />
              )}
            />
          </Stack>

          <Stack direction="row" spacing={2}>
            <Controller
              name="subject"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Subject"
                  fullWidth
                  error={!!errors.subject}
                  helperText={errors.subject?.message}
                />
              )}
            />
            <Controller
              name="publisher"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Publisher"
                  fullWidth
                  error={!!errors.publisher}
                  helperText={errors.publisher?.message}
                />
              )}
            />
          </Stack>

          <Stack direction="row" spacing={2}>
            <Controller
              name="genre"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Genre"
                  fullWidth
                  error={!!errors.genre}
                  helperText={errors.genre?.message}
                />
              )}
            />

            <Controller
              name="format"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Format"
                  fullWidth
                  error={!!errors.format}
                  helperText={errors.format?.message}
                />
              )}
            />
          </Stack>

          {/* Description */}
          <Controller
            name="description"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Description"
                fullWidth
                multiline
                rows={3}
                error={!!errors.description}
                helperText={errors.description?.message}
              />
            )}
          />

          <Stack direction="row" spacing={2}>
            <Controller
              name="pdf_url"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="PDF URL"
                  fullWidth
                  error={!!errors.pdf_url}
                  helperText={errors.pdf_url?.message}
                />
              )}
            />
            <Controller
              name="cover_url"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Cover URL"
                  fullWidth
                  error={!!errors.cover_url}
                  helperText={errors.cover_url?.message}
                />
              )}
            />
          </Stack>

          <Stack direction="row" spacing={2}>
            <Controller
              name="catalog_status"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Catalog Status"
                  fullWidth
                  error={!!errors.catalog_status}
                  helperText={errors.catalog_status?.message}
                />
              )}
            />
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Status"
                  fullWidth
                  error={!!errors.status}
                  helperText={errors.status?.message}
                />
              )}
            />
          </Stack>

          <Stack direction="row" spacing={2} alignItems="center">
            <Controller
              name="copies"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  type="number"
                  label="Copies"
                  fullWidth
                  error={!!errors.copies}
                  helperText={errors.copies?.message}
                />
              )}
            />

            <Controller
              name="is_available_online"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={field.value}
                      onChange={(e) => field.onChange(e.target.checked)}
                    />
                  }
                  label="Available Online?"
                />
              )}
            />
          </Stack>
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button color="error" onClick={handleCancel}>
          Cancel
        </Button>
        <Button variant="contained" onClick={handleSubmit(onSubmit)}>
          {mode === EDialogMode.ADD ? "Create" : "Update"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
