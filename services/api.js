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

const NO_REFRESH_PATHS = ["/auth/refresh", "/auth/otp/", "/auth/logout"];
const skipsRefresh = (url = "") =>
  NO_REFRESH_PATHS.some((path) => url.includes(path));

export function isTransientApiError(error) {
  if (!error?.response) return true;
  const status = error.response.status;
  return status === 408 || status === 429 || status >= 500;
}

let refreshing = null;
let sessionExpiredHandler = null;

export function setSessionExpiredHandler(handler) {
  sessionExpiredHandler = handler;
}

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

api.interceptors.request.use(async (config) => {
  const token = await getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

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
        error._authRefreshTransient = true;
      } else {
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
