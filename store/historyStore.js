// store/historyStore.js
import { create } from "zustand";
import { api } from "../services/api";

export const useHistoryStore = create((set, get) => ({
  recentRoutes: [],
  recentLocations: [],
  loadingRoutes: false,
  loadingLocations: false,

  // ── TRIP HISTORY ─────────────────────────────────────────────
  fetchRecentRoutes: async () => {
    set({ loadingRoutes: true });
    try {
      const { data } = await api.get("/auth/routes/recent");
      set({ recentRoutes: data, loadingRoutes: false });
    } catch (err) {
      console.warn("Failed to load recent routes", err);
      set({ loadingRoutes: false });
    }
  },

  saveRecentRoute: async (routeData) => {
    // 1. Optimistic Update (Instant UI update)
    set((state) => {
      const newRoutes = [routeData, ...state.recentRoutes];
      // Keep only top 5 in local memory
      return { recentRoutes: newRoutes.slice(0, 5) };
    });

    // 2. Sync with Backend
    try {
      await api.post("/auth/routes/recent", routeData);
    } catch (err) {
      console.warn("Failed to save recent route", err);
    }
  },

  // ── LOCATION HISTORY ─────────────────────────────────────────
  fetchRecentLocations: async () => {
    set({ loadingLocations: true });
    try {
      const { data } = await api.get("/auth/locations/recent");
      set({ recentLocations: data, loadingLocations: false });
    } catch (err) {
      console.warn("Failed to load recent locations", err);
      set({ loadingLocations: false });
    }
  },

  saveRecentLocation: async (locationData) => {
    // 1. Optimistic Update
    set((state) => {
      // Remove duplicate if it exists, then add to top
      const filtered = state.recentLocations.filter(
        (l) => l.name !== locationData.name,
      );
      const newLocations = [locationData, ...filtered];
      return { recentLocations: newLocations.slice(0, 5) };
    });

    // 2. Sync with Backend
    try {
      await api.post("/auth/locations/recent", locationData);
    } catch (err) {
      console.warn("Failed to save recent location", err);
    }
  },
}));
