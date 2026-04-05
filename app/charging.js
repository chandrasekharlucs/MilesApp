// app/charging.js
// ─────────────────────────────────────────────────────────────────────────────
// ACTIVE CHARGING SCREEN — Expo Router entry point
//
// WHY THIS IS IN app/ AND NOT app/(tabs)/:
//   Tab screens live inside app/(tabs)/ and always show the bottom tab bar.
//   The charging screen is a MODAL — it slides on top of everything, hides
//   the tab bar, and has a single exit action (Stop Charging or back).
//
//   In Expo Router, any file directly in app/ (outside any route group) becomes
//   a Stack screen. The root Stack in app/_layout.js controls it.
//
// URL / ROUTE:
//   This file → URL: "/charging"
//   Navigate to it from anywhere with:  router.push('/charging')
//   Go back with:                        router.back()
//
// PATTERN:
//   Thin entry point — all logic lives in src/screens/ChargingScreen.js
// ─────────────────────────────────────────────────────────────────────────────

import ChargingScreen from "../screens/ChargingScreen";

export default ChargingScreen;
