import { createBrowserRouter } from "react-router-dom";
import { AuthGuard } from "./authGuard";
import Login from "../features/auth/pages/Login";
import Register from "../features/auth/pages/Register";
import MainLayout from "../layout/MainLayout";
import MyAccount from "../features/account/pages/MyAccount";
import { Dashboard } from "../layout/Dashboard";
import { ManageUsers } from "../features/user/pages/ManageUsers";
import { ManageBooks } from "../features/books/pages/ManageBooks";
import { DetailedBook } from "../features/books/pages/DetailedBook";
import { BrowseBooks } from "../features/books/pages/BrowseBooks";
import { DeleteBook } from "../features/books/pages/DeleteBooks";
import { MyLendingList } from "../features/lendings/page/MyLendingList";
import { ManageLendings } from "../features/lendings/page/ManageLendings";
// import { ResetPassword } from "../features/auth/pages/ResetPassword";
import VerifyEmail from "../features/auth/pages/VerifyEmail";
import TwoFactorSettings from "../features/account/pages/TwoFactorSettings";
import { EnterEmail } from "../features/auth/pages/EnterEmail";
import ManageUsersByAdmin from "../features/user/pages/ManageUsersByAdmin";
import ReactivateAccount from "../features/auth/pages/ReactivateAccount";
import RequestReactivation from "../features/auth/pages/RequestReactivation";
import DeactivateAccount from "../features/account/pages/DeactivateAccount";
import MemberProfile from "../features/account/pages/MemberProfile";
import { MemberProfile as PublicMemberProfile } from "../features/user/pages/MemberProfile";
import { ManageRacks } from "../features/racks/page/ManageRacks";
import { CheckinMonitor } from "../features/lendings/page/CheckinMonitor";
import { RoleGuard } from "./RoleGuard";
import { LandingPage } from "../pages/LandingPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <LandingPage />,
  },
  {
    path: "/verify-email",
    element: <VerifyEmail />,
  },
  {
    path: "/reactivate-account",
    element: <ReactivateAccount />,
  },
  {
    path: "/auth",
    children: [
      { path: "login", element: <Login /> },
      { path: "register", element: <Register /> },
      { path: "enter-email", element: <EnterEmail /> },
      { path: "request-reactivation", element: <RequestReactivation /> },
    ],
  },
  {
    path: "/app",
    element: <AuthGuard />,
    children: [
      {
        element: <MainLayout />,
        children: [
          { index: true, element: <Dashboard /> },
          { path: "browse", element: <BrowseBooks /> },
          { path: "my-account/:id", element: <MyAccount /> },
          { path: "book/:id/preview/", element: <DetailedBook /> },
          { path: "my-lending-list", element: <MyLendingList /> },
          { path: "2fa-settings", element: <TwoFactorSettings /> },
          { path: "profile", element: <MemberProfile /> },
          { path: "member/:id", element: <PublicMemberProfile /> },
          { path: "deactivate-account", element: <DeactivateAccount /> },
          { path: "checkin-monitor", element: <CheckinMonitor /> },

          //required librian role
          {
            element: <RoleGuard allowedRoles={["admin", "librarian"]} />,
            children: [
              { path: "manage-books", element: <ManageBooks /> },
              { path: "delete-books", element: <DeleteBook /> },
              { path: "manage-lendings", element: <ManageLendings /> },
              { path: "manage-members", element: <ManageUsers /> },
              { path: "manage-racks", element: <ManageRacks /> },
            ],
          },
          //required admin role
          {
            element: <RoleGuard allowedRoles={["admin"]} />,
            children: [
              // { path: "reset-password", element: <ResetPassword /> },
              { path: "manage-users", element: <ManageUsersByAdmin /> },
            ],
          },
        ],
      },
    ],
  },
]);
