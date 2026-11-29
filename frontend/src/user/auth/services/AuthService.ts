import axios from "axios";
import type {
  AuthResponse,
  LoginRequest,
  RefreshTokenRequest,
} from "../types/Auth";

const BASE_URL = import.meta.env.VITE_API_URL;
const ACCESS_TOKEN_KEY = "pos.accessToken";
const REFRESH_TOKEN_KEY = "pos.refreshToken";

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
    localStorage.setItem(ACCESS_TOKEN_KEY, response.accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, response.refreshToken);
  },

  getAccessToken() {
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  },

  getRefreshToken() {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  },

  clearTokens() {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  },
};
