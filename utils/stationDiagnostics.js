// utils/stationDiagnostics.js
// Console helpers for checking what the station API actually returns.

const STATION_FIELDS = [
  "id",
  "external_id",
  "name",
  "address",
  "lat",
  "lng",
  "operator",
  "source",
  "distance_m",
  "status",
  "available_connectors",
  "total_connectors",
  "max_power_kw",
  "pricing",
  "connectors",
  "amenities",
  "rating",
  "review_count",
  "image_url",
  "description",
];

const CONNECTOR_FIELDS = ["type", "power_kw", "count", "status"];

function asStationList(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.stations)) return payload.stations;
  return [];
}

function isMissing(row, field) {
  const value = row?.[field];
  if (field === "connectors" || field === "amenities") {
    return !Array.isArray(value) || value.length === 0;
  }
  return value == null || value === "";
}

function countMissing(rows, fields) {
  return fields.reduce((summary, field) => {
    summary[field] = rows.filter((row) => isMissing(row, field)).length;
    return summary;
  }, {});
}

/** Log the request before an API call so we can compare filters with results. */
export function logStationRequest(label, path, params) {
  console.log(`[${label}] GET ${path}`, params);
}

/**
 * Log a compact payload summary: counts, missing fields, and one raw station.
 * The raw sample makes it easy to see unexpected provider field names too.
 */
export function logStationPayload(label, payload, meta = {}) {
  const stations = asStationList(payload);
  const facets = Array.isArray(payload) ? null : payload?.facets;
  const connectors = stations.flatMap((station) =>
    Array.isArray(station?.connectors) ? station.connectors : [],
  );

  console.log(`[${label}] API payload summary`, {
    ...meta,
    stationCount: stations.length,
    facetKeys:
      facets && typeof facets === "object" ? Object.keys(facets) : [],
    missingStationFields: countMissing(stations, STATION_FIELDS),
    missingConnectorFields: countMissing(connectors, CONNECTOR_FIELDS),
    rawSampleStation: stations[0] || null,
  });
}

/** Log one station passed through route params or refreshed from the API. */
export function logStationDetail(label, station, source) {
  logStationPayload(label, { stations: station ? [station] : [] }, { source });
}

export function logStationError(label, error, path) {
  console.warn(`[${label}] GET ${path} failed`, {
    status: error?.response?.status,
    message: error?.response?.data?.message || error?.message || String(error),
    response: error?.response?.data,
  });
}
