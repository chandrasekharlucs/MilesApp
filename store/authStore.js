import { create } from "zustand";
import {
  api,
  setSessionExpiredHandler,
} from "../services/api";
import {
  clearAuth,
  getUser,
  normalizeIndianPhone,
  saveUser,
} from "../utils/auth";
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

  clearSession: async () => {
    try {
      await clearTokens();
    } catch (e) {
      console.warn("[auth] clearTokens failed:", e);
    }
    try {
      await clearAuth();
    } catch (e) {
      console.warn("[auth] clearAuth failed:", e);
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
  },

  restoreSession: async () => {
    set({ loading: true });
    let cachedUser = null;
    try {
      const [token, user] = await Promise.all([getAccessToken(), getUser()]);
      cachedUser = user;
      if (!token) {
        set({ user: null, loading: false });
        return;
      }

      try {
        const { data } = await api.get("/auth/me");
        set({ user: data, loading: false });
        await saveUser(data);
      } catch (e) {
        const sessionExpired =
          e?.response?.status === 401 && !e?._authRefreshTransient;
        if (sessionExpired) {
          await get().clearSession();
        } else {
          set({ user: cachedUser, loading: false });
        }
      }
    } catch (e) {
      console.warn("[auth] restoreSession failed:", e?.message);
      set({ user: cachedUser, loading: false });
    }
  },

  logout: async () => {
    const rt = await getRefreshToken().catch(() => null);
    await get().clearSession();
    if (rt) {
      api.post("/auth/logout", { refreshToken: rt }).catch(() => {});
    }
  },
}));

setSessionExpiredHandler(() => {
  const state = useAuthStore.getState();
  if (!state.user && !state.loading) return;
  state.clearSession().catch(() => {});
});
