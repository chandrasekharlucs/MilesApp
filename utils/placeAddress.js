// utils/placeAddress.js
// Helpers for turning Google Places data into a short "sublocation" line.

const SUBLOCALITY_TYPES = [
  "sublocality",
  "sublocality_level_1",
  "sublocality_level_2",
  "neighborhood",
];
const LOCALITY_TYPES = ["locality", "postal_town"];
const ADMIN_TYPES = ["administrative_area_level_2", "administrative_area_level_1"];

function componentText(component) {
  return String(component?.shortText || component?.longText || "").trim();
}

function uniqueParts(parts) {
  const seen = new Set();
  return parts.filter((part) => {
    const key = part.toLowerCase();
    if (!part || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function firstComponent(components, types) {
  for (const type of types) {
    const match = components.find((component) =>
      (component?.types || []).includes(type),
    );
    if (match) {
      const text = componentText(match);
      if (text) return text;
    }
  }
  return null;
}

/** Build "Area, City, State" from Google Place address components. */
export function subLocationFromComponents(addressComponents = []) {
  if (!Array.isArray(addressComponents)) return "";

  const parts = [];
  const sublocality = firstComponent(addressComponents, SUBLOCALITY_TYPES);
  const locality = firstComponent(addressComponents, LOCALITY_TYPES);
  const admin = firstComponent(addressComponents, ADMIN_TYPES);

  if (sublocality) parts.push(sublocality);
  if (locality) parts.push(locality);
  if (admin) parts.push(admin);

  return uniqueParts(parts).join(", ");
}

/**
 * Prefer address components, then the autocomplete secondary text, then the
 * full formatted address. This keeps the header subtitle short and readable.
 */
export function buildSubLocation({
  addressComponents,
  secondaryText,
  formattedAddress,
} = {}) {
  const fromComponents = subLocationFromComponents(addressComponents);
  if (fromComponents) return fromComponents;

  const secondary = String(secondaryText || "").trim();
  if (secondary) return secondary;

  return String(formattedAddress || "").trim();
}
