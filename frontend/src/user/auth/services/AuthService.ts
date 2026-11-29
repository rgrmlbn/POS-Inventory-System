import axios from "axios";
import type {
  AuthResponse,
  LoginRequest,
  RefreshTokenRequest,
} from "../types/Auth";

const BASE_URL = import.meta.env.VITE_API_URL;

export const AuthService = {
  async login(request: LoginRequest) {
    const response = await axios.post<AuthResponse>(
      BASE_URL + "/api/v1/auth/login",
      request,
    );
    return response.data;
  },

  async refreshToken(request: RefreshTokenRequest) {
    const response = await axios.post<AuthResponse>(
      BASE_URL + "/api/v1/auth/refresh-token",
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