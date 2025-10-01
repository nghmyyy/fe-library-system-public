import axios from "axios";
import { toast } from "react-toastify";
const apiClient = axios.create({
  baseURL: process.env.VITE_APP_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.error?.details ||
      error.response?.data?.error?.message ||
      "Failed!";
    toast.error(message);

    return Promise.reject(error);
  }
);

export default apiClient;
