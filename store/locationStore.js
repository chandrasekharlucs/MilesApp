// store/locationStore.js
import { create } from "zustand";
import {
  clearLocation as clearPersisted,
  getLocation,
  saveLocation as persistLocation,
} from "../utils/auth";

export const useLocationStore = create((set, get) => ({
  location: null,
  loading: true,

  // Called once at app boot from _layout.js
  hydrate: async () => {
    if (!get().loading) return; // don't re-hydrate
    try {
      const saved = await getLocation();
      set({ location: saved, loading: false });
    } catch (e) {
      console.warn("Location hydrate failed:", e);
      set({ loading: false });
    }
  },

  saveLocation: async (loc) => {
    set({ location: loc }); // instant update everywhere
    try {
      await persistLocation(loc); // then persist
    } catch (e) {
      console.warn("Location persist failed:", e);
    }
  },

  clearLocation: async () => {
    set({ location: null });
    try {
      await clearPersisted();
    } catch (e) {
      console.warn("Location clear failed:", e);
    }
  },
}));
