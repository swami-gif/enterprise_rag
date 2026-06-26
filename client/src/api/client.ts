import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:4000"
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("eka_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("eka_token");
      localStorage.removeItem("eka_user");
    }
    return Promise.reject(error);
  }
);

export type ApiError = {
  response?: {
    data?: {
      message?: string;
    };
  };
};

export function getErrorMessage(error: unknown) {
  const apiError = error as ApiError;
  return apiError.response?.data?.message ?? "Something went wrong";
}
