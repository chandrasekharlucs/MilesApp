// store/authStore.js
import { create } from "zustand";
import {
  requestOtp as apiRequestOtp,
  verifyOtp as apiVerifyOtp,
  fetchMe,
  logoutApi,
} from "../services/authApi";
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  saveTokens,
} from "../utils/tokenStore";

export const useAuthStore = create((set, get) => ({
  user: null,
  loading: true,
  otpSending: false,
  verifying: false,
  error: null,

  isAuthenticated: () => !!get().user,
  isAdmin: () => get().user?.role === "ADMIN",

  requestOtp: async (email) => {
    set({ otpSending: true, error: null });
    try {
      const data = await apiRequestOtp(email);
      set({ otpSending: false });
      return data;
    } catch (e) {
      const msg =
        e.response?.data?.message || e.message || "Failed to send OTP";
      set({ otpSending: false, error: Array.isArray(msg) ? msg[0] : msg });
      throw e;
    }
  },

  verifyOtp: async ({ email, code, name }) => {
    // 👈 Changed to email
    set({ verifying: true, error: null });
    try {
      const { accessToken, refreshToken, user } = await apiVerifyOtp({
        email, // 👈 Changed to email
        code,
        name,
      });
      await saveTokens(accessToken, refreshToken);
      set({ user, verifying: false, loading: false });
      return user;
    } catch (e) {
      const msg =
        e.response?.data?.message || e.message || "Verification failed";
      set({ verifying: false, error: Array.isArray(msg) ? msg[0] : msg });
      throw e;
    }
  },

  restoreSession: async () => {
    set({ loading: true });
    try {
      const token = await getAccessToken();
      if (!token) {
        set({ loading: false, user: null });
        return;
      }
      const user = await fetchMe();
      set({ user, loading: false });
    } catch (error) {
      console.log("Session completely expired. Please log in again.");
      await clearTokens();
      set({ user: null, loading: false });
    }
  },
  updateUser: (updates) => {
    set((state) => ({
      user: state.user ? { ...state.user, ...updates } : null,
    }));
  },

  logout: async () => {
    const rt = await getRefreshToken();
    if (rt) await logoutApi(rt);
    await clearTokens();
    set({ user: null });
  },
}));
