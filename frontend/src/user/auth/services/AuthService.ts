import axios from "axios";
import type {
  AuthResponse,
  LoginRequest,
  RefreshTokenRequest,
} from "../types/Auth";

let sessionInitialization: Promise<"authenticated" | "anonymous"> | null = null;

export const AuthService = {
  async login(request: LoginRequest) {
    const response = await axios.post<AuthResponse>(
      "/api/v1/auth/login",
      request,
    );
    return response.data;
  },

  initializeSession() {
    if (!sessionInitialization) {
      sessionInitialization = (async (): Promise<
        "authenticated" | "anonymous"
      > => {
        const refreshToken = AuthService.getRefreshToken();
        if (!refreshToken) {
          AuthService.clearTokens();
          return "anonymous";
        }

        try {
          const response = await AuthService.refreshToken({ refreshToken });
          AuthService.storeTokens(response);
          return "authenticated";
        } catch (error) {
          if (axios.isAxiosError(error) && error.response?.status === 401) {
            AuthService.clearTokens();
            return "anonymous";
          }
          throw error;
        }
      })().finally(() => {
        sessionInitialization = null;
      });
    }

    return sessionInitialization;
  },

  async logout() {
    await axios.post("/api/v1/auth/logout");
    AuthService.clearTokens();
  },

  async refreshToken(request: RefreshTokenRequest) {
    const response = await axios.post<AuthResponse>(
      "/api/v1/auth/refresh-token",
      request,
    );
    return response.data;
  },

  storeTokens(response: AuthResponse) {
    localStorage.setItem("accessToken", response.accessToken); // (key, value)
    localStorage.setItem("refreshToken", response.refreshToken);
  },

  getAccessToken() {
    return localStorage.getItem("accessToken");
  },

  getRefreshToken() {
    return localStorage.getItem("refreshToken");
  },

  clearTokens() {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
  },
};