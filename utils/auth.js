// src/utils/auth.js
// ─────────────────────────────────────────────────────────────────────────────
// AUTH STORAGE UTILITY
//
// WHY NOT localStorage?
// ─────────────────────
//   localStorage  →  browser-only Web API
//                    crashes on iOS/Android with "localStorage is not defined"
//
//   AsyncStorage  →  React Native equivalent, works on iOS + Android + Web
//                    same key/value concept, async (returns Promises)
//                    persists across app restarts, survives background/foreground
//
// HOW IT MAPS TO localStorage:
// ─────────────────────────────
//   localStorage.setItem(key, value)   →   await AsyncStorage.setItem(key, value)
//   localStorage.getItem(key)          →   await AsyncStorage.getItem(key)
//   localStorage.removeItem(key)       →   await AsyncStorage.removeItem(key)
//
//   The only difference: every call is async — wrap in await or .then()
//
// STORAGE KEYS
// ────────────
//   @miles/user      — JSON string of the logged-in user object
//   @miles/token     — auth token string (from your API)
//   @miles/onboarded — 'true' string if user has completed onboarding
//
// USAGE
// ─────
//   import { saveUser, getUser, clearAuth, isAuthenticated } from '../src/utils/auth';
//
//   // Save after OTP verified:
//   await saveUser({ name: 'Nikola', email: 'n@tesla.com', phone: '+1555...' });
//
//   // Read on app start (in _layout.js):
//   const user = await getUser();
//   if (user) router.replace('/(tabs)');
//   else       router.replace('/login');
//
//   // Clear on sign out:
//   await clearAuth();
//   router.replace('/login');
// ─────────────────────────────────────────────────────────────────────────────

import AsyncStorage from "@react-native-async-storage/async-storage";

// ── Storage key constants ─────────────────────────────────────────────────────
const KEYS = {
  USER: "@miles/user",
  TOKEN: "@miles/token",
  ONBOARDED: "@miles/onboarded",
};

// ── saveUser ──────────────────────────────────────────────────────────────────
// Persists the user object after successful OTP verification.
// Pass in whatever your API returns — name, email, phone, id, etc.
//
// Example:
//   await saveUser({ id: '123', name: 'Nikola', email: 'n@tesla.com', phone: '+1555...' });
export async function saveUser(userObject) {
  try {
    await AsyncStorage.setItem(KEYS.USER, JSON.stringify(userObject));
  } catch (e) {
    console.error("[auth] saveUser failed:", e);
  }
}

// ── getUser ───────────────────────────────────────────────────────────────────
// Returns the stored user object, or null if not logged in.
//
// Example:
//   const user = await getUser();
//   if (user) { /* logged in */ }
export async function getUser() {
  try {
    const raw = await AsyncStorage.getItem(KEYS.USER);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    console.error("[auth] getUser failed:", e);
    return null;
  }
}

// ── saveToken ─────────────────────────────────────────────────────────────────
// Stores a raw auth token string (JWT, session token, etc.)
export async function saveToken(token) {
  try {
    await AsyncStorage.setItem(KEYS.TOKEN, token);
  } catch (e) {
    console.error("[auth] saveToken failed:", e);
  }
}

// ── getToken ──────────────────────────────────────────────────────────────────
// Returns the stored token string, or null.
// Use this to attach Authorization headers to API calls.
export async function getToken() {
  try {
    return await AsyncStorage.getItem(KEYS.TOKEN);
  } catch (e) {
    console.error("[auth] getToken failed:", e);
    return null;
  }
}

// ── isAuthenticated ───────────────────────────────────────────────────────────
// Quick boolean check — true if a user object is stored.
// Use this in _layout.js to decide which screen to show on startup.
//
// Example:
//   const authed = await isAuthenticated();
//   router.replace(authed ? '/(tabs)' : '/login');
export async function isAuthenticated() {
  try {
    const raw = await AsyncStorage.getItem(KEYS.USER);
    return raw !== null;
  } catch (e) {
    return false;
  }
}

// ── clearAuth ─────────────────────────────────────────────────────────────────
// Removes ALL auth data — call this on sign out.
//
// Example:
//   await clearAuth();
//   router.replace('/login');
export async function clearAuth() {
  try {
    await AsyncStorage.multiRemove([KEYS.USER, KEYS.TOKEN, KEYS.ONBOARDED]);
  } catch (e) {
    console.error("[auth] clearAuth failed:", e);
  }
}

// ── setOnboarded ──────────────────────────────────────────────────────────────
// Mark that the user has seen the onboarding flow.
export async function setOnboarded() {
  try {
    await AsyncStorage.setItem(KEYS.ONBOARDED, "true");
  } catch (e) {
    console.error("[auth] setOnboarded failed:", e);
  }
}

// ── isOnboarded ───────────────────────────────────────────────────────────────
// Returns true if the user has already completed onboarding.
export async function isOnboarded() {
  try {
    const v = await AsyncStorage.getItem(KEYS.ONBOARDED);
    return v === "true";
  } catch (e) {
    return false;
  }
}
