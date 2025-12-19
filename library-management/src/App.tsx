import { RouterProvider } from "react-router-dom";
import "./App.css";
import { router } from "./routes/router";
import { ToastContainer } from "react-toastify";
import { useAppDispatch, useAppSelector } from "./store/hooks";
import { useEffect } from "react";
import { restoreAuth } from "./features/auth/slice/authSlice";
import { getAccountById } from "./features/account/slice/accountSlice";
import { fetchCart } from "./features/books/slice/booksCartSlice";
import { ThemeProvider } from "./theme/ThemeContext";

function App() {
  const dispatch = useAppDispatch();
  const currentUser = useAppSelector((s) => s.auth.user);
  const isAuthenticated = useAppSelector((s) => s.auth.isAuthenticated);

  useEffect(() => {
    dispatch(restoreAuth());
  }, [dispatch]);

  useEffect(() => {
    if (currentUser?.id) {
      dispatch(getAccountById(currentUser.id));
      // Fetch user's cart when authenticated
      if (isAuthenticated) {
        dispatch(fetchCart());
      }
    }
  }, [dispatch, currentUser?.id, isAuthenticated]);
  return (
    <>
      <ThemeProvider>
        <RouterProvider router={router} />
        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          pauseOnHover
        />
      </ThemeProvider>
    </>
  );
}

export default App;
