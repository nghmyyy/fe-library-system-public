import { useState } from "react";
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
} from "@mui/material";
import { useAppSelector } from "../store/hooks";
import { EUserRole } from "../constants/enum";
import { useNavigate } from "react-router";

type LeftSideBarProps = {
  openLeftSidebar: boolean;
  setOpenLeftSidebar: (open: boolean) => void;
};
const memberMenuForAdmin = [
  { icon: "⚙️", label: "My Account", path: "/app/my-account" },
];

const menuItems: Record<
  EUserRole,
  { icon: string; label: string; path: string }[]
> = {
  member: [
    { icon: "📚", label: "Library", path: "/app" },
    { icon: "⚙️", label: "My Account", path: "/app/my-account" },
    { icon: "📖", label: "My Lending List", path: "/app/my-lending-list" },
  ],
  librarian: [
    { icon: "✏️", label: "Manage Books", path: "/app/manage-books" },
    //{ icon: "👥", label: "Manage Members", path: "/app/manage-members" },
    { icon: "🗑️", label: "Delete Books", path: "/app/delete-books" },
    { icon: "📊", label: "Manage Lendings", path: "/app/manage-lendings" },
    { icon: "📑", label: "Manage Racks", path: "/app/manage-racks" },
  ],
  admin: [
    { icon: "👥", label: "Manage Users", path: "/app/manage-users" },
    { icon: "⚙️", label: "Reset Password", path: "/app/reset-password" },
  ],
};

export const LeftSideBar = ({
  openLeftSidebar,
  setOpenLeftSidebar,
}: LeftSideBarProps) => {
  const [selectedItem, setSelectedItem] = useState("");
  const currentUser = useAppSelector((state) => state.auth.user);
  const role =
    (currentUser?.role?.toLowerCase() as EUserRole) ?? EUserRole.MEMBER;

  const navigate = useNavigate();

  const handleItemClick = (path: string) => {
    setSelectedItem(path);

    if (path === "/app/my-account") {
      if (!currentUser?.id) return;
      navigate(`/app/my-account/${currentUser.id}`);
      return;
    }

    navigate(path);
  };

  return (
    <Drawer
      anchor="left"
      open={openLeftSidebar}
      onClose={() => setOpenLeftSidebar(false)}
    >
      <Box sx={{ width: 280, p: 2 }}>
        {/* User Section */}
        {role === EUserRole.MEMBER && (
          <>
            <Typography
              variant="subtitle2"
              sx={{
                px: 2,
                py: 1,
                fontWeight: 600,
                color: "text.secondary",
                textTransform: "uppercase",
                fontSize: "0.75rem",
              }}
            >
              Member
            </Typography>
            <List sx={{ py: 0 }}>
              {menuItems.member.map((item) => (
                <ListItem key={item.path} disablePadding>
                  <ListItemButton
                    selected={selectedItem === item.path}
                    onClick={() => handleItemClick(item.path)}
                    sx={{ borderRadius: 1, mb: 0.5 }}
                  >
                    <ListItemIcon sx={{ minWidth: 40 }}>
                      <span style={{ fontSize: "1.25rem" }}>{item.icon}</span>
                    </ListItemIcon>
                    <ListItemText primary={item.label} />
                  </ListItemButton>
                </ListItem>
              ))}
            </List>
          </>
        )}

        {(role == EUserRole.ADMIN || role == EUserRole.LIBRARIAN) && (
          <>
            <Typography
              variant="subtitle2"
              sx={{
                px: 2,
                py: 1,
                fontWeight: 600,
                color: "text.secondary",
                textTransform: "uppercase",
                fontSize: "0.75rem",
              }}
            >
              Member
            </Typography>
            <List sx={{ py: 0 }}>
              {memberMenuForAdmin.map((item) => (
                <ListItem key={item.path} disablePadding>
                  <ListItemButton
                    selected={selectedItem === item.path}
                    onClick={() => handleItemClick(item.path)}
                    sx={{ borderRadius: 1, mb: 0.5 }}
                  >
                    <ListItemIcon sx={{ minWidth: 40 }}>
                      <span style={{ fontSize: "1.25rem" }}>{item.icon}</span>
                    </ListItemIcon>
                    <ListItemText primary={item.label} />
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
              variant="subtitle2"
              sx={{
                px: 2,
                py: 1,
                fontWeight: 600,
                color: "text.secondary",
                textTransform: "uppercase",
                fontSize: "0.75rem",
              }}
            >
              Librarian
            </Typography>
            <List sx={{ py: 0 }}>
              {menuItems.librarian.map((item) => (
                <ListItem key={item.path} disablePadding>
                  <ListItemButton
                    selected={selectedItem === item.path}
                    onClick={() => handleItemClick(item.path)}
                    sx={{ borderRadius: 1, mb: 0.5 }}
                  >
                    <ListItemIcon sx={{ minWidth: 40 }}>
                      <span style={{ fontSize: "1.25rem" }}>{item.icon}</span>
                    </ListItemIcon>
                    <ListItemText primary={item.label} />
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
              variant="subtitle2"
              sx={{
                px: 2,
                py: 1,
                fontWeight: 600,
                color: "text.secondary",
                textTransform: "uppercase",
                fontSize: "0.75rem",
              }}
            >
              Admin
            </Typography>
            <List sx={{ py: 0 }}>
              {menuItems.admin.map((item) => (
                <ListItem key={item.path} disablePadding>
                  <ListItemButton
                    selected={selectedItem === item.path}
                    onClick={() => handleItemClick(item.path)}
                    sx={{ borderRadius: 1, mb: 0.5 }}
                  >
                    <ListItemIcon sx={{ minWidth: 40 }}>
                      <span style={{ fontSize: "1.25rem" }}>{item.icon}</span>
                    </ListItemIcon>
                    <ListItemText primary={item.label} />
                  </ListItemButton>
                </ListItem>
              ))}
            </List>
          </>
        )}
      </Box>
    </Drawer>
  );
};
