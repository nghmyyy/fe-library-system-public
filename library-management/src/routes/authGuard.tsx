import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAppSelector } from "../store/hooks";
import { CircularProgress } from "@mui/material";

export const AuthGuard: React.FC = () => {
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const isRestoring = useAppSelector((state) => state.auth.isRestoring);
  if (isRestoring) {
    return <CircularProgress />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth/login" replace />;
  }

  return <Outlet />;
};
