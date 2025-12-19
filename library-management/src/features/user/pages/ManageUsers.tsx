import { Box, Button, Typography, Container } from "@mui/material";
import StatCard from "../components/StatCard";
import { useAppDispatch, useAppSelector } from "../../../store/hooks";
import { EDialogMode, EUserStatus } from "../../../constants/enum";
import { useEffect, useState, useMemo } from "react";
import { getAllUsers } from "../slice/users.slice";
import UserFilter from "../components/UserFilter";
import { ListUsers } from "../components/ListUsers";
import { AddUserDialog } from "../components/AddUserDialog";
import PersonAddIcon from "@mui/icons-material/PersonAdd";

export const ManageUsers = () => {
  const dispatch = useAppDispatch();
  const users = useAppSelector((state) => state.user.users);

  const [showAddDialog, setShowAddDialog] = useState(false);
  const [filters, setFilters] = useState({ keyword: "", status: "" });

  const totalUsers = users.length;
  const activeUsers = users.filter(
    (u) => u.status === EUserStatus.ACTIVE
  ).length;
  const inactiveUsers = users.filter(
    (u) => u.status === EUserStatus.INACTIVE
  ).length;

  useEffect(() => {
    dispatch(getAllUsers());
  }, [dispatch]);

  const handleAddUser = () => {
    setShowAddDialog(true);
  };

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesKeyword = filters.keyword
        ? user.name?.toLowerCase().includes(filters.keyword.toLowerCase()) ||
          user.email?.toLowerCase().includes(filters.keyword.toLowerCase())
        : true;

      const matchesStatus = filters.status
        ? user.status === filters.status
        : true;

      return matchesKeyword && matchesStatus;
    });
  }, [users, filters]);

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background:
          "linear-gradient(135deg, var(--bg-secondary) 0%, var(--bg-tertiary) 100%)",
        py: 4,
      }}
    >
      <Container maxWidth="lg">
        {/* Header */}
        <Box
          sx={{
            textAlign: "center",
            mb: 4,
          }}
        >
          <Typography
            variant="h3"
            sx={{
              fontWeight: 700,
              mb: 1,
              textShadow: "0 2px 4px rgba(0,0,0,0.1)",
            }}
          >
            👥 Member Management
          </Typography>
          <Typography
            variant="body1"
            sx={{
              fontSize: "1.1rem",
            }}
          >
            Manage your team members and their access
          </Typography>
        </Box>

        {/* Statistics Cards */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" },
            gap: 3,
            mb: 4,
          }}
        >
          <StatCard
            icon="👥"
            value={totalUsers}
            label="Total Members"
            color="var(--primary-lighter)"
          />
          <StatCard
            icon="✓"
            value={activeUsers}
            label="Active Members"
            color="var(--success-light)"
          />
          <StatCard
            icon="🚫"
            value={inactiveUsers}
            label="Inactive Members"
            color="var(--error-light)"
          />
        </Box>

        {/* Main Content Card */}
        <Box
          sx={{
            backgroundColor: "var(--bg-primary)",
            borderRadius: "16px",
            boxShadow: "var(--shadow-xl)",
            p: 3,
          }}
        >
          {/* Add User Button */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              mb: 3,
            }}
          >
            <Typography
              variant="h5"
              sx={{ fontWeight: 600, color: "var(--text-primary)" }}
            >
              All Members
            </Typography>
            <Button
              variant="contained"
              startIcon={<PersonAddIcon />}
              onClick={handleAddUser}
              sx={{
                backgroundColor: "var(--primary)",
                borderRadius: "8px",
                textTransform: "none",
                px: 3,
                py: 1.5,
                fontWeight: 600,
                boxShadow: "var(--shadow-md)",
                "&:hover": {
                  backgroundColor: "var(--primary-hover)",
                  boxShadow: "var(--shadow-lg)",
                },
              }}
            >
              Add Member
            </Button>
          </Box>

          {/* Filter */}
          <UserFilter onFilterChange={setFilters} />

          {/* Users List */}
          <ListUsers filteredUsers={filteredUsers} />
        </Box>

        {/* Add User Dialog */}
        {showAddDialog && (
          <AddUserDialog
            open={showAddDialog}
            onClose={() => setShowAddDialog(false)}
            mode={EDialogMode.ADD}
          />
        )}
      </Container>
    </Box>
  );
};
