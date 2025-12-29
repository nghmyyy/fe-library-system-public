import { useState } from "react";
import {
  Drawer,
  Box,
  Typography,
  IconButton,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Divider,
  Button,
  Stack,
  Paper,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import DeleteIcon from "@mui/icons-material/Delete";
import ShoppingCartCheckoutIcon from "@mui/icons-material/ShoppingCartCheckout";
import { useAppSelector, useAppDispatch } from "../../../store/hooks";
import { syncRemoveFromCart, syncClearCart } from "../slice/booksCartSlice";
import { createLendingRequest } from "../../lendings/slice/lendingSlice";
import { toast } from "react-toastify";
import { getPdfUrl } from "../../../utils";
import type { Book } from "../types/books.type";
import { useNavigate } from "react-router";
import { EUserRole } from "../../../constants/enum";
import { ConfirmLendingDialog } from "../../lendings/components/ConfirmLendingRequest";
import { logBookEvent } from "../../../services/events.service";

interface BookCartDrawerProps {
  open: boolean;
  onClose: () => void;
}

export const BookCartDrawer = ({ open, onClose }: BookCartDrawerProps) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const cartItems = useAppSelector((state) => state.bookCart.items);
  const myAccount = useAppSelector((s) => s.account.account);
  const currentUser = useAppSelector((s) => s.auth.user);

  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  const handleRemoveBook = async (book: Book) => {
    try {
      await dispatch(syncRemoveFromCart(book)).unwrap();
    } catch (error) {
      toast.error("Failed to remove book from cart");
    }
  };

  const handleClearCart = async () => {
    if (cartItems.length === 0) return;

    if (
      window.confirm(
        "Are you sure you want to remove all books from your lending cart?"
      )
    ) {
      try {
        await dispatch(syncClearCart()).unwrap();
        toast.success("Cart cleared");
      } catch (error) {
        toast.error("Failed to clear cart");
      }
    }
  };

  const handleCheckout = () => {
    if (cartItems.length === 0) {
      toast.warning("Your lending cart is empty!");
      return;
    }

    // Kiểm tra đăng nhập
    if (!currentUser?.id) {
      toast.error("Please login first!");
      navigate("/login");
      return;
    }

    // Kiểm tra role
    if (myAccount?.role !== EUserRole.MEMBER) {
      toast.warning("Only members can create lending requests!");
      return;
    }

    // Mở confirm dialog ngay tại đây
    setShowConfirmDialog(true);
  };

  const handleConfirmLending = async () => {
    try {
      const book_ids = cartItems.map((book) => String(book.id));
      if (myAccount?.member_id) {
        // log checkout events for each books
        cartItems.forEach((book) => {
          logBookEvent({
            book_id: book.id,
            event_type: "checkout",
            source: "cart_checkout",
          });
        });
        await dispatch(
          createLendingRequest({
            member_id: myAccount.member_id,
            book_ids,
          })
        ).unwrap();

        // Đóng dialog và drawer
        setShowConfirmDialog(false);
        onClose();

        // Clear cart
        await dispatch(syncClearCart()).unwrap();

        // Navigate đến MyLendingList để xem request vừa tạo
        navigate("/app/my-lending-list");

        toast.success("Lending request created successfully!");
      }
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <>
      <Drawer
        anchor="right"
        open={open}
        onClose={onClose}
        PaperProps={{
          sx: {
            width: { xs: "100%", sm: 400 },
            bgcolor: "background.default",
          },
        }}
      >
        <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
          {/* Header */}
          <Box
            sx={{
              p: 2,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderBottom: 1,
              borderColor: "divider",
              bgcolor: "primary.main",
              color: "primary.contrastText",
            }}
          >
            <Typography
              variant="h6"
              fontWeight={600}
              color="primary.constrastText"
            >
              Lending Cart ({cartItems.length})
            </Typography>
            <IconButton
              onClick={onClose}
              sx={{ color: "primary.contrastText" }}
            >
              <CloseIcon />
            </IconButton>
          </Box>

          {/* Cart Items List */}
          <Box sx={{ flex: 1, overflow: "auto", p: 2 }}>
            {cartItems.length === 0 ? (
              <Paper
                sx={{
                  textAlign: "center",
                  py: 8,
                  px: 2,
                  bgcolor: "background.paper",
                }}
              >
                <Typography variant="h3" sx={{ mb: 2 }}>
                  📚
                </Typography>
                <Typography variant="h6" fontWeight={600} gutterBottom>
                  Empty
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Add books to your cart to borrow!
                </Typography>
              </Paper>
            ) : (
              <List>
                {cartItems.map((book, index) => (
                  <Box key={book.id}>
                    <ListItem
                      sx={{
                        bgcolor: "background.paper",
                        borderRadius: 2,
                        mb: 2,
                        p: 2,
                      }}
                      secondaryAction={
                        <IconButton
                          edge="end"
                          aria-label="delete"
                          onClick={() => handleRemoveBook(book)}
                          sx={{
                            color: "error.main",
                            "&:hover": {
                              bgcolor: "error.light",
                              color: "error.dark",
                            },
                          }}
                        >
                          <DeleteIcon />
                        </IconButton>
                      }
                    >
                      <ListItemAvatar>
                        <Avatar
                          variant="rounded"
                          src={getPdfUrl(book.cover_url)}
                          alt={book.title}
                          sx={{
                            width: 60,
                            height: 80,
                            mr: 1,
                            bgcolor: "background.paper",
                          }}
                        >
                          📖
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={
                          <Typography
                            variant="subtitle1"
                            fontWeight={600}
                            sx={{
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              display: "-webkit-box",
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: "vertical",
                            }}
                          >
                            {book.title}
                          </Typography>
                        }
                        secondary={
                          <Stack spacing={0.5} sx={{ mt: 0.5 }}>
                            <Typography variant="body2" color="text.secondary">
                              {book.author}
                            </Typography>
                            <Typography
                              variant="caption"
                              sx={{
                                px: 1,
                                py: 0.25,
                                bgcolor: "action.selected",
                                color: "info.main",
                                borderRadius: 1,
                                display: "inline-block",
                                fontWeight: 600,
                                width: "fit-content",
                              }}
                            >
                              {book.genre}
                            </Typography>
                          </Stack>
                        }
                      />
                    </ListItem>
                    {index < cartItems.length - 1 && <Divider sx={{ my: 1 }} />}
                  </Box>
                ))}
              </List>
            )}
          </Box>

          {/* Footer Actions */}
          {cartItems.length > 0 && (
            <Box
              sx={{
                p: 2,
                borderTop: 1,
                borderColor: "divider",
                bgcolor: "background.paper",
              }}
            >
              <Stack spacing={2}>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    p: 2,
                    bgcolor: "background.default",
                    borderRadius: 2,
                  }}
                >
                  <Typography variant="subtitle1" fontWeight={600}>
                    Total number of books:
                  </Typography>
                  <Typography variant="h6" fontWeight={700}>
                    {cartItems.length}
                  </Typography>
                </Box>

                <Button
                  variant="contained"
                  fullWidth
                  size="large"
                  startIcon={<ShoppingCartCheckoutIcon />}
                  onClick={handleCheckout}
                  sx={{
                    bgcolor: "primary.main",
                    fontWeight: 600,
                    textTransform: "none",
                    py: 1.5,
                    "&:hover": {
                      bgcolor: "var(--blue-600)",
                    },
                  }}
                >
                  Lending Book
                </Button>

                <Button
                  variant="outlined"
                  fullWidth
                  onClick={handleClearCart}
                  sx={{
                    borderColor: "var(--error)",
                    color: "var(--error)",
                    fontWeight: 600,
                    textTransform: "none",
                    "&:hover": {
                      borderColor: "var(--error-dark)",
                      bgcolor: "var(--error-light)",
                    },
                  }}
                >
                  Delete All
                </Button>
              </Stack>
            </Box>
          )}
        </Box>
      </Drawer>

      {/* Confirm Lending Dialog */}
      <ConfirmLendingDialog
        open={showConfirmDialog}
        onClose={() => setShowConfirmDialog(false)}
        onConfirm={handleConfirmLending}
        cartItems={cartItems}
      />
    </>
  );
};
