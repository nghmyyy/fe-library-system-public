import { Outlet } from "react-router";
import { HeaderBar } from "./HeaderBar";

export default function MainLayout() {
  return (
    <>
      <HeaderBar />
      <main>
        <Outlet />
      </main>
    </>
  );
}
