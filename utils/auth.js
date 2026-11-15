// utils/auth.js
// ─────────────────────────────────────────────────────────────────────────────
// AUTH & APP STORAGE UTILITY
//
// AsyncStorage is the React Native equivalent of localStorage — it works on
// iOS, Android, and Web, persists across app restarts, and every call is async.
//
// STORAGE KEYS
//   @miles/user      — JSON string of the logged-in user object
//   @miles/token     — auth token string (from your API)
//   @miles/onboarded — 'true' string if user has completed onboarding
//   @miles/location  — JSON string of the user's chosen location
//   @miles/recent_locations — JSON string of recent locations
// ─────────────────────────────────────────────────────────────────────────────

import AsyncStorage from "@react-native-async-storage/async-storage";

const KEYS = {
  USER: "@miles/user",
  TOKEN: "@miles/token",
  ONBOARDED: "@miles/onboarded",
  LOCATION: "@miles/location",
  RECENT_LOCATIONS: "@miles/recent_locations",
};

// ─────────────────────────────────────────────────────────────────────────────
// USER
// ─────────────────────────────────────────────────────────────────────────────

// Persist the user object after successful OTP verification.
export async function saveUser(userObject) {
  try {
    await AsyncStorage.setItem(KEYS.USER, JSON.stringify(userObject));
  } catch (e) {
    console.error("[auth] saveUser failed:", e);
  }
}

const INDIA_COUNTRY_CODE = "91";

/**
 * Converts an Indian phone number to MSG91 format:
 * 919876543210
 *
 * Accepts:
 * 9876543210
 * +91 98765 43210
 * 919876543210
 */
export const normalizeIndianPhone = (phone) => {
  if (!phone) {
    throw new Error("Phone number is required.");
  }

  // Remove spaces, +, hyphens, brackets and other separators.
  const digits = String(phone).replace(/\D/g, "");

  let nationalNumber;

  if (digits.length === 10) {
    nationalNumber = digits;
  } else if (digits.length === 12 && digits.startsWith(INDIA_COUNTRY_CODE)) {
    nationalNumber = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith("0")) {
    // Supports Indian numbers entered with a leading 0.
    nationalNumber = digits.slice(1);
  } else {
    throw new Error("Enter a valid 10-digit Indian mobile number.");
  }

  // Indian mobile numbers currently begin with 6, 7, 8 or 9.
  if (!/^[6-9]\d{9}$/.test(nationalNumber)) {
    throw new Error("Enter a valid 10-digit Indian mobile number.");
  }

  return `${INDIA_COUNTRY_CODE}${nationalNumber}`;
};

// Returns the stored user object, or null if not logged in.
export async function getUser() {
  try {
    const raw = await AsyncStorage.getItem(KEYS.USER);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    console.error("[auth] getUser failed:", e);
    return null;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// TOKEN
// ─────────────────────────────────────────────────────────────────────────────

// Store a raw auth token (JWT, session token, etc.)
export async function saveToken(token) {
  try {
    await AsyncStorage.setItem(KEYS.TOKEN, token);
  } catch (e) {
    console.error("[auth] saveToken failed:", e);
  }
}

// Returns the stored token string, or null. Attach to API Authorization headers.
export async function getToken() {
  try {
    return await AsyncStorage.getItem(KEYS.TOKEN);
  } catch (e) {
    console.error("[auth] getToken failed:", e);
    return null;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// AUTH STATUS
// ─────────────────────────────────────────────────────────────────────────────

// True if a user object is stored.
export async function isAuthenticated() {
  try {
    const raw = await AsyncStorage.getItem(KEYS.USER);
    return raw !== null;
  } catch (e) {
    return false;
  }
}

// Remove all auth data. Call on sign out.
export async function clearAuth() {
  try {
    await AsyncStorage.multiRemove([KEYS.USER, KEYS.TOKEN]);
  } catch (e) {
    console.error("[auth] clearAuth failed:", e);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// ONBOARDING
// ─────────────────────────────────────────────────────────────────────────────

// In-memory mirror of the onboarding flag. The boot gate reads it once, then
// screens can start with the known value instead of re-mounting the loader.
let onboardedCache = null; // null = not read yet

// Mark that the user has seen the onboarding flow.
export async function setOnboarded() {
  onboardedCache = true;
  try {
    await AsyncStorage.setItem(KEYS.ONBOARDED, "true");
  } catch (e) {
    console.error("[auth] setOnboarded failed:", e);
  }
}

// Synchronous peek: true/false when already read, null before that.
export function peekOnboarded() {
  return onboardedCache;
}

// Returns true if the user has already completed onboarding.
export async function isOnboarded() {
  if (onboardedCache !== null) return onboardedCache;
  try {
    const v = await AsyncStorage.getItem(KEYS.ONBOARDED);
    onboardedCache = v === "true";
    return onboardedCache;
  } catch (e) {
    return false;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// LOCATION
// ─────────────────────────────────────────────────────────────────────────────

// Persist the user's selected location (GPS, recent, or manual).
export async function saveLocation(location) {
  try {
    await AsyncStorage.setItem(KEYS.LOCATION, JSON.stringify(location));
  } catch (e) {
    console.error("[auth] saveLocation failed:", e);
  }
}

// Returns the saved location object, or null.
export async function getLocation() {
  try {
    const raw = await AsyncStorage.getItem(KEYS.LOCATION);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    console.error("[auth] getLocation failed:", e);
    return null;
  }
}

// Remove the saved location.
export async function clearLocation() {
  try {
    await AsyncStorage.removeItem(KEYS.LOCATION);
  } catch (e) {
    console.error("[auth] clearLocation failed:", e);
  }
}

// Save recent locations locally in AsyncStorage
export async function saveRecentLocationsLocally(locations) {
  try {
    await AsyncStorage.setItem(KEYS.RECENT_LOCATIONS, JSON.stringify(locations));
  } catch (e) {
    console.error("[auth] saveRecentLocationsLocally failed:", e);
  }
}

// Get recent locations from AsyncStorage
export async function getRecentLocationsLocally() {
  try {
    const raw = await AsyncStorage.getItem(KEYS.RECENT_LOCATIONS);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error("[auth] getRecentLocationsLocally failed:", e);
    return [];
  }
}
