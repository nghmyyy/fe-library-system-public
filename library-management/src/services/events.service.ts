import apiClient from "../api/apiClient";

export const logBookEvent = async (payload: {
  book_id: string;
  event_type: "impression" | "click" | "view" | "favorite" | "checkout";
  position?: number;
  source?: string;
}) => {
  try {
    apiClient.post("/api/books/events", payload);
  } catch (error) {
    console.error("Error logging book event:", error);
  }
};
