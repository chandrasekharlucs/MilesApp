// app/(tabs)/route.js
// ─────────────────────────────────────────────────────────────────────────────
// ROUTE SCREEN — Trip planner tab
//
// WHY THIS FILE IS NAMED "route.js":
//   The filename becomes the URL segment and the Tab.Screen name.
//   "route.js" → URL: "/route" → Tab.Screen name="route" in _layout.js
//
// Expo Router automatically discovers this file and adds it to the tab
// navigator. No manual import into _layout.js is needed.
//
// Screen logic lives in src/screens/RouteScreen.js
// ─────────────────────────────────────────────────────────────────────────────

import RouteScreen from "../../screens/RouteScreen";

export default RouteScreen;
