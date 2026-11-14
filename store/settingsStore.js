// store/settingsStore.js
import { create } from "zustand";
import { api } from "../services/api";

export const useSettingsStore = create((set, get) => ({
  settings: {
    notifyCharging: true,
    notifySecurity: true,
    notifyPromos: false,
    locationPrivacy: true,
  },
  loading: true,
  processingDelete: false,

  fetchSettings: async () => {
    set({ loading: true });
    try {
      const { data } = await api.get("/auth/me");
      set({
        settings: {
          notifyCharging: data.notifyCharging ?? true,
          notifySecurity: data.notifySecurity ?? true,
          notifyPromos: data.notifyPromos ?? false,
          locationPrivacy: data.locationPrivacy ?? true,
        },
        loading: false,
      });
    } catch (e) {
      console.warn("Failed to fetch settings:", e?.message);
      set({ loading: false });
    }
  },

  toggleSetting: async (key, value) => {
    const previousSettings = get().settings;

    set((state) => ({
      settings: { ...state.settings, [key]: value },
    }));

    try {
      await api.patch("/settings/notifications", { [key]: value });
    } catch (e) {
      console.warn("Failed to save setting:", e?.message);
      set({ settings: previousSettings });
    }
  },

  // Delete Account
  deleteAccount: async () => {
    set({ processingDelete: true });
    try {
      await api.delete("/settings/account");
      return true;
    } catch (e) {
      throw e;
    } finally {
      set({ processingDelete: false });
    }
  },

  // Clear settings on logout
  clearSettings: () => {
    set({
      settings: {
        notifyCharging: true,
        notifySecurity: true,
        notifyPromos: false,
        locationPrivacy: true,
      },
      loading: true,
    });
  },
}));
