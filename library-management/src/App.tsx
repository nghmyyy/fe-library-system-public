import { RouterProvider } from "react-router-dom";
import "./App.css";
import { router } from "./routes/router";
import { ToastContainer } from "react-toastify";
import { useAppDispatch } from "./store/hooks";
import { useEffect } from "react";
import {restoreAuth} from "./features/auth/slice/authSlice";

function App() {
  const dispatch = useAppDispatch();
  useEffect(() => {
    dispatch(restoreAuth());
  }, [dispatch]);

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
