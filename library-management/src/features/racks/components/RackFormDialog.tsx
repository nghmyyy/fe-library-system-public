import { useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  CircularProgress,
} from "@mui/material";
import { useForm, Controller } from "react-hook-form";
import { useAppDispatch, useAppSelector } from "../../../store/hooks";
import {
  createNewRack,
  updateRack,
  clearSelectedRack,
} from "../slice/racks.slice";
import type { CreateRackRequest } from "../type/racks.type";
import { EDialogMode } from "../../../constants/enum";

type RackFormDialogProps = {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  mode: EDialogMode;
};

type FormData = {
  location_identifier: string;
  capacity: number | "";
  category: string;
  description: string;
};

export const RackFormDialog = ({
  open,
  onClose,
  onSuccess,
  mode,
}: RackFormDialogProps) => {
  const dispatch = useAppDispatch();
  const { selectedRack, loading } = useAppSelector((state) => state.racks);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    defaultValues: {
      location_identifier: "",
      capacity: "",
      category: "",
      description: "",
    },
  });

  useEffect(() => {
    if (mode === EDialogMode.EDIT && selectedRack && open) {
      reset({
        location_identifier: selectedRack.location_identifier,
        capacity: selectedRack.capacity,
        category: selectedRack.category,
        description: selectedRack.description || "",
      });
    } else if (mode === EDialogMode.ADD && open) {
      reset({
        location_identifier: "",
        capacity: "",
        category: "",
        description: "",
      });
    }
  }, [mode, selectedRack, open, reset]);

  const onSubmit = async (data: FormData) => {
    try {
      const payload: CreateRackRequest = {
        location_identifier: data.location_identifier,
        capacity: data.capacity === "" ? undefined : Number(data.capacity),
        category: data.category || undefined,
        description: data.description || undefined,
      };

      if (mode === EDialogMode.ADD) {
        await dispatch(createNewRack(payload)).unwrap();
      } else if (mode === EDialogMode.EDIT && selectedRack) {
        await dispatch(
          updateRack({
            rackId: selectedRack.id,
            data: payload,
          })
        ).unwrap();
      }

      onSuccess?.();
      handleClose();
    } catch (error) {
      console.error(
        `Error ${mode === "create" ? "creating" : "updating"} rack:`,
        error
      );
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      reset();
      if (mode === EDialogMode.EDIT) {
        dispatch(clearSelectedRack());
      }
      onClose();
    }
  };

  const isLoading = mode === EDialogMode.EDIT ? loading : false;
  const dialogTitle = mode === EDialogMode.ADD ? "Add New Racks" : "Edit Rack";
  const submitButtonText = mode === EDialogMode.ADD ? "Add Rack" : "Edit";
  const submittingText = mode === EDialogMode.ADD ? "Creating..." : "Saving...";

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>{dialogTitle}</DialogTitle>
      <DialogContent>
        {isLoading ? (
          <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
            <CircularProgress />
          </Box>
        ) : (
          <Box
            component="form"
            onSubmit={handleSubmit(onSubmit)}
            sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 2 }}
          >
            <Controller
              name="location_identifier"
              control={control}
              rules={{
                required: "Please enter the location identifier",
                minLength: {
                  value: 1,
                  message: "At least 1 character",
                },
              }}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Location"
                  required
                  fullWidth
                  disabled={isSubmitting}
                  placeholder="Example: A1, B2, C3..."
                  error={!!errors.location_identifier}
                  helperText={errors.location_identifier?.message}
                />
              )}
            />

            <Controller
              name="capacity"
              control={control}
              rules={{
                min: {
                  value: 1,
                  message: "Capacity must be greater than 0",
                },
              }}
              render={({ field: { onChange, value, ...field } }) => (
                <TextField
                  {...field}
                  label="Capacity"
                  type="number"
                  value={value}
                  onChange={(e) => {
                    const val = e.target.value;
                    onChange(val === "" ? "" : Number(val));
                  }}
                  fullWidth
                  disabled={isSubmitting}
                  inputProps={{ min: 0 }}
                  error={!!errors.capacity}
                  helperText={errors.capacity?.message}
                />
              )}
            />

            <Controller
              name="category"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Category"
                  fullWidth
                  disabled={isSubmitting}
                  placeholder="Example: Fiction, Non-fiction, Reference..."
                />
              )}
            />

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
                  disabled={isSubmitting}
                />
              )}
            />
          </Box>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button
          onClick={handleClose}
          disabled={isSubmitting || isLoading}
          color="error"
        >
          Cancel
        </Button>
        <Button
          onClick={handleSubmit(onSubmit)}
          variant="contained"
          disabled={isSubmitting || isLoading}
          startIcon={isSubmitting ? <CircularProgress size={20} /> : null}
        >
          {isSubmitting ? submittingText : submitButtonText}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
