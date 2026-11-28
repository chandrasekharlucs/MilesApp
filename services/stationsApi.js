// services/stationsApi.js
import { api } from "./api";
import {
  logStationError,
  logStationPayload,
  logStationRequest,
} from "../utils/stationDiagnostics";

/**
 * Get stations within a radius of a point.
 * @param {{lat: number, lng: number, radius?: number}} params
 * @returns {Promise<Array>} stations with { id, name, operator, address, lat, lng, connectors, distance_m }
 */
export async function fetchNearbyStations(
  { lat, lng, radius, connectors = [], minPower = 0 },
  { label = "Stations" } = {},
) {
  const params = { lat, lng, radius };
  if (connectors.length > 0) params.connectors = connectors.join(",");
  if (minPower > 0) params.minPower = minPower;

  const path = "/api/stations/nearby";
  logStationRequest(label, path, params);
  try {
    const { data } = await api.get(path, { params });
    logStationPayload(label, data, { params });
    // Backward-compat: if backend still returns array, wrap it
    if (Array.isArray(data)) {
      return { stations: data, facets: { connectors: [], powerBuckets: [] } };
    }
    return data;
  } catch (error) {
    logStationError(label, error, path);
    throw error;
  }
}

/**
 * Get distinct connector types available in the DB.
 * @returns {Promise<Array<{type: string, station_count: number, fast_count: number}>>}
 */
export async function fetchConnectorTypes({ label = "Stations" } = {}) {
  const path = "/api/stations/connectors";
  logStationRequest(label, path);
  try {
    const { data } = await api.get(path);
    console.log(`[${label}] connector types`, {
      count: Array.isArray(data) ? data.length : 0,
      data,
    });
    return data;
  } catch (error) {
    logStationError(label, error, path);
    throw error;
  }
}

export async function fetchStationById(
  id,
  { label = "Details", lat, lng } = {},
) {
  const path = `/api/stations/${encodeURIComponent(String(id))}`;
  const params = {};
  if (lat != null && Number.isFinite(Number(lat))) params.lat = Number(lat);
  if (lng != null && Number.isFinite(Number(lng))) params.lng = Number(lng);

  logStationRequest(label, path, params);
  try {
    const { data } = await api.get(path, { params });
    logStationPayload(label, { stations: [data] }, { source: path, params });
    return data;
  } catch (error) {
    logStationError(label, error, path);
    throw error;
  }
}
