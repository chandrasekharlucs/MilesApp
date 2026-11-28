// store/stationStore.js
import { create } from "zustand";
import {
  fetchConnectorTypes,
  fetchNearbyStations,
  fetchStationById,
} from "../services/stationsApi";
import { enrichReluxStations } from "../services/reluxApi";
import { logStationDetail } from "../utils/stationDiagnostics";

// Treat nearby results as fresh for this long when a screen is re-entered.
// Callers that need a guaranteed new response pass force: true.
const FRESH_FOR_MS = 15000;

export const useStationStore = create((set, get) => ({
  // ── State ──────────────────────────────────────
  stations: [],
  facets: null,
  connectors: [],
  loading: false,
  connectorsLoading: false,
  error: null,
  lastQuery: null,
  lastFetchedAt: null,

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
    debugLabel = "Stations",
  }) => {
    const { lastQuery, lastFetchedAt } = get();

    // Dedupe check: only skip when the query is unchanged AND recently fetched.
    if (!force && lastQuery) {
      const sameLocation =
        Math.abs(lastQuery.lat - lat) < 0.0005 &&
        Math.abs(lastQuery.lng - lng) < 0.0005 &&
        lastQuery.radius === radius;
      const sameFilters =
        (lastQuery.connectors || []).slice().sort().join(",") ===
          connectors.slice().sort().join(",") &&
        lastQuery.minPower === minPower;
      const isFresh =
        lastFetchedAt != null && Date.now() - lastFetchedAt < FRESH_FOR_MS;

      if (sameLocation && sameFilters && isFresh) {
        console.log(
          `[${debugLabel}] nearby fetch skipped (fresh cache)`,
          { lat, lng, radius, connectors, minPower },
        );
        set({ loading: false });
        return {
          stations: get().stations,
          facets: get().facets,
          skipped: true,
        };
      }
    }

    set({ loading: true, error: null });
    try {
      const payload =
        (await fetchNearbyStations(
          { lat, lng, radius, connectors, minPower },
          { label: debugLabel },
        )) || {};
      const { stations, facets } = payload;
      const rawList = Array.isArray(stations) ? stations : [];
      // Only Relux rows missing rating/status/count are touched. The provider
      // lookup is cached, and all other station data stays exactly as returned.
      const list = await enrichReluxStations(rawList);

      // Keep the detail screen in sync with the list. The detail endpoint is
      // still queried on tap/refresh so live provider data wins.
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
        error: null,
        lastQuery: { lat, lng, radius, connectors, minPower },
        lastFetchedAt: Date.now(),
      });
      return { stations: list, facets, skipped: false };
    } catch (err) {
      set({
        loading: false,
        error: err.response?.data?.message || err.message || "Failed to load",
      });
      return { stations: get().stations, facets: get().facets, skipped: true };
    }
  },

  loadConnectors: async () => {
    if (get().connectors.length > 0) return;
    set({ connectorsLoading: true });
    try {
      const connectors = await fetchConnectorTypes({ label: "Stations" });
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
  getStationById: async (
    id,
    { force = false, debugLabel = "Details", lat, lng } = {},
  ) => {
    if (id == null || id === "") return null;
    const key = String(id);
    const stationCache = get().stationCache || {};

    // 1. Cache hit (loaded from the nearby list, or from a previous detail)
    if (!force && stationCache[key]) return stationCache[key];

    // 2. Fetch from backend when available. Some deployments do not expose
    //    /api/stations/:id at all — a 404 is not an app error, just a miss.
    try {
      const station = await fetchStationById(id, {
        label: debugLabel,
        lat,
        lng,
      });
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

  /**
   * Refresh one station for the detail screen. Statiq has a real detail
   * endpoint, so use it directly; other providers fall back to a nearby
   * re-query when coordinates are available.
   */
  refreshStation: async (
    stationOrId,
    { debugLabel = "Details", lat, lng } = {},
  ) => {
    const cached =
      stationOrId && typeof stationOrId === "object"
        ? stationOrId
        : get().stationCache?.[String(stationOrId)] || null;
    const id = cached?.id ?? cached?.external_id ?? stationOrId;
    if (id == null || id === "") return cached;

    const source = String(
      cached?.source ?? cached?.sources?.[0] ?? "",
    ).toLowerCase();
    const userLat = lat ?? cached?.lat ?? cached?.latitude;
    const userLng = lng ?? cached?.lng ?? cached?.longitude;
    const cachedExternalId =
      cached?.external_id != null ? String(cached.external_id) : null;
    let fresh = null;

    if (source === "statiq") {
      try {
        fresh = await get().getStationById(String(id), {
          force: true,
          debugLabel,
          lat: userLat,
          lng: userLng,
        });
      } catch (_err) {
        // Fall through to the nearby refresh below.
      }
    }

    if (!fresh && userLat != null && userLng != null) {
      try {
        const payload =
          (await fetchNearbyStations(
            { lat: userLat, lng: userLng, radius: 1000 },
            { label: debugLabel },
          )) || {};
        const rawList = Array.isArray(payload.stations) ? payload.stations : [];
        const list = await enrichReluxStations(rawList);
        const key = String(id);
        fresh =
          list.find(
            (station) =>
              String(station?.id) === key ||
              String(station?.external_id) === key ||
              (cachedExternalId != null &&
                String(station?.external_id) === cachedExternalId),
          ) || null;
        if (!fresh && list.length === 1) fresh = list[0];
      } catch (_err) {
        // The API helper already logged the failure with the screen label.
      }
    }

    if (!fresh) {
      try {
        const single = await get().getStationById(id, {
          force: true,
          debugLabel,
          lat: userLat,
          lng: userLng,
        });
        fresh = single ? (await enrichReluxStations([single]))[0] : null;
      } catch (_err) {
        // Keep the previously loaded station when neither endpoint responds.
      }
    }

    if (!fresh) {
      console.warn(`[${debugLabel}] station refresh returned no data`, {
        id,
        lat: userLat,
        lng: userLng,
      });
      return cached;
    }

    set((state) => {
      const nextCache = { ...state.stationCache, [String(id)]: fresh };
      if (fresh.external_id != null) {
        nextCache[String(fresh.external_id)] = fresh;
      }
      if (cached?.id != null && String(cached.id) !== String(id)) {
        nextCache[String(cached.id)] = fresh;
      }
      if (cachedExternalId != null && cachedExternalId !== String(id)) {
        nextCache[cachedExternalId] = fresh;
      }
      return { stationCache: nextCache };
    });

    logStationDetail(debugLabel, fresh, "refreshStation");
    console.log(`[${debugLabel}] station refresh applied`, {
      id: fresh.id ?? fresh.external_id,
      status: fresh.status,
      rating: fresh.rating ?? null,
      available_connectors: fresh.available_connectors,
      total_connectors: fresh.total_connectors,
      charger_count: fresh.charger_count ?? null,
      pricing: fresh.pricing ?? null,
      station_banner: fresh.station_banner,
    });
    return fresh;
  },

  refresh: async () => {
    const { lastQuery } = get();
    if (lastQuery) {
      await get().loadNearbyStations({
        ...lastQuery,
        force: true,
        debugLabel: "Refresh",
      });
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
    set({
      stations: [],
      facets: null,
      lastQuery: null,
      lastFetchedAt: null,
      error: null,
      stationCache: {},
    }),
}));
