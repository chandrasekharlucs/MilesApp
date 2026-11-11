// store/authStore.js
import { create } from "zustand";
import { api } from "../services/api";
import { clearAuth, normalizeIndianPhone, saveUser } from "../utils/auth";
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  saveTokens,
} from "../utils/tokenStore";
import { useLocationStore } from "./locationStore";
import { useRfidStore } from "./rfidStore";

export const useAuthStore = create((set, get) => ({
  user: null,
  loading: true,
  otpSending: false,
  verifying: false,
  error: null,

  otpRef: null,
  pendingUser: null,

  setOtpRef: (ref) => set({ otpRef: ref }),

  sendOtp: async (phone) => {
    const normalizedPhone = normalizeIndianPhone(phone);
    // Login-only flow: no name/email at this stage.
    set({
      user: null,
      pendingUser: { phone: normalizedPhone },
      otpSending: true,
      error: null,
    });
    const { otpRef } = get();

    if (!otpRef?.current) {
      set({ error: "MSG91 SDK not initialized", otpSending: false });
      throw new Error("SDK not initialized");
    }

    try {
      const response = await otpRef.current.sendOtp(normalizedPhone);
      if (response.type === "success") {
        set({ otpSending: false });
        return true;
      }
      set({
        otpSending: false,
        error: response.message || "Failed to send OTP",
      });
      throw new Error(response.message || "Failed to send OTP");
    } catch (err) {
      set({ otpSending: false, error: err.message || "Failed to send OTP" });
      throw err;
    }
  },

  /**
   * Verifies the OTP and asks the backend for the user.
   *
   * Backend contract:
   *   POST /auth/otp/verify  { msg91Token }
   *   → { accessToken, refreshToken, user }
   *
   * `user.name` is empty/null for brand-new users (created just with phone).
   * The router in verify.js reads that to decide next destination.
   */
  verifyOtp: async (otp) => {
    set({ verifying: true, error: null });
    const { otpRef } = get();

    if (!otpRef?.current) {
      set({ verifying: false, error: "MSG91 SDK not initialized" });
      return false;
    }

    try {
      const response = await otpRef.current.verifyOtp(otp);

      if (response.type === "success") {
        const { data: authData } = await api.post("/auth/otp/verify", {
          msg91Token: response.message,
        });

        await saveTokens(authData.accessToken, authData.refreshToken);
        await saveUser(authData.user);
        set({
          user: authData.user,
          verifying: false,
          pendingUser: null,
          loading: false,
          error: null,
        });
        return true;
      }

      set({ verifying: false, error: response.message || "Invalid OTP" });
      return false;
    } catch (err) {
      set({ verifying: false, error: "Verification failed. Try again." });
      return false;
    }
  },

  onMsg91Completion: async (data) => {
    set({ otpSending: false, verifying: false });
    if (data.type === "success") {
      try {
        const { data: authData } = await api.post("/auth/otp/verify", {
          msg91Token: data.message,
        });

        await saveTokens(authData.accessToken, authData.refreshToken);
        await saveUser(authData.user);
        set({
          user: authData.user,
          pendingUser: null,
          loading: false,
          error: null,
        });
      } catch (error) {
        set({ error: "Backend verification failed." });
      }
    } else {
      set({ error: "OTP verification failed. Try again." });
    }
  },

  updateProfile: async (updates) => {
    try {
      const { data } = await api.patch("/auth/profile", updates);
      set({ user: data });
      await saveUser(data);
      return data;
    } catch (e) {
      console.warn("Failed to update profile", e);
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
      const { data } = await api.get("/auth/me");
      set({ user: data, loading: false });
      await saveUser(data);
    } catch {
      await clearTokens();
      await clearAuth();
      set({ user: null, loading: false });
    }
  },

  logout: async () => {
    const rt = await getRefreshToken().catch(() => null);

    try {
      await clearTokens();
      await clearAuth();
    } catch (e) {
      console.warn("[auth] clearTokens failed:", e);
    }

    set({
      user: null,
      pendingUser: null,
      error: null,
      otpSending: false,
      verifying: false,
      loading: false,
    });

    try {
      await useLocationStore.getState().clearLocation();
    } catch {}
    try {
      useRfidStore.getState().clearCard();
    } catch {}

    if (rt) {
      api.post("/auth/logout", { refreshToken: rt }).catch(() => {});
    }
  },
}));
