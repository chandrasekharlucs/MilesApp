import axios from "axios";
import Constants from "expo-constants";
import { Platform } from "react-native";
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  saveTokens,
} from "../utils/tokenStore";

function resolveBaseUrl() {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL;
  if (fromEnv) return fromEnv;

  if (!__DEV__) {
    return "https://api.mileselectric.in";
  }

  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const host = hostUri.split(":")[0];
    const isLocal = host === "localhost" || host === "127.0.0.1";
    if (isLocal && Platform.OS === "android") return "http://10.0.2.2:3000";
    return `http://${host}:3000`;
  }
  if (Platform.OS === "android") return "http://10.0.2.2:3000";
  return "http://localhost:3000";
}

export const BASE_URL = resolveBaseUrl();
export const api = axios.create({ baseURL: BASE_URL, timeout: 15000 });

// The backend issues a short-lived access token (1 day) and a 30-day refresh
// token. Only these endpoints must NOT trigger a refresh: the refresh call
// itself, OTP verification and logout. /auth/me and /auth/profile DO refresh —
// skipping them used to log the user out as soon as the access token expired.
const NO_REFRESH_PATHS = ["/auth/refresh", "/auth/otp/", "/auth/logout"];
const skipsRefresh = (url = "") =>
  NO_REFRESH_PATHS.some((path) => url.includes(path));

// Network failures, timeouts, 429 and 5xx are transient. A valid refresh token
// must survive them so the next launch/request can try again.
export function isTransientApiError(error) {
  if (!error?.response) return true;
  const status = error.response.status;
  return status === 408 || status === 429 || status >= 500;
}

let refreshing = null;
let sessionExpiredHandler = null;

// The auth store registers a handler so a genuine expiry while the app is open
// updates the UI too. api.js must not import the store (circular dependency).
export function setSessionExpiredHandler(handler) {
  sessionExpiredHandler = handler;
}

// Single-flight: the backend rotates refresh tokens and accepts each one only
// once, so parallel 401s must share a single refresh request.
export async function refreshAccessToken() {
  if (refreshing) return refreshing;

  refreshing = (async () => {
    const stored = await getRefreshToken();
    if (!stored) throw new Error("No refresh token");
    const { data } = await axios.post(
      `${BASE_URL}/auth/refresh`,
      { refreshToken: stored.trim() },
      { timeout: 15000 },
    );
    if (!data?.accessToken || !data?.refreshToken) {
      throw new Error("Invalid refresh response");
    }
    await saveTokens(data.accessToken, data.refreshToken);
    return data.accessToken;
  })();

  try {
    return await refreshing;
  } finally {
    refreshing = null;
  }
}

// Attach access token to every request
api.interceptors.request.use(async (config) => {
  const token = await getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auto-refresh on 401 (once per request), including /auth/me
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (
      error.response?.status !== 401 ||
      !original ||
      original._retry ||
      skipsRefresh(original.url)
    ) {
      return Promise.reject(error);
    }

    original._retry = true;
    try {
      const token = await refreshAccessToken();
      original.headers = original.headers || {};
      original.headers.Authorization = `Bearer ${token}`;
      return await api(original);
    } catch (refreshError) {
      if (isTransientApiError(refreshError)) {
        // Could not reach the auth server: keep the tokens for a later retry.
        error._authRefreshTransient = true;
      } else {
        // Refresh token expired/invalid: the session is really over.
        await clearTokens().catch(() => {});
        try {
          sessionExpiredHandler?.();
        } catch (e) {
          console.warn("[api] session-expired handler failed:", e);
        }
      }
      return Promise.reject(error);
    }
  },
);
