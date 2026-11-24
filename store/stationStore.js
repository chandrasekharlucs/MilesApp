// store/stationStore.js
import { create } from "zustand";
import {
  fetchConnectorTypes,
  fetchNearbyStations,
  fetchStationById,
} from "../services/stationsApi";

export const useStationStore = create((set, get) => ({
  // ── State ──────────────────────────────────────
  stations: [],
  connectors: [],
  loading: false,
  connectorsLoading: false,
  error: null,
  lastQuery: null,

  // Per-station cache: id → station object
  stationCache: {}, // plain object is simpler than Map with Zustand

  // ── Actions ────────────────────────────────────

  loadNearbyStations: async ({
    lat,
    lng,
    radius = 5000,
    connectors = [],
    minPower = 0,
    force = false,
  }) => {
    const { lastQuery } = get();

    // Dedupe check
    if (!force && lastQuery) {
      const sameLocation =
        Math.abs(lastQuery.lat - lat) < 0.0005 &&
        Math.abs(lastQuery.lng - lng) < 0.0005 &&
        lastQuery.radius === radius;
      const sameFilters =
        (lastQuery.connectors || []).slice().sort().join(",") ===
          connectors.slice().sort().join(",") &&
        lastQuery.minPower === minPower;

      if (sameLocation && sameFilters) {
        // 🚨 FIX: If we skip the fetch, ensure loading is false
        set({ loading: false });
        return;
      }
    }

    set({ loading: true, error: null });
    try {
      const { stations, facets } = await fetchNearbyStations({
        lat,
        lng,
        radius,
        connectors,
        minPower,
      });
      const list = Array.isArray(stations) ? stations : [];

      // Keep the detail screen in sync with the list: the backend has no
      // /api/stations/:id endpoint, so the loaded station is the source of
      // truth when a user taps a charger.
      const nextCache = { ...get().stationCache };
      list.forEach((station) => {
        if (!station) return;
        if (station.id != null) nextCache[String(station.id)] = station;
        if (station.external_id != null) {
          nextCache[String(station.external_id)] = station;
        }
      });

      set({
        stations: list,
        facets,
        stationCache: nextCache,
        loading: false,
        lastQuery: { lat, lng, radius, connectors, minPower },
      });
    } catch (err) {
      set({
        loading: false,
        error: err.response?.data?.message || err.message || "Failed to load",
      });
    }
  },

  loadConnectors: async () => {
    if (get().connectors.length > 0) return;
    set({ connectorsLoading: true });
    try {
      const connectors = await fetchConnectorTypes();
      set({ connectors, connectorsLoading: false });
    } catch (err) {
      console.warn("Failed to load connectors:", err.message);
      set({ connectorsLoading: false });
    }
  },

  /**
   * Fetch a single station by ID.
   * Checks cache first (populated by loadNearbyStations), falls back to API.
   */
  getStationById: async (id) => {
    if (id == null || id === "") return null;
    const key = String(id);
    const stationCache = get().stationCache || {};

    // 1. Cache hit (loaded from the nearby list, or from a previous detail)
    if (stationCache[key]) return stationCache[key];

    // 2. Fetch from backend when available. Some deployments do not expose
    //    /api/stations/:id at all — a 404 is not an app error, just a miss.
    try {
      const station = await fetchStationById(id);
      if (!station || typeof station !== "object") return null;

      set((state) => {
        const nextCache = { ...state.stationCache, [key]: station };
        if (station.external_id != null) {
          nextCache[String(station.external_id)] = station;
        }
        return { stationCache: nextCache };
      });
      return station;
    } catch (err) {
      if (err?.response?.status === 404) return null;
      throw err;
    }
  },

  refresh: async () => {
    const { lastQuery } = get();
    if (lastQuery) {
      await get().loadNearbyStations({ ...lastQuery, force: true });
    }
    await get().loadConnectors();
  },

  // store/stationStore.js — add this to the store
  getPowerBuckets: () => {
    const { stations } = get();
    const powers = new Set();
    stations.forEach((s) => {
      if (Array.isArray(s.connectors)) {
        s.connectors.forEach((c) => {
          const p = Number(c.power_kw);
          if (p > 0) powers.add(Math.round(p));
        });
      }
    });

    const sorted = [...powers].sort((a, b) => a - b);
    const buckets = [{ id: "any", label: "Any", min: 0 }];

    // Common thresholds — include only if the DB has stations above them
    const thresholds = [30, 60, 120, 150, 240];
    thresholds.forEach((t) => {
      if (sorted.some((p) => p >= t)) {
        buckets.push({ id: String(t), label: `≥ ${t} kW`, min: t });
      }
    });

    return buckets;
  },

  reset: () =>
    set({ stations: [], lastQuery: null, error: null, stationCache: {} }),
}));
