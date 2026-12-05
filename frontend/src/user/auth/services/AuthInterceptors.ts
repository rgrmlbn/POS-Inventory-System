import axios, {
  type AxiosError,
  type InternalAxiosRequestConfig,
} from "axios";
import { AuthService } from "./AuthService";
import type { AuthResponse } from "../types/Auth";

type RetryableRequestConfig = InternalAxiosRequestConfig & {
  _authRetry?: boolean;
};

const BASE_URL = import.meta.env.VITE_API_URL;

let refreshRequest: Promise<AuthResponse> | null = null;

function isApiRequest(config: InternalAxiosRequestConfig) {
  const requestUrl = new URL(
    config.url ?? "",
    config.baseURL ?? window.location.origin,
  );
  const apiOrigin = new URL(
    BASE_URL || window.location.origin,
    window.location.origin,
  ).origin;
  return requestUrl.origin === apiOrigin;
}

function isAuthRequest(config: InternalAxiosRequestConfig) {
  const requestUrl = new URL(
    config.url ?? "",
    config.baseURL ?? window.location.origin,
  );
  return (
    requestUrl.pathname === "/api/v1/auth/login" ||
    requestUrl.pathname === "/api/v1/auth/refresh-token"
  );
}

function refreshAccessToken() {
  if (!refreshRequest) {
    const refreshToken = AuthService.getRefreshToken();
    if (!refreshToken) {
      return Promise.reject(new Error("No refresh token is available."));
    }

    refreshRequest = AuthService.refreshToken({ refreshToken })
      .then((response) => {
        AuthService.storeTokens(response);
        return response;
      })
      .finally(() => {
        refreshRequest = null;
      });
  }
  return refreshRequest;
}

export const AuthInterceptors = {
  install() {
    axios.interceptors.request.use((config) => {
      if (isApiRequest(config) && !isAuthRequest(config)) {
        const accessToken = AuthService.getAccessToken();
        if (accessToken) {
          config.headers.set("Authorization", `Bearer ${accessToken}`);
        }
      }
      return config;
    });

    axios.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const config = error.config as RetryableRequestConfig | undefined;
        if (
          error.response?.status !== 401 ||
          !config ||
          config._authRetry ||
          !isApiRequest(config) ||
          isAuthRequest(config)
        ) {
          return Promise.reject(error);
        }

        if (!AuthService.getRefreshToken()) {
          AuthService.clearTokens();
          window.location.assign("/");
          return Promise.reject(error);
        }

        config._authRetry = true;
        try {
          const response = await refreshAccessToken();
          config.headers.set("Authorization", `Bearer ${response.accessToken}`);
          return await axios(config);
        } catch (refreshError) {
          if (
            axios.isAxiosError(refreshError) &&
            refreshError.response?.status === 401
          ) {
            AuthService.clearTokens();
            window.location.assign("/");
          }
          return Promise.reject(refreshError);
        }
      },
    );
  },
};
