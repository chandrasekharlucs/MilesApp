// app/(tabs)/index.js
// ─────────────────────────────────────────────────────────────────────────────
// FLASH SCREEN — Home tab (first screen users see)
//
// WHY THIS FILE IS NAMED "index.js":
//   In Expo Router, "index.js" means "the default route for this folder".
//   So app/(tabs)/index.js maps to the URL "/" — the root of the app.
//   This is the home screen, shown on first launch.
//
// PATTERN — thin entry point + separate screen component:
//   This file only imports and re-exports FlashScreen from src/screens/.
//   All actual screen logic, state, and styles live in src/screens/FlashScreen.js.
//
//   WHY split it this way?
//     • src/screens/ components can be unit-tested without Expo Router
//     • Screen logic stays reusable if the routing approach changes
//     • This entry file stays tiny and readable
//
// EXPO ROUTER READS:
//   The default export from this file → renders it as the Flash tab screen
// ─────────────────────────────────────────────────────────────────────────────

import FlashScreen from "../../screens/FlashScreen";

export default FlashScreen;
