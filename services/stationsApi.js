import { api } from "./api";
import {
  logStationError,
  logStationPayload,
  logStationRequest,
} from "../utils/stationDiagnostics";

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
    if (Array.isArray(data)) {
      return { stations: data, facets: { connectors: [], powerBuckets: [] } };
    }
    return data;
  } catch (error) {
    logStationError(label, error, path);
    throw error;
  }
}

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
