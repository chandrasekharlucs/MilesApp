// app/index.js
// ─────────────────────────────────────────────────────────────────────────────
// ROOT INDEX — Sets the initial route for the app
//
// WHY THIS FILE EXISTS:
//   Expo Router always opens the file that matches "/" first.
//   In our app that was app/(tabs)/index.js (the Flash screen),
//   which meant unauthenticated users landed directly in the main app.
//
//   The correct way to set an initial route in Expo Router is NOT
//   via app.json (initialRouteName is not a valid plugin option).
//   Instead, create app/index.js and use <Redirect> — Expo Router's
//   built-in component that immediately navigates to another route.
//
// HOW IT WORKS:
//   1. App opens → Expo Router loads app/index.js (route: "/")
//   2. <Redirect href="/login" /> fires instantly — no flash, no render
//   3. User sees the Login screen
//   4. After OTP verification → router.replace('/(tabs)') → main app
//
// TO SKIP AUTH DURING DEVELOPMENT:
//   Change href="/login" to href="/(tabs)" to go straight to the main app.
// ─────────────────────────────────────────────────────────────────────────────

import { Redirect } from "expo-router";

export default function Index() {
  // Immediately redirect to login screen.
  // Change to '/(tabs)' to skip auth during development.
  return <Redirect href="/login" />;
}
