// services/reluxApi.js
// Read-only Relux enrichment. The backend still owns station data; this lookup
// only fills fields that are missing on Relux rows so the Charge card can show
// the provider's rating, status and charger count. Other providers are never
// fetched, reordered or modified here.
import axios from "axios";

const RELUX_URL = "https://core.reluxelectric.com/api/locations/";
const CACHE_TTL_MS = 10 * 60 * 1000;

const EMPTY_LOOKUP = {
  fetchedAt: 0,
  byId: new Map(),
  byPlace: new Map(),
};

let cachedLookup = null;
let inFlight = null;

function finiteNumber(value) {
  if (value == null || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function placeKey(name, lat, lng) {
  if (lat == null || lng == null) return null;
  return `${String(name ?? "").trim().toLowerCase()}|${lat.toFixed(4)}|${lng.toFixed(4)}`;
}

function mapReluxRecord(item) {
  const ratingCandidates = [item.avg_rating, item.google_rating]
    .map(finiteNumber)
    .filter((n) => n != null && n > 0);
  const reviewCandidates = [item.total_reviews, item.google_reviews_count]
    .map(finiteNumber)
    .filter((n) => n != null && n >= 0);

  const count = finiteNumber(item.charger_count);
  const lat = finiteNumber(item.latitude);
  const lng = finiteNumber(item.longitude);
  const status =
    String(item.status ?? "").trim() ||
    (item.is_active === true
      ? "Active"
      : item.is_active === false
        ? "Inactive"
        : "");

  return {
    external_id: String(item.id ?? ""),
    name: String(item.name ?? ""),
    lat,
    lng,
    rating: ratingCandidates.length > 0 ? Math.min(5, ratingCandidates[0]) : null,
    review_count:
      reviewCandidates.length > 0 ? Math.trunc(reviewCandidates[0]) : null,
    status: status ? status[0].toUpperCase() + status.slice(1).toLowerCase() : null,
    is_active:
      typeof item.is_active === "boolean"
        ? item.is_active
        : status.toLowerCase() === "active",
    charger_count: count != null && count > 0 ? Math.trunc(count) : null,
  };
}

function buildLookup(records) {
  const lookup = {
    fetchedAt: Date.now(),
    byId: new Map(),
    byPlace: new Map(),
  };

  records.forEach((item) => {
    const record = mapReluxRecord(item);
    if (record.external_id) lookup.byId.set(record.external_id, record);
    const key = placeKey(record.name, record.lat, record.lng);
    if (key) lookup.byPlace.set(key, record);
  });

  return lookup;
}

/**
 * Fetch Relux at most once per cache window. Failures are non-fatal: the app
 * keeps whatever the backend returned.
 */
export function fetchReluxLookup() {
  if (cachedLookup && Date.now() - cachedLookup.fetchedAt < CACHE_TTL_MS) {
    return Promise.resolve(cachedLookup);
  }
  if (inFlight) return inFlight;

  inFlight = axios
    .get(RELUX_URL, { timeout: 12000 })
    .then(({ data }) => {
      if (!Array.isArray(data)) return cachedLookup ?? EMPTY_LOOKUP;
      cachedLookup = buildLookup(data);
      return cachedLookup;
    })
    .catch((error) => {
      console.warn("[Relux] lookup unavailable", error?.message || error);
      return cachedLookup ?? EMPTY_LOOKUP;
    })
    .finally(() => {
      inFlight = null;
    });

  return inFlight;
}

export function isReluxStation(station) {
  const source = String(station?.source ?? "").toLowerCase();
  if (source === "relux") return true;
  return (Array.isArray(station?.sources) ? station.sources : []).some(
    (value) => String(value).toLowerCase() === "relux",
  );
}

export function findReluxRecord(lookup, station) {
  if (!lookup || !station) return null;
  const id = String(station.external_id ?? "").trim();
  if (id && lookup.byId?.get(id)) return lookup.byId.get(id);

  const key = placeKey(
    station.name,
    finiteNumber(station.lat ?? station.latitude),
    finiteNumber(station.lng ?? station.longitude),
  );
  return key ? lookup.byPlace?.get(key) ?? null : null;
}

/**
 * Fill only missing Relux fields. Non-Relux stations keep their exact object,
 * and existing backend values always win over the lookup.
 */
export async function enrichReluxStations(stations) {
  const list = Array.isArray(stations) ? stations : [];
  const needsLookup = list.some(
    (station) =>
      isReluxStation(station) &&
      (station?.rating == null ||
        station?.status == null ||
        station?.total_connectors == null),
  );
  if (!needsLookup) return list;

  const lookup = await fetchReluxLookup();
  return list.map((station) => {
    if (!isReluxStation(station)) return station;
    const raw = findReluxRecord(lookup, station);
    if (!raw) return station;

    const next = { ...station };
    if (next.rating == null && raw.rating != null) next.rating = raw.rating;
    if (next.review_count == null && raw.review_count != null) {
      next.review_count = raw.review_count;
    }
    if (next.status == null && raw.status) next.status = raw.status;
    if (next.is_active == null && raw.is_active != null) {
      next.is_active = raw.is_active;
    }
    if (next.total_connectors == null && raw.charger_count != null) {
      next.total_connectors = raw.charger_count;
    }
    if (next.charger_count == null && raw.charger_count != null) {
      next.charger_count = raw.charger_count;
    }
    // Deliberately do not set available_connectors: Relux has no live feed.
    return next;
  });
}
