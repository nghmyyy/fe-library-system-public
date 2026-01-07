import {
  Drawer,
  Box,
  Typography,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Avatar,
  Stack,
  IconButton,
  Chip,
} from "@mui/material";
import { useAppSelector } from "../store/hooks";
import { EUserRole } from "../constants/enum";
import { useNavigate, useLocation } from "react-router";
import CloseIcon from "@mui/icons-material/Close";
import LibraryBooksIcon from "@mui/icons-material/LibraryBooks";
import SettingsIcon from "@mui/icons-material/Settings";
import BookmarkIcon from "@mui/icons-material/Bookmark";
import EditNoteIcon from "@mui/icons-material/EditNote";
import PeopleIcon from "@mui/icons-material/People";
import DeleteIcon from "@mui/icons-material/Delete";
import AssessmentIcon from "@mui/icons-material/Assessment";
import ViewModuleIcon from "@mui/icons-material/ViewModule";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import LockResetIcon from "@mui/icons-material/LockReset";
import AutoStoriesIcon from "@mui/icons-material/AutoStories";

type LeftSideBarProps = {
  openLeftSidebar: boolean;
  setOpenLeftSidebar: (open: boolean) => void;
};

// Menu items with MUI icons for better visuals
const memberMenuForAdmin = [
  { icon: <SettingsIcon />, label: "My Account", path: "/app/my-account", color: "#6366f1" },
];

const menuItems: Record<
  EUserRole,
  { icon: React.ReactNode; label: string; path: string; color: string }[]
> = {
  member: [
    { icon: <LibraryBooksIcon />, label: "Home", path: "/app", color: "#3b82f6" },
    { icon: <AutoStoriesIcon />, label: "Browse Books", path: "/app/browse", color: "#8b5cf6" },
    { icon: <SettingsIcon />, label: "My Account", path: "/app/my-account", color: "#6366f1" },
    { icon: <BookmarkIcon />, label: "My Lending List", path: "/app/my-lending-list", color: "#10b981" },
  ],
  librarian: [
    { icon: <EditNoteIcon />, label: "Manage Books", path: "/app/manage-books", color: "#f59e0b" },
    { icon: <PeopleIcon />, label: "Manage Members", path: "/app/manage-members", color: "#06b6d4" },
    { icon: <DeleteIcon />, label: "Delete Books", path: "/app/delete-books", color: "#ef4444" },
    { icon: <AssessmentIcon />, label: "Manage Lendings", path: "/app/manage-lendings", color: "#8b5cf6" },
    { icon: <ViewModuleIcon />, label: "Manage Racks", path: "/app/manage-racks", color: "#ec4899" },
  ],
  admin: [
    { icon: <AdminPanelSettingsIcon />, label: "Manage Users", path: "/app/manage-users", color: "#f97316" },
    { icon: <LockResetIcon />, label: "Reset Password", path: "/app/reset-password", color: "#14b8a6" },
  ],
};

