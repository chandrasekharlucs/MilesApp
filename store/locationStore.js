// store/locationStore.js
import { create } from "zustand";
import { api } from "../services/api";

const MAX_RECENT = 10;

export const useLocationStore = create((set, get) => ({
  location: null,
  recentLocations: [],
  recentRoutes: [], // 👈 add
  loading: true,
  recentLoading: false,
  routesLoading: false, // 👈 add

  // ── Hydrate ──────────────────────────────────────────────────
  hydrate: async () => {
    await Promise.all([
      get().fetchRecentLocations(),
      get().fetchRecentRoutes(), // 👈 fetch both
    ]);
    const { recentLocations } = get();
    set({ location: recentLocations[0] || null, loading: false });
  },

  saveLocation: async (loc) => {
    set({ location: loc });
    if (loc.coords?.lat && loc.coords?.lng) {
      try {
        await api.patch("/auth/location", {
          lat: loc.coords.lat,
          lng: loc.coords.lng,
        });
      } catch (e) {
        console.warn("Failed to update location heartbeat", e);
      }
    }
    await get().saveRecentLocation(loc);
  },

  clearLocation: () => {
    set({
      location: null,
      recentLocations: [],
      recentRoutes: [], // 👈 clear both
    });
  },

  // ── Recent locations (DB) ────────────────────────────────────
  fetchRecentLocations: async () => {
    set({ recentLoading: true });
    try {
      const { data } = await api.get("/history/locations");
      set({ recentLocations: Array.isArray(data) ? data : [] });
    } catch (e) {
      console.warn("fetchRecentLocations:", e?.response?.status ?? e?.message);
    } finally {
      set({ recentLoading: false });
    }
  },

  saveRecentLocation: async (loc) => {
    const lat = loc.coords?.lat ?? loc.lat;
    const lng = loc.coords?.lng ?? loc.lng;
    if (typeof lat !== "number" || typeof lng !== "number") {
      console.warn("saveRecentLocation: missing coords", loc);
      return;
    }

    const normalized = {
      name: loc.name,
      subLocation: loc.subLocation || loc.address,
      address: loc.address || loc.subLocation,
      lat,
      lng,
    };

    set((s) => {
      const filtered = s.recentLocations.filter(
        (l) =>
          !(
            l.name === normalized.name &&
            (l.address || "") === (normalized.address || "")
          ),
      );
      return {
        recentLocations: [
          {
            id: `temp-${Date.now()}`,
            ...normalized,
            createdAt: new Date().toISOString(),
          },
          ...filtered,
        ].slice(0, MAX_RECENT),
      };
    });

    try {
      await api.post("/history/locations", normalized);
      await get().fetchRecentLocations();
    } catch (e) {
      console.warn(
        "saveRecentLocation:",
        e?.response?.status ?? e?.message,
        e?.response?.data,
      );
    }
  },

  // ── Recent routes (DB) ───────────────────────────────────────
  fetchRecentRoutes: async () => {
    set({ routesLoading: true });
    try {
      const { data } = await api.get("/history/routes");
      set({ recentRoutes: Array.isArray(data) ? data : [] });
    } catch (e) {
      // 404 is expected until backend adds /history/routes — don't spam warnings
      if (e?.response?.status !== 404) {
        console.warn("fetchRecentRoutes:", e?.response?.status ?? e?.message);
      }
      set({ recentRoutes: [] });
    } finally {
      set({ routesLoading: false });
    }
  },

  saveRecentRoute: async (route) => {
    // Shape coming from RouteScreen: { pickupName, pickupLat, pickupLng, destName, destLat, destLng }
    const required = [
      "pickupName",
      "pickupLat",
      "pickupLng",
      "destName",
      "destLat",
      "destLng",
    ];
    for (const k of required) {
      if (route[k] == null) {
        console.warn("saveRecentRoute: missing field", k, route);
        return;
      }
    }

    // Optimistic
    set((s) => {
      const filtered = s.recentRoutes.filter(
        (r) =>
          !(r.pickupName === route.pickupName && r.destName === route.destName),
      );
      return {
        recentRoutes: [
          {
            id: `temp-${Date.now()}`,
            ...route,
            createdAt: new Date().toISOString(),
          },
          ...filtered,
        ].slice(0, MAX_RECENT),
      };
    });

    try {
      await api.post("/history/routes", route);
      await get().fetchRecentRoutes();
    } catch (e) {
      if (e?.response?.status !== 404) {
        console.warn("saveRecentRoute:", e?.response?.status ?? e?.message);
      }
    }
  },
}));
