import axios from "axios";

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Track if a refresh is already in progress
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, shouldRetry = true) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (shouldRetry) {
      resolve();
    } else {
      reject(error);
    }
  });
  failedQueue = [];
};

// Response interceptor — handles silent token refresh
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Only handle 401 with tokenExpired flag, and don't retry refresh endpoint
    if (
      error.response?.status === 401 &&
      error.response?.data?.tokenExpired &&
      !originalRequest._retry &&
      !originalRequest.url?.includes("/user/refresh")
    ) {
      if (isRefreshing) {
        // Another request is already refreshing — queue this one
        return new Promise((resolve, reject) => {
          failedQueue.push({
            resolve: () => resolve(axiosInstance(originalRequest)),
            reject,
          });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        await axiosInstance.post("/user/refresh");
        processQueue(null, true);
        // Retry the original request with the new access token cookie
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, false);
        // Refresh failed — redirect to login
        // Dispatch a custom event that App.jsx listens for
        window.dispatchEvent(new CustomEvent("auth:logout"));
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
