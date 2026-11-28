// utils/stationDisplay.js
// Shared, presentation-only helpers for station + connector screens.
// Keeps status wording and connector naming consistent across the app.

export const UNKNOWN_STATUS = {
  label: "Status not available",
  tone: "unknown",
};

const STATUS_GROUPS = [
  {
    tone: "available",
    values: [
      "available",
      "operational",
      "online",
      "active",
      "working",
      "open",
      "free",
      "yes",
      "true",
    ],
    label: "Available",
  },
  {
    tone: "busy",
    values: [
      "busy",
      "in use",
      "in-use",
      "occupied",
      "full",
      "charging",
      "taken",
    ],
    label: "Busy",
  },
  {
    tone: "unavailable",
    values: [
      "unavailable",
      "offline",
      "closed",
      "out of service",
      "faulty",
      "broken",
      "maintenance",
      "in maintenance",
      "not working",
      "inactive",
      "disabled",
      "no",
      "false",
    ],
    label: "Unavailable",
  },
];

// Operational states are not the same as live connector availability. Keep the
// available tone for filtering, but show the provider's own wording.
const STATUS_LABELS = {
  active: "Active",
  inactive: "Inactive",
};

// These feeds publish connector counts without live availability. Never turn
// `available_connectors: 0` into "all points in use" for them.
const NO_LIVE_AVAILABILITY_SOURCES = new Set(["relux"]);

