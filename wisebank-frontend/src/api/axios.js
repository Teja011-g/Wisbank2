import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000",
  timeout: 10000
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("wisebank_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("wisebank_user");
      localStorage.removeItem("wisebank_token");
    }

    return Promise.reject(error);
  }
);

export default api;