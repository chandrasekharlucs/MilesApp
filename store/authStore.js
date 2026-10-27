// store/authStore.js
import { create } from "zustand";
import { api } from "../services/api";
import { normalizeIndianPhone } from "../utils/auth";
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

  otpRef: null,
  pendingUser: null,

  setOtpRef: (ref) => set({ otpRef: ref }),

  sendOtp: async (phone, name, email) => {
    const normalizedPhone = normalizeIndianPhone(phone);
    set({
      pendingUser: { phone: normalizedPhone, name, email },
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
      } else {
        console.log("MSG91_SEND_OTP_ERROR1:", response);
        set({
          otpSending: false,
          error: response.message || "Failed to send OTP",
        });
        throw new Error(response.message || "Failed to send OTP");
      }
    } catch (err) {
      console.log("MSG91_SEND_OTP_ERROR:", JSON.stringify(err, null, 2));
      set({ otpSending: false, error: err.message || "Failed to send OTP" });
      throw err;
    }
  },

  verifyOtp: async (otp) => {
    set({ verifying: true, error: null });
    const { otpRef, pendingUser } = get();

    if (!otpRef?.current) {
      set({ verifying: false, error: "MSG91 SDK not initialized" });
      return false;
    }

    try {
      const response = await otpRef.current.verifyOtp(otp);

      if (response.type === "success") {
        // 👇 Send msg91Token and user details to our backend
        const { data: authData } = await api.post("/auth/otp/verify", {
          msg91Token: response.message,
          name: pendingUser?.name,
          email: pendingUser?.email,
        });

        await saveTokens(authData.accessToken, authData.refreshToken);
        set({
          user: authData.user,
          verifying: false,
          pendingUser: null,
          loading: false,
        });
        return true;
      } else {
        set({ verifying: false, error: response.message || "Invalid OTP" });
        return false;
      }
    } catch (err) {
      set({ verifying: false, error: "Verification failed. Try again." });
      return false;
    }
  },

  onMsg91Completion: async (data) => {
    set({ otpSending: false, verifying: false });
    console.log("MSG91 Completion Data:", data);
    if (data.type === "success") {
      try {
        const pending = get().pendingUser;
        const { data: authData } = await api.post("/auth/otp/verify", {
          msg91Token: data.message,
          name: pending?.name,
          email: pending?.email,
        });

        await saveTokens(authData.accessToken, authData.refreshToken);
        set({ user: authData.user, pendingUser: null, loading: false });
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
    } catch {
      await clearTokens();
      set({ user: null, loading: false });
    }
  },

  logout: async () => {
    const rt = await getRefreshToken();
    if (rt) {
      try {
        await api.post("/auth/logout", { refreshToken: rt });
      } catch {}
    }
    await clearTokens();
    set({ user: null });
  },
}));
