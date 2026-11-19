import * as SecureStore from "expo-secure-store";

const ACCESS = "auth_access_token";
const REFRESH = "auth_refresh_token";

export const saveTokens = async (access, refresh) => {
  if (!access || !refresh) throw new Error("saveTokens requires both tokens");
  // The backend rotates the refresh token on every refresh and invalidates the
  // old one. Write it first so a failed access-token write can still recover
  // on the next request by refreshing with the new token.
  await SecureStore.setItemAsync(REFRESH, refresh);
  await SecureStore.setItemAsync(ACCESS, access);
};

export const getAccessToken = () => SecureStore.getItemAsync(ACCESS);
export const getRefreshToken = () => SecureStore.getItemAsync(REFRESH);

export const clearTokens = async () => {
  await Promise.all([
    SecureStore.deleteItemAsync(ACCESS),
    SecureStore.deleteItemAsync(REFRESH),
  ]);
};
