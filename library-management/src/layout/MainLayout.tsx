import { Outlet } from "react-router";
import { HeaderBar } from "./HeaderBar";
import { useAppDispatch } from "../store/hooks";
import { useEffect } from "react";
import { getAllBooks } from "../features/books/slice/booksSlice";

export default function MainLayout() {
  const dispatch = useAppDispatch();
  useEffect(() => {
    dispatch(getAllBooks());
  }, [dispatch]);
  return (
    <>
      <HeaderBar />
      <main>
        <Outlet />
      </main>
    </>
  );
}
