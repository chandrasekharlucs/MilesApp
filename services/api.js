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

// Attach access token to every request
api.interceptors.request.use(async (config) => {
  const token = await getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auto-refresh on 401 (once)
let refreshing = null;
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (
      error.response?.status === 401 &&
      !original._retry &&
      !original.url?.includes("/auth/")
    ) {
      original._retry = true;
      try {
        if (!refreshing) {
          refreshing = (async () => {
            const rt = await getRefreshToken();
            if (!rt) throw new Error("No refresh token");
            const { data } = await axios.post(`${BASE_URL}/auth/refresh`, {
              refreshToken: rt,
            });
            await saveTokens(data.accessToken, data.refreshToken);
            return data.accessToken;
          })();
        }
        const newToken = await refreshing;
        refreshing = null;
        original.headers.Authorization = `Bearer ${newToken}`;
        return api(original);
      } catch (e) {
        refreshing = null;
        await clearTokens();
        return Promise.reject(error);
      }
    }
    return Promise.reject(error);
  },
);
