import * as SecureStore from "expo-secure-store";

const ACCESS = "auth_access_token";
const REFRESH = "auth_refresh_token";

export const saveTokens = async (access, refresh) => {
  if (!access || !refresh) throw new Error("saveTokens requires both tokens");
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
