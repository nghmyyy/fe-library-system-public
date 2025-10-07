import { Navigate, createBrowserRouter } from "react-router-dom"; 
import { AuthGuard } from "./authGuard";
import Login from "../features/auth/pages/Login";
import Register from "../features/auth/pages/Register";
import MainLayout from "../layout/MainLayout";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Navigate to="/auth/login" replace />,
  },
  {
    path: "/auth",
    children: [{path: "login", element: <Login />}, {path: "register", element: <Register />}],
  },
  {
    path: '/',
    element: <AuthGuard />,
    children: [
      {path: "app",
        element: <MainLayout />
      }
    ]
  }
]);
