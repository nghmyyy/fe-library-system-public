import { Navigate, Outlet } from "react-router-dom";
import { useAppSelector } from "../store/hooks";

type RoleGuardProps = {
  allowedRoles: string[];
};

export const RoleGuard: React.FC<RoleGuardProps> = ({ allowedRoles }) => {
  const myAccount = useAppSelector((s) => s.account.account);

  if (!myAccount) {
    return <Navigate to="/auth/login" replace />;
  }

  if (!allowedRoles.includes(myAccount.role)) {
    return <Navigate to="/app" replace />;
  }

  return <Outlet />;
};
