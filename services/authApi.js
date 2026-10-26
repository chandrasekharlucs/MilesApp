import { api } from "./api";

export async function requestOtp(email) {
  const { data } = await api.post("/auth/otp/request", { email });
  return data;
}

export async function verifyOtp({ email, code, name }) {
  const { data } = await api.post("/auth/otp/verify", {
    email,
    code,
    name,
  });
  return data;
}

export async function fetchMe() {
  const { data } = await api.get("/auth/me");
  return data;
}

export async function refreshTokens(refreshToken) {
  const { data } = await api.post("/auth/refresh", { refreshToken });
  return data;
}

export async function logoutApi(refreshToken) {
  try {
    await api.post("/auth/logout", { refreshToken });
  } catch {}
}