function toFiniteNumber(value) {
  if (value == null || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function titleCase(value) {
  return value
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ");
}

/** Normalise the raw status string coming from different station providers. */
export function statusInfo(raw) {
  if (typeof raw !== "string" || !raw.trim()) return null;
  const value = raw.trim().toLowerCase().replace(/[_-]+/g, " ");
  for (const group of STATUS_GROUPS) {
    if (group.values.includes(value)) {
      return {
        label: STATUS_LABELS[value] || group.label,
        tone: group.tone,
      };
    }
  }
  return { label: titleCase(value), tone: "unknown" };
}

/**
 * Station status. Known values are mapped to friendly labels; if the provider
 * gave us nothing we can derive a safe answer from connector counts. Missing
 * data is always reported explicitly instead of guessing "Available".
 */
export function getStationStatus(station, { allowDerived = true } = {}) {
  const explicit = statusInfo(station?.status);
  if (explicit) return explicit;

  if (allowDerived) {
    const available = toFiniteNumber(station?.available_connectors);
    const total = toFiniteNumber(station?.total_connectors);
    if (available != null && total != null && total > 0) {
      if (available > 0) return { label: "Available", tone: "available" };
      return { label: "Busy", tone: "busy" };
    }
  }

  return UNKNOWN_STATUS;
}

/** A connector's own status wins; otherwise use an explicit station status. */
export function getConnectorStatus(connector, station) {
  return (
    statusInfo(connector?.status) ||
    getStationStatus(station, { allowDerived: false })
  );
}

/**
 * Relux publishes a fixed charger count, not live availability. Return it only
 * for Relux rows so other providers keep their existing availability wording.
 */
export function getPublishedChargerCount(station) {
  const sources = Array.isArray(station?.sources) ? station.sources : [];
  const source = String(
    station?.source ?? sources[0] ?? "",
  ).toLowerCase();
  if (source !== "relux") return null;

  const values = [station?.charger_count, station?.total_connectors].map(Number);
  const count = values.find(
    (value) => Number.isFinite(value) && value > 0,
  );
  return count == null ? null : Math.trunc(count);
}

export function getAvailabilityLabel(station) {
  const source = String(station?.source ?? "").toLowerCase();
  if (NO_LIVE_AVAILABILITY_SOURCES.has(source)) {
    return "Availability not listed";
  }

  const available = toFiniteNumber(station?.available_connectors);
  const total = toFiniteNumber(station?.total_connectors);
  if (
    available == null ||
    total == null ||
    total <= 0 ||
    available < 0
  ) {
    return "Availability not listed";
  }
  if (available > 0) return `${available}/${total} points available`;
  return "All points in use";
}

export function getConnectorType(connector) {
  if (!connector || typeof connector !== "object") return "";
  const candidates = [
    connector.type,
    connector.connector_type,
    connector.connectorType,
    connector.ConnectionType?.Title,
    connector.ConnectionType?.title,
    connector.label,
    connector.name,
    connector.standard,
  ];
  for (const value of candidates) {
    if (typeof value === "string" && value.trim()) {
      return value.trim().replace(/\s+/g, " ");
    }
  }
  return "";
}

/** First meaningful connector type from a station, for cards and icons. */
export function getPrimaryConnectorType(connectors) {
  if (!Array.isArray(connectors)) return "";
  for (const connector of connectors) {
    const type = getConnectorType(connector);
    if (type) return type;
  }
  return "";
}

export function getConnectorTypes(connectors) {
  if (!Array.isArray(connectors)) return [];
  const seen = new Set();
  const types = [];
  for (const connector of connectors) {
    const type = getConnectorType(connector);
    if (type && !seen.has(type.toLowerCase())) {
      seen.add(type.toLowerCase());
      types.push(type);
    }
  }
  return types;
}

export function connectorFamily(type) {
  const value = (type || "").toLowerCase();
  if (value.includes("ccs") || value.includes("combo")) return "ccs";
  if (value.includes("chademo")) return "chademo";
  if (
    value.includes("type 2") ||
    value.includes("type2") ||
    value.includes("mennekes")
  ) {
    return "type2";
  }
  if (
    value.includes("type 1") ||
    value.includes("type1") ||
    value.includes("j1772")
  ) {
    return "type1";
  }
  if (value.includes("tesla")) return "tesla";
  return "generic";
}

export function connectorModeLabel(type) {
  const family = connectorFamily(type);
  if (["ccs", "chademo", "tesla"].includes(family)) return "DC Fast";
  if (["type1", "type2"].includes(family)) return "AC";
  return "Charge point";
}

export function connectorPower(connector) {
  return (
    toFiniteNumber(
      connector?.power_kw ??
        connector?.PowerKW ??
        connector?.kW ??
        connector?.max_power_kw,
    ) || 0
  );
}

export function connectorCount(connector) {
  return (
    toFiniteNumber(
      connector?.count ??
        connector?.quantity ??
        connector?.Quantity ??
        connector?.number,
    ) || 0
  );
}

export function formatPower(power) {
  if (!power || power <= 0) return "Power not listed";
  const rounded = Math.round(power * 10) / 10;
  return `${rounded} kW`;
}

// MaterialIcons used for the amenity labels returned by the API. Keys are the
// labels with punctuation and accents stripped out, so variants like
// "Open 24/7", "Open 24-7" and "Open 24x7" all resolve to a clock icon. Curated
// icons take priority over the provider's icon so labels such as "Food" and
// "Open 24/7" never fall back to a generic check mark.
export const AMENITY_ICONS = {
  // wifi variants
  wifi: "wifi",
  freewifi: "wifi",
  freewifiaccess: "wifi",
  wifiaccess: "wifi",
  highspeedwifi: "wifi",

  // 24/7 variants (open247 already covers OPEN24-7, 24/7, 24-7, 24x7…)
  open247: "schedule",
  open24x7: "schedule",
  open24hours: "schedule",
  open24hour: "schedule",
  open24hrs: "schedule",
  open24hr: "schedule",
  open24h: "schedule",
  openallday: "schedule",
  alwaysopen: "schedule",
  247: "schedule",
  "24x7": "schedule",
  "24hours": "schedule",
  "24hour": "schedule",
  "24hrs": "schedule",
  "24hr": "schedule",
  "24h": "schedule",

  // food / restaurant (incl. common typos)
  cafe: "local-cafe",
  restaurant: "restaurant",
  restaurants: "restaurant",
  resturant: "restaurant", // Voltran typo
  resturants: "restaurant",
  resturantandfood: "restaurant",
  food: "restaurant",
  foods: "restaurant",
  foodcourt: "restaurant",
  foodbeverages: "restaurant",
  foodandbeverages: "restaurant",
  foodanddrink: "restaurant",
  dining: "restaurant",
  cafeteria: "local-dining",
  foodtruck: "local-dining",

  // facilities
  restroom: "wc",
  restrooms: "wc",
  washroom: "wc",
  washrooms: "wc",
  toilet: "wc",
  toilets: "wc",
  parking: "local-parking",
  freeparking: "local-parking",
  valetparking: "local-parking",
  powerbackup: "power", // ← was missing, caused generic icon
  backupower: "power",
  backup: "power",
  generator: "power",
  cctv: "videocam",
  shelter: "beach-access",
  accessible: "accessible",
  lounge: "weekend",
  seatingarea: "event-seat",
  shopping: "local-mall",
  atm: "local-atm",
  lodging: "hotel",
};

export function readAmenities(station) {
  const list = Array.isArray(station?.amenities) ? station.amenities : [];
  return list
    .map((amenity, index) => {
      const label =
        typeof amenity === "string"
          ? amenity
          : amenity?.name || amenity?.label || amenity?.type || "";
      const key = String(label)
        .toLowerCase()
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]/g, "");
      const providerIcon =
        typeof amenity === "object" &&
        typeof amenity?.icon === "string" &&
        /^[a-z0-9_]+$/i.test(amenity.icon.trim())
          ? amenity.icon.trim()
          : null;
      return {
        key: `${key || "amenity"}-${index}`,
        label,
        icon: AMENITY_ICONS[key] || providerIcon || "check-circle-outline",
      };
    })
    .filter((amenity) => amenity.label);
}

/** expo-router serialises params as strings; accept objects too. */
export function parseStationParam(value) {
  if (!value) return null;
  if (typeof value === "object") {
    return Array.isArray(value) ? parseStationParam(value[0]) : value;
  }
  if (typeof value !== "string") return null;
  try {
    const parsed = JSON.parse(value);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? parsed
      : null;
  } catch {
    return null;
  }
}
