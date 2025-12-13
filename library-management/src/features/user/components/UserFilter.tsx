import {
  Box,
  TextField,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  InputAdornment,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import { EUserStatus } from "../../../constants/enum";
import { useState, useEffect } from "react";

interface UserFilterProps {
  onFilterChange: (filters: { keyword: string; status: string }) => void;
}

const UserFilter = ({ onFilterChange }: UserFilterProps) => {
  const [status, setStatus] = useState("");
  const [keyword, setKeyword] = useState("");

  // Trigger filter change whenever keyword or status changes
  useEffect(() => {
    onFilterChange({ status, keyword });
  }, [keyword, status, onFilterChange]);

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "flex-start",
        gap: 2,
        mb: 3,
        flexWrap: "wrap",
        p: 2,
        backgroundColor: "var(--bg-secondary)",
        borderRadius: "12px",
        border: "1px solid var(--border-light)",
      }}
    >
      {/* Search box */}
      <TextField
        placeholder="Search by name..."
        variant="outlined"
        value={keyword}
        onChange={(e) => setKeyword(e.target.value)}
        sx={{
          minWidth: 280,
          flex: 1,
          "& .MuiOutlinedInput-root": {
            backgroundColor: "var(--surface)",
            borderRadius: "10px",
            "& fieldset": {
              borderColor: "var(--border-light)",
            },
            "&:hover fieldset": {
              borderColor: "var(--primary)",
            },
            "&.Mui-focused fieldset": {
              borderColor: "var(--primary)",
            },
          },
        }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon sx={{ color: "var(--text-muted)" }} />
            </InputAdornment>
          ),
        }}
      />

      {/* Status select */}
      <FormControl
        sx={{
          minWidth: 200,
          "& .MuiOutlinedInput-root": {
            backgroundColor: "var(--surface)",
            borderRadius: "10px",
            "& fieldset": {
              borderColor: "var(--border-light)",
            },
            "&:hover fieldset": {
              borderColor: "var(--primary)",
            },
            "&.Mui-focused fieldset": {
              borderColor: "var(--primary)",
            },
          },
        }}
      >
        <InputLabel>Status</InputLabel>
        <Select
          value={status}
          label="Status"
          onChange={(e) => setStatus(e.target.value)}
        >
          <MenuItem value="">
            <em>All Status</em>
          </MenuItem>
          {Object.values(EUserStatus).map((s) => (
            <MenuItem key={s} value={s}>
              {s.charAt(0).toUpperCase() + s.slice(1).toLowerCase()}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </Box>
  );
};

export default UserFilter;