export const LeftSideBar = ({
  openLeftSidebar,
  setOpenLeftSidebar,
}: LeftSideBarProps) => {
  const location = useLocation();
  const currentUser = useAppSelector((state) => state.auth.user);
  const role =
    (currentUser?.role?.toLowerCase() as EUserRole) ?? EUserRole.MEMBER;

  const navigate = useNavigate();

  const handleItemClick = (path: string) => {
    setOpenLeftSidebar(false);

    if (path === "/app/my-account") {
      if (!currentUser?.id) return;
      navigate(`/app/my-account/${currentUser.id}`);
      return;
    }

    navigate(path);
  };

  const isItemSelected = (path: string) => {
    if (path === "/app/my-account") {
      return location.pathname.includes("/app/my-account");
    }
    return location.pathname === path;
  };

  const getRoleLabel = () => {
    switch (role) {
      case EUserRole.ADMIN:
        return { label: "Admin", color: "#f97316" };
      case EUserRole.LIBRARIAN:
        return { label: "Librarian", color: "#8b5cf6" };
      default:
        return { label: "Member", color: "#3b82f6" };
    }
  };

  const roleInfo = getRoleLabel();

  return (
    <Drawer
      anchor="left"
      open={openLeftSidebar}
      onClose={() => setOpenLeftSidebar(false)}
      PaperProps={{
        sx: {
          width: 300,
          borderRadius: "0 16px 16px 0",
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
        },
      }}
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          height: "100%",
        }}
      >
        {/* Header with User Info */}
        <Box
          sx={{
            p: 2.5,
            background: (theme) =>
              theme.palette.mode === "dark"
                ? "linear-gradient(135deg, #1e40af 0%, #7c3aed 100%)"
                : "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            color: "white",
          }}
        >
          <Stack direction="row" alignItems="flex-start" justifyContent="space-between">
            <Stack direction="row" spacing={2} alignItems="center">
              <Avatar
                src={currentUser?.avatar_url}
                alt={currentUser?.email || "User"}
                sx={{
                  width: 50,
                  height: 50,
                  border: "2px solid rgba(255,255,255,0.3)",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                }}
              />
              <Box>
                <Typography
                  variant="subtitle1"
                  sx={{ fontWeight: 700, color: "white", lineHeight: 1.3 }}
                >
                  {currentUser?.email?.split("@")[0] || "Guest"}
                </Typography>
                <Chip
                  label={roleInfo.label}
                  size="small"
                  sx={{
                    mt: 0.5,
                    height: 22,
                    bgcolor: "rgba(255,255,255,0.2)",
                    color: "white",
                    fontWeight: 600,
                    fontSize: "0.7rem",
                    backdropFilter: "blur(8px)",
                  }}
                />
              </Box>
            </Stack>
            <IconButton
              onClick={() => setOpenLeftSidebar(false)}
              sx={{
                color: "white",
                bgcolor: "rgba(255,255,255,0.1)",
                "&:hover": { bgcolor: "rgba(255,255,255,0.2)" },
              }}
              size="small"
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </Stack>
        </Box>

        {/* Menu Content */}
        <Box sx={{ flex: 1, overflowY: "auto", p: 2 }}>
          {/* Member Section */}
          {role === EUserRole.MEMBER && (
            <>
              <Typography
                variant="overline"
                sx={{
                  px: 1.5,
                  py: 1,
                  fontWeight: 700,
                  color: "text.secondary",
                  letterSpacing: 1.5,
                  fontSize: "0.65rem",
                  display: "block",
                }}
              >
                Navigation
              </Typography>
              <List sx={{ py: 0 }}>
                {menuItems.member.map((item) => (
                  <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
                    <ListItemButton
                      selected={isItemSelected(item.path)}
                      onClick={() => handleItemClick(item.path)}
                      sx={{
                        borderRadius: 2,
                        transition: "all 0.2s ease",
                        "&.Mui-selected": {
                          bgcolor: `${item.color}15`,
                          "&:hover": { bgcolor: `${item.color}25` },
                          "& .MuiListItemIcon-root": { color: item.color },
                          "& .MuiListItemText-primary": {
                            color: item.color,
                            fontWeight: 600,
                          },
                        },
                        "&:hover": {
                          bgcolor: (theme) =>
                            theme.palette.mode === "dark"
                              ? "rgba(255,255,255,0.05)"
                              : "rgba(0,0,0,0.04)",
                          transform: "translateX(4px)",
                        },
                      }}
                    >
                      <ListItemIcon
                        sx={{
                          minWidth: 40,
                          color: isItemSelected(item.path) ? item.color : "text.secondary",
                        }}
                      >
                        {item.icon}
                      </ListItemIcon>
                      <ListItemText
                        primary={item.label}
                        primaryTypographyProps={{
                          fontWeight: isItemSelected(item.path) ? 600 : 500,
                          fontSize: "0.9rem",
                        }}
                      />
                    </ListItemButton>
                  </ListItem>
                ))}
              </List>
            </>
          )}

          {/* Admin/Librarian Member Section */}
          {(role === EUserRole.ADMIN || role === EUserRole.LIBRARIAN) && (
            <>
              <Typography
                variant="overline"
                sx={{
                  px: 1.5,
                  py: 1,
                  fontWeight: 700,
                  color: "text.secondary",
                  letterSpacing: 1.5,
                  fontSize: "0.65rem",
                  display: "block",
                }}
              >
                Personal
              </Typography>
              <List sx={{ py: 0 }}>
                {memberMenuForAdmin.map((item) => (
                  <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
                    <ListItemButton
                      selected={isItemSelected(item.path)}
                      onClick={() => handleItemClick(item.path)}
                      sx={{
                        borderRadius: 2,
                        transition: "all 0.2s ease",
                        "&.Mui-selected": {
                          bgcolor: `${item.color}15`,
                          "&:hover": { bgcolor: `${item.color}25` },
                          "& .MuiListItemIcon-root": { color: item.color },
                          "& .MuiListItemText-primary": {
                            color: item.color,
                            fontWeight: 600,
                          },
                        },
                        "&:hover": {
                          bgcolor: (theme) =>
                            theme.palette.mode === "dark"
                              ? "rgba(255,255,255,0.05)"
                              : "rgba(0,0,0,0.04)",
                          transform: "translateX(4px)",
                        },
                      }}
                    >
                      <ListItemIcon
                        sx={{
                          minWidth: 40,
                          color: isItemSelected(item.path) ? item.color : "text.secondary",
                        }}
                      >
                        {item.icon}
                      </ListItemIcon>
                      <ListItemText
                        primary={item.label}
                        primaryTypographyProps={{
                          fontWeight: isItemSelected(item.path) ? 600 : 500,
                          fontSize: "0.9rem",
                        }}
                      />
                    </ListItemButton>
                  </ListItem>
                ))}
              </List>
            </>
          )}

          {/* Librarian Section */}
          {(role === EUserRole.LIBRARIAN || role === EUserRole.ADMIN) && (
            <>
              <Divider sx={{ my: 2 }} />
              <Typography
                variant="overline"
                sx={{
                  px: 1.5,
                  py: 1,
                  fontWeight: 700,
                  color: "text.secondary",
                  letterSpacing: 1.5,
                  fontSize: "0.65rem",
                  display: "block",
                }}
              >
                Library Management
              </Typography>
              <List sx={{ py: 0 }}>
                {menuItems.librarian.map((item) => (
                  <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
                    <ListItemButton
                      selected={isItemSelected(item.path)}
                      onClick={() => handleItemClick(item.path)}
                      sx={{
                        borderRadius: 2,
                        transition: "all 0.2s ease",
                        "&.Mui-selected": {
                          bgcolor: `${item.color}15`,
                          "&:hover": { bgcolor: `${item.color}25` },
                          "& .MuiListItemIcon-root": { color: item.color },
                          "& .MuiListItemText-primary": {
                            color: item.color,
                            fontWeight: 600,
                          },
                        },
                        "&:hover": {
                          bgcolor: (theme) =>
                            theme.palette.mode === "dark"
                              ? "rgba(255,255,255,0.05)"
                              : "rgba(0,0,0,0.04)",
                          transform: "translateX(4px)",
                        },
                      }}
                    >
                      <ListItemIcon
                        sx={{
                          minWidth: 40,
                          color: isItemSelected(item.path) ? item.color : "text.secondary",
                        }}
                      >
                        {item.icon}
                      </ListItemIcon>
                      <ListItemText
                        primary={item.label}
                        primaryTypographyProps={{
                          fontWeight: isItemSelected(item.path) ? 600 : 500,
                          fontSize: "0.9rem",
                        }}
                      />
                    </ListItemButton>
                  </ListItem>
                ))}
              </List>
            </>
          )}

          {/* Admin Section */}
          {role === EUserRole.ADMIN && (
            <>
              <Divider sx={{ my: 2 }} />
              <Typography
                variant="overline"
                sx={{
                  px: 1.5,
                  py: 1,
                  fontWeight: 700,
                  color: "text.secondary",
                  letterSpacing: 1.5,
                  fontSize: "0.65rem",
                  display: "block",
                }}
              >
                Administration
              </Typography>
              <List sx={{ py: 0 }}>
                {menuItems.admin.map((item) => (
                  <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
                    <ListItemButton
                      selected={isItemSelected(item.path)}
                      onClick={() => handleItemClick(item.path)}
                      sx={{
                        borderRadius: 2,
                        transition: "all 0.2s ease",
                        "&.Mui-selected": {
                          bgcolor: `${item.color}15`,
                          "&:hover": { bgcolor: `${item.color}25` },
                          "& .MuiListItemIcon-root": { color: item.color },
                          "& .MuiListItemText-primary": {
                            color: item.color,
                            fontWeight: 600,
                          },
                        },
                        "&:hover": {
                          bgcolor: (theme) =>
                            theme.palette.mode === "dark"
                              ? "rgba(255,255,255,0.05)"
                              : "rgba(0,0,0,0.04)",
                          transform: "translateX(4px)",
                        },
                      }}
                    >
                      <ListItemIcon
                        sx={{
                          minWidth: 40,
                          color: isItemSelected(item.path) ? item.color : "text.secondary",
                        }}
                      >
                        {item.icon}
                      </ListItemIcon>
                      <ListItemText
                        primary={item.label}
                        primaryTypographyProps={{
                          fontWeight: isItemSelected(item.path) ? 600 : 500,
                          fontSize: "0.9rem",
                        }}
                      />
                    </ListItemButton>
                  </ListItem>
                ))}
              </List>
            </>
          )}
        </Box>

        {/* Footer */}
        <Box
          sx={{
            p: 2,
            borderTop: "1px solid",
            borderColor: "divider",
            bgcolor: (theme) =>
              theme.palette.mode === "dark" ? "rgba(0,0,0,0.2)" : "rgba(0,0,0,0.02)",
          }}
        >
          <Typography
            variant="caption"
            sx={{
              display: "block",
              textAlign: "center",
              color: "text.secondary",
              fontWeight: 500,
            }}
          >
            Library Management System
          </Typography>
          <Typography
            variant="caption"
            sx={{
              display: "block",
              textAlign: "center",
              color: "text.disabled",
              fontSize: "0.65rem",
            }}
          >
            v2.0
          </Typography>
        </Box>
      </Box>
    </Drawer>
  );
};
