import axios, { AxiosInstance, AxiosResponse } from "axios";

const api: AxiosInstance = axios.create({
  baseURL: "/api/v1",
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

api.interceptors.response.use(
  (response: AxiosResponse<Response>) => response,
  async (error) => {
    let message =
      error.response?.data?.message ||
      error.response?.data?.error ||
      error.response?.data?.detail ||
      error.message ||
      "Something went wrong";

    if (error.code === "ERR_NETWORK") {
      message = "Unable to connect to server. Please check your internet.";
    }

    const config = error.config;
    const requestUrl: string = config?.url ?? "";

    if (
      error.response?.status === 401 &&
      config &&
      !requestUrl.startsWith("/auth/") &&
      typeof window !== "undefined" &&
      !window.location.pathname.startsWith("/login")
    ) {
      config._retryCount = config._retryCount || 0;

      if (config._retryCount < 2) {
        config._retryCount++;

        await new Promise((resolve) => setTimeout(resolve, 500));

        return api.request(config);
      }

      const next = encodeURIComponent(
        window.location.pathname + window.location.search,
      );

      window.location.href = `/login?next=${next}`;
    }

    return Promise.reject(new Error(message));
  },
);

export default api;
