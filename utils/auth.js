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
// ─────────────────────────────────────────────────────────────────────────────

import AsyncStorage from "@react-native-async-storage/async-storage";

const KEYS = {
  USER: "@miles/user",
  TOKEN: "@miles/token",
  ONBOARDED: "@miles/onboarded",
  LOCATION: "@miles/location",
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

// Mark that the user has seen the onboarding flow.
export async function setOnboarded() {
  try {
    await AsyncStorage.setItem(KEYS.ONBOARDED, "true");
  } catch (e) {
    console.error("[auth] setOnboarded failed:", e);
  }
}

// Returns true if the user has already completed onboarding.
export async function isOnboarded() {
  try {
    const v = await AsyncStorage.getItem(KEYS.ONBOARDED);
    return v === "true";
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
