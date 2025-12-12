import { RouterProvider } from "react-router-dom";
import "./App.css";
import { router } from "./routes/router";
import { ToastContainer } from "react-toastify";
import { useAppDispatch, useAppSelector } from "./store/hooks";
import { useEffect } from "react";
import { restoreAuth } from "./features/auth/slice/authSlice";
import { getAccountById } from "./features/account/slice/accountSlice";
function App() {
  const dispatch = useAppDispatch();
  const currentUser = useAppSelector((s) => s.auth.user);
  useEffect(() => {
    dispatch(restoreAuth());
  }, [dispatch]);
  useEffect(() => {
    if (currentUser?.id) {
      dispatch(getAccountById(currentUser.id));
    }
  }, [dispatch, currentUser?.id]);
  return (
    <>
      <RouterProvider router={router} />
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        pauseOnHover
      />
    </>
  );
}

export default App;
